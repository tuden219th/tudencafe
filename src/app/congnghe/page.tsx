import { Suspense } from "react";
import { createClient } from "@/lib/supabase/server";
import Feed, { type Card } from "./Feed";
import { stories } from "./stories";
import { Versions } from "./Versions";
import { coverArt } from "./covers";
const edition = Date.parse("2027-01-01T00:00:00+07:00");

const title = "Công nghệ | AI, điện thoại và ứng dụng";
const description =
  "Đọc nhanh những thay đổi trên iPhone, Android, Windows và các công cụ AI. Gợi ý tự thử, nguồn từ hãng và bảng phiên bản phần mềm.";
export const metadata = {
  title,
  description,
  alternates: { canonical: "/congnghe" },
  openGraph: {
    title,
    description,
    url: "/congnghe",
    type: "website",
    images: ["/og-image.jpg"],
  },
};
async function published(): Promise<Card[]> {
  const db = await createClient();
  const { data, error } = await db
    .from("posts")
    .select("slug,title,category,excerpt,cover_image,published_at,featured")
    .eq("status", "published")
    .eq("is_deleted", false)
    .order("published_at", { ascending: false, nullsFirst: false })
    .limit(40);
  if (error) console.error("Technology posts", error.code);
  return (data ?? []).map((p) => ({
    href: "/congnghe/" + p.slug,
    title: p.title,
    topic: p.category || "Công nghệ",
    summary: p.excerpt || "",
    cover: coverArt(p.cover_image) ? undefined : p.cover_image,
    art: coverArt(p.cover_image),
    published: Date.parse(p.published_at),
    date: p.published_at
      ? new Date(p.published_at).toLocaleDateString("vi-VN", {
          timeZone: "Asia/Ho_Chi_Minh",
        })
      : "",
    featured: p.featured && Date.parse(p.published_at) >= edition,
  }));
}
export default async function Technology() {
  const archive = await published();
  const articles = stories.map(({ slug, title, summary, art, topic }) => ({
    href: "/congnghe/doc/" + slug,
    title,
    summary,
    art,
    topic,
    date: "01/01/2027",
  }));
  const recent = archive.filter((p) => (p.published || 0) >= edition);
  return (
    <Feed
      posts={[
        ...recent,
        ...articles,
        ...archive.filter((p) => !recent.includes(p)),
      ]}
    >
      <Suspense fallback={<p>Đang lấy phiên bản phần mềm…</p>}>
        <Versions />
      </Suspense>
    </Feed>
  );
}
