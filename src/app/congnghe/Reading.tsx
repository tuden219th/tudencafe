"use client";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import Link from "next/link";
import s from "./reading.module.css";
import type { Card } from "./Feed";
const key = "tuden-reading-v1";
type Mark = { href: string; progress: number };
function read(): Mark[] {
  try {
    const list = JSON.parse(localStorage.getItem(key) || "[]");
    return Array.isArray(list)
      ? list
          .filter(
            (x) => typeof x?.href === "string" && Number.isFinite(x.progress),
          )
          .slice(0, 8)
      : [];
  } catch {
    return [];
  }
}
export function Reading() {
  const href = usePathname();
  const [resume, set] = useState(0);
  useEffect(() => {
    const article = document.querySelector("article");
    if (!article) return;
    const previous = read().find((r) => r.href === href)?.progress || 0;
    const timer = setTimeout(() => {
      if (previous > 0.08 && previous < 0.96) set(previous);
    }, 0);
    let changed = false;
    function position() {
      const rect = article!.getBoundingClientRect();
      return Math.max(
        0,
        Math.min(1, -rect.top / Math.max(1, rect.height - innerHeight)),
      );
    }
    function save() {
      try {
        const n = position();
        if (!changed || n < 0.04) return;
        localStorage.setItem(
          key,
          JSON.stringify(
            [
              { href, progress: n },
              ...read().filter((x) => x.href !== href),
            ].slice(0, 8),
          ),
        );
      } catch {}
    }
    document.addEventListener("visibilitychange", save);
    let pending: ReturnType<typeof setTimeout>;
    function scroll() {
      changed = true;
      clearTimeout(pending);
      pending = setTimeout(save, 450);
      if (position() > 0.08) set(0);
    }
    window.addEventListener("scroll", scroll, { passive: true });
    window.addEventListener("pagehide", save);
    return () => {
      window.removeEventListener("scroll", scroll);
      window.removeEventListener("pagehide", save);
      document.removeEventListener("visibilitychange", save);
      clearTimeout(timer);
      clearTimeout(pending);
    };
  }, [href]);
  return resume ? (
    <button
      className={s.resume}
      onClick={() => {
        set(0);
        requestAnimationFrame(() => {
          const article = document.querySelector("article");
          if (!article) return;
          const rect = article.getBoundingClientRect();
          window.scrollTo({
            top:
              scrollY +
              rect.top +
              resume * Math.max(1, rect.height - innerHeight),
            behavior: "instant",
          });
        });
      }}
    >
      Đọc tiếp từ {Math.round(resume * 100)}% ↓
    </button>
  ) : null;
}
export function Personal({ posts, saved }: { posts: Card[]; saved: string[] }) {
  const [marks, set] = useState<Mark[]>([]);
  useEffect(() => {
    const id = setTimeout(() => set(read()), 0);
    return () => clearTimeout(id);
  }, []);
  const opened = marks
    .map((m) => posts.find((p) => p.href === m.href))
    .filter((x): x is Card => !!x);
  const last = marks.find(
    (x) =>
      x.progress < 0.96 &&
      x.progress > 0.08 &&
      posts.some((p) => p.href === x.href),
  );
  const topics = new Set(
    [...opened, ...posts.filter((p) => saved.includes(p.href))].map(
      (p) => p.topic,
    ),
  );
  const next = posts.find(
    (p) =>
      topics.has(p.topic) && !opened.includes(p) && !saved.includes(p.href),
  );
  if (!last && !next && !marks.length) return null;
  return (
    <aside className={s.box}>
      <strong>Góc đọc của bạn</strong>
      {last && (
        <Link href={last.href}>
          Đang đọc · {Math.round(last.progress * 100)}% ·{" "}
          {posts.find((x) => x.href === last.href)?.title} →
        </Link>
      )}
      {next && (
        <Link href={next.href}>
          Gợi ý từ mục {next.topic} · {next.title} →
        </Link>
      )}
      {!!marks.length && (
        <button
          onClick={() => {
            try {
              localStorage.removeItem(key);
            } catch {}
            set([]);
          }}
        >
          Xóa lịch sử đọc trên máy này
        </button>
      )}
    </aside>
  );
}
