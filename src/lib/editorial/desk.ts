import { supabaseAdmin as db } from "@/lib/supabase/admin";
import {
  article,
  day,
  inTrial,
  fields,
  type Desk,
  feeds,
  sources,
} from "./core";
import { collect, generate } from "./collect";
import { z } from "zod";

const bucket = "tuden-editorial-2027";
const store = db.storage.from(bucket);
const options = { contentType: "application/json", cacheControl: "0" };
export class DeskError extends Error {}
async function ensure() {
  const { data } = await db.storage.getBucket(bucket);
  if (data?.public) throw new DeskError("Kho nháp phải ở chế độ riêng tư.");
  if (!data) {
    const { error } = await db.storage.createBucket(bucket, {
      public: false,
      allowedMimeTypes: ["application/json"],
    });
    if (error) throw new DeskError("Chưa khởi tạo được kho nháp.");
  }
}
async function read(): Promise<Desk> {
  const { data, error } = await store.download("desk.json", {
    cacheNonce: Date.now().toString(),
  });
  if (error || !data) {
    const list = await store.list("", { search: "desk.json" });
    if (list.error || list.data.length)
      throw new DeskError("Không đọc được kho nháp.");
    return { paused: false, items: [] };
  }
  return JSON.parse(await data.text());
}
export async function view() {
  await ensure();
  return read();
}
export const command = z.discriminatedUnion("action", [
  z.object({ action: z.literal("run") }),
  z.object({ action: z.literal("pause"), paused: z.boolean() }),
  z.object({
    action: z.enum(["skip", "restore"]),
    slug: z.string(),
    revision: z.number().int(),
  }),
  z.object({
    action: z.literal("save"),
    slug: z.string(),
    revision: z.number().int(),
    copy: fields,
  }),
  z.object({
    action: z.literal("publish"),
    slug: z.string(),
    revision: z.number().int(),
    copy: fields,
    confirmed: z.literal(true),
  }),
]);
type Command = z.infer<typeof command>;
async function publish(post: ReturnType<typeof article>) {
  const { data, error } = await db
    .from("posts")
    .select("slug,status,content,title,excerpt")
    .eq("slug", post.slug)
    .maybeSingle();
  if (error) throw new DeskError("Chưa kiểm tra được bài trùng.");
  if (data) {
    if (
      data.status === "published" &&
      data.content === post.content &&
      data.title === post.title &&
      data.excerpt === post.excerpt
    )
      return;
    throw new DeskError("Đường dẫn bài đã tồn tại. Không ghi đè.");
  }
  const inserted = await db
    .from("posts")
    .insert({ ...post, published_at: new Date().toISOString() });
  if (inserted.error)
    throw new DeskError("Không đăng được bài. Bản nháp vẫn còn.");
}
async function edit(desk: Desk, cmd: Command) {
  const now = Date.now();
  if (cmd.action === "pause") {
    desk.paused = cmd.paused;
    return;
  }
  if (cmd.action === "run") {
    if (desk.paused || !inTrial(now)) return;
    const total = sources.length + feeds.length;
    if (desk.run?.date === day(now) && !desk.run.total && desk.run.count < 3) {
      const { drafts, checked } = await collect(
        desk.items,
        now,
        3 - desk.run.count,
      );
      desk.items.unshift(...drafts);
      desk.run = {
        ...desk.run,
        total,
        checked,
        count: desk.run.count + drafts.length,
        ai: desk.run.ai + drafts.filter((d) => d.ai).length,
      };
      return;
    }
    if (desk.run?.date === day(now)) {
      if (desk.run.retried) return;
      const pending = desk.items.filter(
        (d) =>
          !d.ai &&
          d.state === "pending" &&
          d.revision === 1 &&
          day(Date.parse(d.created)) === day(now),
      );
      if (!pending.length) return;
      const copies = await generate(pending);
      for (const d of pending) {
        const copy = copies.get(d.slug);
        if (copy) {
          Object.assign(d, copy);
          d.ai = true;
          d.revision++;
          desk.run.ai++;
        }
      }
      desk.run.retried = true;
      return;
    }
    const { drafts, checked } = await collect(desk.items, now);
    desk.items.unshift(...drafts);
    desk.run = {
      total,
      date: day(now),
      checked,
      count: drafts.length,
      ai: drafts.filter((x) => x.ai).length,
    };
    return;
  }
  const item = desk.items.find((d) => d.slug === cmd.slug);
  if (!item || item.revision !== cmd.revision || item.state === "published")
    throw new DeskError("Bản nháp đã thay đổi. Hãy tải lại trang.");
  if (cmd.action === "restore") {
    item.state = "pending";
  } else if (item.state !== "pending")
    throw new DeskError("Hãy khôi phục bản nháp trước.");
  else if (cmd.action === "skip") {
    item.state = "skipped";
  } else if ("copy" in cmd) {
    if (cmd.action === "publish") {
      await publish(article(item, cmd.copy));
      item.state = "published";
    }
    Object.assign(item, cmd.copy);
  }
  item.revision++;
}
export async function update(cmd: Command) {
  await ensure();
  const lock = "working.json";
  const list = await store.list("", { search: lock });
  if (list.error) throw new DeskError("Không kiểm tra được kho nháp.");
  const prior = list.data.find((f) => f.name === lock);
  if (prior?.created_at && Date.now() - Date.parse(prior.created_at) > 120000)
    await store.remove([lock]);
  const locked = await store.upload(lock, "{}", options);
  if (locked.error)
    throw new DeskError("Kho nháp đang bận. Thử lại sau một phút.");
  try {
    const desk = await read();
    const before = JSON.stringify(desk);
    await edit(desk, cmd);
    const after = JSON.stringify(desk);
    if (before !== after) {
      const { error } = await store.upload("desk.json", after, {
        ...options,
        upsert: true,
      });
      if (error)
        throw new DeskError(
          "Không lưu được trạng thái. Tải lại và kiểm tra trước khi thử lại.",
        );
    }
    return desk;
  } finally {
    await store.remove([lock]);
  }
}
