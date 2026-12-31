"use client";
import Link from "next/link";
import { matchTools } from "@/lib/toolIndex";
import { Featured } from "@/components/TimeTools";
import ToolShelf from "./ToolShelf";
import Image from "next/image";
import { useState } from "react";
import {
  ArrowUpRight,
  Search,
  Music,
  Languages,
  Coffee,
  BookOpen,
} from "lucide-react";
import type { BlogPost } from "@/data/blog";
import s from "./news.module.css";

const sources = [
  ["Chính phủ", "Chính sách và điều hành", "https://chinhphu.vn/"],
  ["Văn bản Chính phủ", "Văn bản pháp luật", "https://vanban.chinhphu.vn/"],
  ["Thành phố Hà Nội", "Thông tin địa phương", "https://hanoi.gov.vn/"],
  [
    "Bộ Khoa học và Công nghệ",
    "Khoa học và chuyển đổi số",
    "https://mst.gov.vn/",
  ],
  [
    "Trung tâm Dự báo KTTV quốc gia",
    "Dự báo và cảnh báo thời tiết",
    "https://nchmf.gov.vn/",
  ],
];
const fold = (str: string) =>
  str
    .toLowerCase()
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .replaceAll("đ", "d");
export default function Directory({ posts }: { posts: BlogPost[] }) {
  const [query, setQuery] = useState("");
  const [category, select] = useState("Tất cả");
  const term = fold(query.trim());
  const tools = category === "Tất cả" ? matchTools(term) : [];
  const results = posts.filter(
    (p) =>
      (category === "Tất cả" || category === p.category) &&
      fold([p.title, p.description, p.category].join(" ")).includes(term),
  );
  const [lead, ...more] = results;
  return (
    <main>
      <div className={s.toolbar}>
        <nav aria-label="Chuyên mục">
          {["Tất cả", ...new Set(posts.map((p) => p.category))].map((c) => (
            <button
              key={c}
              aria-pressed={category === c}
              onClick={() => select(c)}
            >
              {c}
            </button>
          ))}
        </nav>
        <label>
          <Search size={17} />
          <input
            type="search"
            value={query}
            placeholder="Bài viết, tiện ích…"
            aria-label="Tìm bài viết và tiện ích"
            onChange={(e) => setQuery(e.target.value)}
          />
        </label>
      </div>
      {!term && category === "Tất cả" && (
        <>
          <Featured />
          <ToolShelf />
        </>
      )}
      <div className={s.columns}>
        <div>
          <h1 className={s.label}>
            {term
              ? "Kết quả tìm kiếm"
              : category === "Tất cả"
                ? "Mới từ Từ Đến"
                : category}
          </h1>
          {tools.map((t) => (
            <Link className={s.next} key={t.href} href={t.href}>
              {t.name} →
            </Link>
          ))}
          {lead ? (
            <Link className={s.lead} href={"/tintuc/" + lead.slug}>
              <div className={s.visual}>
                {lead.category === "Cà phê" ||
                lead.category === "Câu chuyện Từ Đến" ? (
                  <Image
                    src="/images/hero-coffee.jpg"
                    fill
                    priority
                    sizes="(max-width: 700px) 95vw, 410px"
                    alt=""
                  />
                ) : lead.category === "Góc học" ? (
                  <Languages size={90} />
                ) : (
                  <Music size={90} />
                )}
              </div>
              <div>
                <small>
                  {lead.category} · {lead.date}
                </small>
                <h2>{lead.title}</h2>
                <p>{lead.description}</p>
                <b>Đọc bài →</b>
              </div>
            </Link>
          ) : tools.length ? null : (
            <div className={s.empty} role="status">
              Không tìm thấy bài phù hợp.{" "}
              <button
                onClick={() => {
                  select("Tất cả");
                  setQuery("");
                }}
              >
                Xem tất cả
              </button>
            </div>
          )}
          {more.map((p) => {
            const Icon =
              p.category === "Ứng dụng"
                ? Music
                : p.category === "Góc học"
                  ? Languages
                  : p.category === "Cà phê"
                    ? Coffee
                    : BookOpen;
            return (
              <Link key={p.slug} href={"/tintuc/" + p.slug} className={s.row}>
                <div>
                  <Icon size={32} strokeWidth={1.45} />
                </div>
                <div>
                  <small>
                    {p.category} · {p.date}
                  </small>
                  <h2>{p.title}</h2>
                  <p>{p.description}</p>
                </div>
              </Link>
            );
          })}
        </div>
        <aside className={s.rail}>
          <h2 className={s.label}>Nguồn chính thống</h2>
          <p>
            Tra cứu trực tiếp tại các cổng thông tin. Liên kết mở trong thẻ mới.
          </p>
          {sources.map(([name, topic, url]) => (
            <a key={url} href={url} target="_blank" rel="noopener noreferrer">
              <span>
                {name}
                <em>{topic}</em>
              </span>
              <ArrowUpRight size={19} />
            </a>
          ))}
          <details>
            <summary>Về nội dung trên trang</summary>
            <p>
              Từ Đến Coffee tự biên soạn các bài trong góc đọc. Danh mục bên
              trên dẫn tới website của từng cơ quan. Vui lòng kiểm tra ngày cập
              nhật và nội dung tại nguồn trước khi sử dụng.
            </p>
          </details>
        </aside>
      </div>
    </main>
  );
}
