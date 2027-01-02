import { Schema } from "../../Schema";
import { firstEdition } from "../../catalog";
import Link from "next/link";
import { notFound } from "next/navigation";
import { stories } from "../../stories";
import { Art } from "../../Art";
import s from "../../tech.module.css";
type Props = { params: Promise<{ id: string }> };
export const generateStaticParams = () =>
  stories.map(({ slug }) => ({ id: slug }));
async function getStory({ params }: Props) {
  const { id } = await params;
  return stories.find((p) => p.slug === id) ?? notFound();
}
export async function generateMetadata(props: Props) {
  const { title, summary: description, slug } = await getStory(props);
  const url = "/congnghe/doc/" + slug;
  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: {
      title,
      description,
      type: "article",
      publishedTime: firstEdition,
      locale: "vi_VN",
      url,
      images: ["/og-image.jpg"],
    },
  };
}
export default async function Read(props: Props) {
  const p = await getStory(props);
  return (
    <main className={s.page}>
      <div className={s.read}>
        <header className={s.head}>
          <Link className={s.brand} href="/">
            Từ Đến
          </Link>
          <Link href="/congnghe">← Công nghệ</Link>
        </header>
        <Schema
          title={p.title}
          href={"/congnghe/doc/" + p.slug}
          date={firstEdition}
          description={p.summary}
          source={p.url}
        />
        <article>
          <div className={s.meta}>
            <b>{p.topic}</b>
            <time dateTime="2027-01-01">01/01/2027</time>
          </div>
          <h1>{p.title}</h1>
          <p>
            <strong>{p.summary}</strong>
          </p>
          <Art art={p.art} />
          {p.parts.map(([heading, body]) => (
            <div key={heading}>
              <h2>{heading}</h2>
              <p>{body}</p>
            </div>
          ))}
          <a
            className={s.source}
            href={p.url}
            rel="noopener noreferrer"
            target="_blank"
          >
            Nguồn · {p.source} · {p.date} ↗
          </a>
        </article>
        <div className={s.more}>
          <h2>Đọc tiếp</h2>
          {stories
            .filter((a) => a !== p)
            .slice(0, 3)
            .map((a) => (
              <Link key={a.slug} href={"/congnghe/doc/" + a.slug}>
                {a.title} →
              </Link>
            ))}
          <Link href="/congnghe">← Tất cả bài công nghệ</Link>
        </div>
      </div>
    </main>
  );
}
