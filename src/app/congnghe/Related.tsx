import Link from "next/link";
import { catalog } from "./catalog";
import { related, type Candidate } from "@/lib/seo";
import s from "./tech.module.css";
export async function Related({ title, topic, href }: Candidate) {
  const rows = related(title, topic, href, await catalog())
    .filter((x) => !x.duplicate)
    .slice(0, 3);
  return (
    <aside className={s.more}>
      <h2>Đọc tiếp</h2>
      {rows.map((a) => (
        <Link key={a.href} href={a.href}>
          {a.title} →
        </Link>
      ))}
      <Link href="/congnghe">← Tất cả bài công nghệ</Link>
    </aside>
  );
}
