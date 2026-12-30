import { cache } from "react";
import { notFound } from "next/navigation";
import Link from "next/link";
import ReactMarkdown from "react-markdown";
import { getBlogPost } from "@/lib/blog/blog.service";
import { articles } from "@/lib/blog/news";
import s from "../news.module.css";

type Props = { params: Promise<{ slug: string }> };
const read = cache(async (slug: string) => {
  if (!/^[a-z0-9_-]+$/i.test(slug)) notFound();
  const post = await getBlogPost(slug);
  if (!post) notFound();
  return post;
});
export async function generateMetadata({ params }: Props) {
  const { slug } = await params;
  const post = await read(slug);
  const url = "/tintuc/" + slug;
  return {
    title: post.title,
    description: post.description,
    alternates: { canonical: url },
    openGraph: {
      type: "article",
      url,
      title: post.title,
      description: post.description,
    },
  };
}
export default async function Story({ params }: Props) {
  const { slug } = await params;
  const post = await read(slug);
  return (
    <main className={s.story}>
      <Link href="/tintuc">← Tất cả bài viết</Link>
      <article>
        <small>{post.category}</small>
        <h1>{post.title}</h1>
        <p className={s.intro}>{post.description}</p>
        <div className={s.byline}>
          {[post.author || "Từ Đến Coffee", post.date, post.readingTime]
            .filter(Boolean)
            .join(" · ")}
        </div>
        <ReactMarkdown>
          {post.content.trimStart().replace(/^# [^\n]+\n/, "")}
        </ReactMarkdown>
      </article>
      <h2 className={s.label}>Đọc tiếp</h2>
      {articles()
        .filter((p) => p.slug !== slug)
        .slice(0, 3)
        .map((p) => (
          <Link key={p.slug} className={s.next} href={"/tintuc/" + p.slug}>
            {p.title} →
          </Link>
        ))}
    </main>
  );
}
