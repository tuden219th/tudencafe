"use client";
import { Personal } from "./Reading";
import Link from "next/link";
import { EditorialPicture } from "@/components/technology/EditorialPicture";
import { useState, useSyncExternalStore, type ReactNode } from "react";
import { Bookmark, Search, ArrowLeft, ArrowUpRight } from "lucide-react";
import { Art } from "./Art";
import s from "./tech.module.css";
export type Card = {
  href: string;
  title: string;
  topic: string;
  summary: string;
  art?: string;
  cover?: string;
  date: string;
  featured?: boolean;
  published?: number;
};
const key = "tuden-tech-read-later";
function subscribe(update: () => void) {
  window.addEventListener("storage", update);
  window.addEventListener(key, update);
  return () => {
    window.removeEventListener("storage", update);
    window.removeEventListener(key, update);
  };
}
function snapshot() {
  try {
    return localStorage.getItem(key) || "[]";
  } catch {
    return "[]";
  }
}
function parseList(value: string): string[] {
  try {
    const items = JSON.parse(value);
    return Array.isArray(items)
      ? items.filter((v) => typeof v === "string")
      : [];
  } catch {
    return [];
  }
}
const norm = (v: string) =>
  v
    .toLowerCase()
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .replaceAll("đ", "d")
    .trim();
export default function Feed({
  posts,
  children,
}: {
  posts: Card[];
  children: ReactNode;
}) {
  const [term, search] = useState("");
  const [topic, select] = useState("");
  const stored = useSyncExternalStore(subscribe, snapshot, () => "[]");
  const [only, showSaved] = useState(false);
  const [temporary, setTemporary] = useState<string[] | null>(null);
  const saved = temporary ?? parseList(stored);
  function toggle(href: string) {
    const next = saved.includes(href)
      ? saved.filter((v) => v !== href)
      : [...saved, href];
    try {
      localStorage.setItem(key, JSON.stringify(next));
      setTemporary(null);
      window.dispatchEvent(new Event(key));
    } catch {
      setTemporary(next);
    }
  }
  const reset = () => {
    search("");
    select("");
    showSaved(false);
  };
  const filtered = !!(term.trim() || topic || only);
  const items = posts.filter(
    (p) =>
      (!only || saved.includes(p.href)) &&
      (!topic || p.topic === topic) &&
      norm([p.title, p.summary, p.topic].join(" ")).includes(norm(term)),
  );
  const picks = filtered
    ? []
    : [
        ...posts.filter((p) => p.featured),
        ...posts.filter((p) => !p.featured),
      ].slice(0, 4);
  const rest = items.filter((p) => !picks.includes(p));
  function card(p: Card, kind: string) {
    const checked = saved.includes(p.href);
    return (
      <article key={p.href} className={s.card + " " + kind}>
        <Link href={p.href} prefetch={false}>
          <div className={s.picture}>
            {p.cover ? (
              <EditorialPicture
                src={p.cover}
                title={p.title}
                category={p.topic}
                slug={p.href}
                sizes={
                  kind === s.hero
                    ? "(max-width: 800px) 92vw, 700px"
                    : "(max-width: 650px) 35vw, 380px"
                }
                decorative
              />
            ) : (
              <Art art={p.art || "chip"} />
            )}
          </div>
          <div className={s.copy}>
            <div className={s.meta}>
              <b>{p.topic}</b>
              {p.date && <span>{p.date}</span>}
            </div>
            <h3>{p.title}</h3>
            {kind !== s.small && <p>{p.summary}</p>}
          </div>
        </Link>
        <button
          aria-label={"Lưu bài " + p.title}
          aria-pressed={checked}
          onClick={() => toggle(p.href)}
        >
          <Bookmark size={17} fill={checked ? "currentColor" : "none"} />
        </button>
      </article>
    );
  }
  return (
    <main className={s.page}>
      <div className={s.wrap}>
        <header className={s.head}>
          <Link className={s.brand} href="/">
            Từ Đến
          </Link>
          <h1>Công nghệ</h1>
          <Link className={s.manage} href="/admin/cms">
            Quản trị
          </Link>
          <Link className={s.back} href="/">
            <ArrowLeft size={16} /> Trang chủ
          </Link>
          <button
            className={s.saved}
            aria-pressed={only}
            onClick={() => {
              reset();
              showSaved(!only);
            }}
          >
            <Bookmark size={17} />
            Đã lưu {posts.filter((p) => saved.includes(p.href)).length}
          </button>
        </header>
        <div className={s.tools}>
          <nav aria-label="Chủ đề công nghệ">
            {["", ...new Set(posts.map((p) => p.topic))].map((t) => (
              <button
                key={t}
                aria-pressed={t === topic && !only}
                onClick={() => {
                  showSaved(false);
                  select(t);
                  if (!t) search("");
                }}
              >
                {t || "Tất cả"}
              </button>
            ))}
          </nav>
          <label>
            <Search size={18} />
            <input
              type="search"
              value={term}
              aria-label="Tìm bài công nghệ"
              placeholder="Tìm bài, thiết bị…"
              onChange={(e) => search(e.target.value)}
            />
          </label>
        </div>
        {!filtered && <Personal posts={posts} saved={saved} />}
        {temporary && (
          <p role="status">Bài đã lưu chỉ được giữ trong lần xem này.</p>
        )}
        {picks.length > 0 && (
          <div className={s.lead}>
            <h2 className="sr-only">Đáng chú ý</h2>
            {card(picks[0], s.hero)}
            <div className={s.side}>
              {picks.slice(1).map((p) => card(p, s.small))}
            </div>
          </div>
        )}
        <div className={s.columns}>
          <div>
            <h2 className={s.label} aria-live="polite">
              {filtered
                ? (only ? "Đã lưu" : topic || "Kết quả") + " · " + rest.length
                : "Đọc tiếp"}
            </h2>
            {rest.map((p) => card(p, s.row))}
            {!rest.length && (
              <div className={s.empty}>
                <p>
                  {only && !term
                    ? "Nhấn dấu trang trên bài bạn muốn đọc sau."
                    : "Chưa tìm thấy bài phù hợp."}
                </p>
                <button onClick={reset}>Xem tất cả bài</button>
              </div>
            )}
          </div>
          <div>
            {children}
            <div className={s.more}>
              <h2>Ghé thêm ở Từ Đến</h2>
              {[
                ["/tintuc", "Góc đọc & tiện ích"],
                ["/thoi-tiet/ha-noi", "Thời tiết Hà Nội"],
                ["/", "Trang chủ"],
              ].map(([url, name]) => (
                <Link key={url} href={url}>
                  {name}
                  <ArrowUpRight size={17} />
                </Link>
              ))}
            </div>
          </div>
        </div>
        <footer className={s.foot}>
          Từ Đến Coffee · 219 Tô Hiệu, Hà Nội
          <Link href="/admin/cms">Đăng nhập quản trị</Link>
          <a href="#">Về đầu trang ↑</a>
        </footer>
      </div>
    </main>
  );
}
