import { createClient } from "@supabase/supabase-js";
import { unstable_cache } from "next/cache";
import { stories } from "./stories";
import { coverArt } from "./covers";
import type { Card } from "./Feed";
export const firstEdition = "2027-01-01T00:00:00+07:00";
const guides = stories.map(({ slug, title, topic, summary, art }) => ({
  href: "/congnghe/doc/" + slug,
  title,
  topic,
  summary,
  art,
  date: "01/01/2027",
  published: Date.parse(firstEdition),
}));
export type Entry = Card & { modified?: string; canonical?: string };
const archive = unstable_cache(
  async () => {
    const db = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
      {
        auth: { persistSession: false, autoRefreshToken: false },
        global: {
          fetch: (input, init) =>
            fetch(input, {
              ...init,
              signal: AbortSignal.timeout(4500),
              cache: "no-store",
            }),
        },
      },
    );
    const entries: Entry[] = [];
    for (let i = 0; ; i += 500) {
      const { data, error } = await db
        .from("posts")
        .select(
          "slug,title,category,excerpt,cover_image,published_at,updated_at,featured,canonical_url",
        )
        .eq("status", "published")
        .eq("is_deleted", false)
        .order("published_at", { ascending: false, nullsFirst: false })
        .order("slug")
        .range(i, i + 499);
      if (error) throw Error("Technology catalog unavailable");
      for (const p of data) {
        const time = Date.parse(p.published_at) || 0;
        entries.push({
          href: "/congnghe/" + p.slug,
          title: p.title,
          topic: p.category || "Công nghệ",
          summary: p.excerpt || "",
          cover: coverArt(p.cover_image) ? undefined : p.cover_image,
          art: coverArt(p.cover_image),
          published: time,
          modified: p.updated_at || p.published_at,
          canonical: p.canonical_url,
          date: time
            ? new Date(time).toLocaleDateString("vi-VN", {
                timeZone: "Asia/Ho_Chi_Minh",
              })
            : "",
          featured: p.featured && time >= Date.parse(firstEdition),
        });
      }
      if (data.length < 500) break;
    }
    return entries;
  },
  ["published-technology-v1"],
  { revalidate: 300, tags: ["technology"] },
);
export async function catalog(strict = false): Promise<Entry[]> {
  let posts: Entry[] = [];
  try {
    posts = await archive();
  } catch (error) {
    if (strict) throw error;
    console.error("Using technology guides only");
  }
  return [...posts, ...guides].sort(
    (a, b) => (b.published || 0) - (a.published || 0),
  );
}
