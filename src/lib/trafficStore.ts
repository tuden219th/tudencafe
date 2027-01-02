import { supabaseAdmin } from "@/lib/supabase/admin";
import { articles } from "@/lib/blog/news";
import { catalog } from "@/app/congnghe/catalog";
import { places } from "@/lib/weather/places";
import { events } from "@/lib/dates";
import { dates, summarize } from "./traffic";
const bucket = "tuden-editorial-2027";
const store = supabaseAdmin.storage.from(bucket);
const root = "traffic-v1";
const fixed = new Set([
  "/",
  "/menu",
  "/about",
  "/coffee",
  "/tintuc",
  "/congnghe",
  "/ty-gia",
  "/tinh-lai-suat",
  "/lich-am",
  "/lich-xem-tv",
  "/tinh-ngay",
  "call",
  "map",
  ...places.map((p) => "/thoi-tiet/" + p.slug),
  ...events.map((e) => "/dem-nguoc/" + e.id),
]);
async function titles() {
  return Object.fromEntries([
    ...(await catalog(true)).map((x) => [x.href, x.title]),
    ...articles().map((x) => ["/tintuc/" + x.slug, x.title]),
  ]);
}
let until = 0;
async function privateStore() {
  if (Date.now() < until) return;
  const { data, error } = await supabaseAdmin.storage.getBucket(bucket);
  if (error || !data || data.public) throw Error("Private storage unavailable");
  until = Date.now() + 300000;
}
export async function logEvent(key: string) {
  if (
    !fixed.has(key) &&
    (!/^\/(congnghe|tintuc)\//.test(key) || !Object.hasOwn(await titles(), key))
  )
    return false;
  await privateStore();
  const folder = root + "/" + dates(Date.now())[0];
  const name =
    crypto.randomUUID() +
    "_" +
    Buffer.from(key).toString("base64url") +
    ".json";
  const { error } = await store.upload(folder + "/" + name, "{}", {
    contentType: "application/json",
    upsert: false,
  });
  if (error) throw Error("Traffic write failed");
  return true;
}
async function daily(date: string) {
  const events: string[] = [];
  for (let offset = 0; ; offset += 500) {
    const { data, error } = await store.list(root + "/" + date, {
      limit: 500,
      offset,
      sortBy: { column: "created_at", order: "asc" },
    });
    if (error || !data) throw Error("Traffic read failed");
    for (const row of data) {
      const code = row.name.match(/^[a-f0-9-]{36}_([\w-]+)\.json$/)?.[1];
      if (code) events.push(Buffer.from(code, "base64url").toString());
    }
    if (data.length < 500) break;
  }
  return { date, events };
}
export async function report() {
  await privateStore();
  const now = Date.now();
  const days = await Promise.all(dates(now).map(daily));
  return {
    ...summarize(days, await titles()),
    asOf: new Date(now).toISOString(),
  };
}
export async function expireTraffic() {
  await privateStore();
  const earliest = dates(Date.now())[13];
  const { data } = await store.list(root, { limit: 100 });
  for (const dir of data || []) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(dir.name) || dir.name >= earliest) continue;
    const path = root + "/" + dir.name;
    for (let n = 0; n < 10; n++) {
      const result = await store.list(path, { limit: 500 });
      const keys = result.data
        ?.filter((row) => /^[a-f0-9-]{36}_[\w-]+\.json$/.test(row.name))
        .map((row) => path + "/" + row.name);
      if (!keys?.length) break;
      const { error } = await store.remove(keys);
      if (error || keys.length < 500) break;
    }
  }
}
