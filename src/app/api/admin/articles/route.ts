import { revalidateTag } from "next/cache";
import { admin } from "@/lib/editorial/admin";
import { supabaseAdmin as db } from "@/lib/supabase/admin";
import { z } from "zod";
const headers = { "Cache-Control": "private, no-store" };
const reply = (data: unknown, status = 200) =>
  Response.json(data, { status, headers });
const failed = () =>
  reply({ message: "Không đọc được bài viết. Hãy thử lại." }, 503);
const text = z.string().trim();
const schema = z.object({
  id: z.string().max(80).optional(),
  updated_at: z.string().nullable().optional(),
  title: text.min(1).max(200),
  slug: text
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/)
    .max(200)
    .refine((s) => s !== "doc"),
  excerpt: text.max(500),
  content: text.max(150000),
  category: text.min(1).max(80),
  author: text.max(120),
  cover_image: text
    .max(1500)
    .refine(
      (s) =>
        !s ||
        /^\/images\/[\w./-]+$/.test(s) ||
        /^https:\/\/(images\.unsplash\.com|picsum\.photos)\//.test(s),
    ),
  tags: z.array(text),
  seo_keywords: z.array(text),
  seo_title: text.max(200),
  seo_description: text.max(300),
  featured: z.boolean(),
  status: z.enum(["draft", "published"]),
  confirmed: z.boolean(),
});
export async function GET(req: Request) {
  if (!(await admin(req)))
    return reply({ message: "Cần đăng nhập quản trị." }, 403);
  const id = new URL(req.url).searchParams.get("id");
  if (id) {
    const { data, error } = await db
      .from("posts")
      .select(
        "id,title,slug,excerpt,content,category,author,cover_image,tags,seo_keywords,seo_title,seo_description,featured,status,updated_at",
      )
      .eq("id", id)
      .eq("is_deleted", false)
      .in("status", ["draft", "published"])
      .maybeSingle();
    return error || !data ? failed() : reply(data);
  }
  const { data, error } = await db
    .from("posts")
    .select("id,title,slug,status,updated_at,category,cover_image")
    .eq("is_deleted", false)
    .in("status", ["draft", "published"])
    .order("updated_at", { ascending: false });
  return error ? failed() : reply(data);
}
export async function POST(req: Request) {
  if (!(await admin(req)))
    return reply(
      { message: "Phiên đã hết hạn. Đăng nhập lại để lưu bài." },
      403,
    );
  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success)
    return reply(
      { message: "Kiểm tra tiêu đề, đường dẫn, ảnh bìa và độ dài các trường." },
      400,
    );
  const { id, updated_at, confirmed, ...post } = parsed.data;
  const publish = post.status === "published";
  if (publish && (!confirmed || post.content.length < 20))
    return reply(
      { message: "Hãy kiểm tra nội dung và xác nhận trước khi đăng." },
      400,
    );
  const existing = id
    ? await db
        .from("posts")
        .select("slug,status,published_at,updated_at")
        .eq("id", id)
        .eq("is_deleted", false)
        .maybeSingle()
    : null;
  const old = existing?.data;
  if (
    id &&
    (!old ||
      old.updated_at !== updated_at ||
      !["published", "draft"].includes(old.status))
  )
    return reply(
      { message: "Bài đã thay đổi. Mở lại bài trước khi lưu." },
      409,
    );
  if (old?.status === "published" && (!publish || old.slug !== post.slug))
    return reply(
      { message: "Giữ nguyên đường dẫn và trạng thái của bài đã đăng." },
      409,
    );
  const now = new Date().toISOString();
  const record = {
    ...post,
    author: post.author || "Từ Đến Coffee",
    cover_image: post.cover_image || null,
    seo_title: post.seo_title || null,
    seo_description: post.seo_description || null,
    published_at: publish ? old?.published_at || now : null,
    updated_at: now,
  };
  const query = id
    ? db
        .from("posts")
        .update(record)
        .eq("id", id)
        .eq("is_deleted", false)
        .match(updated_at ? { updated_at } : {})
    : db.from("posts").insert({ ...record, is_deleted: false });
  const { data, error } = await query
    .select("id,updated_at,slug,status")
    .single();
  if (error)
    return reply(
      {
        message:
          error.code === "23505"
            ? "Đường dẫn đã có bài khác. Hãy đổi đường dẫn trong mục Tùy chọn."
            : "Chưa lưu được bài. Kiểm tra kết nối hoặc mở lại bài trong thẻ khác.",
      },
      409,
    );
  if (publish) revalidateTag("technology", { expire: 0 });
  return reply(data);
}
