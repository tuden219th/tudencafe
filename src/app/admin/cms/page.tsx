"use client";
import { Activity } from "./Activity";
import { EditorialPicture } from "@/components/technology/EditorialPicture";
import { coverFor } from "@/lib/editorial/illustrations";
import { useState, useEffect } from "react";
import Link from "next/link";
import { PenLine, ClipboardCheck, Files } from "lucide-react";
import { cmsRequest } from "../request";
import s from "../cms.module.css";
type Row = {
  cover_image: string | null;
  id: string;
  slug: string;
  title: string;
  status: string;
  category: string;
  updated_at: string;
};
export default function Dashboard() {
  const [rows, set] = useState<Row[]>();
  const [error, say] = useState("");
  const [pending, count] = useState<number | null>();
  const [query, search] = useState("");
  const [filter, choose] = useState("");
  useEffect(() => {
    cmsRequest<Row[]>("articles")
      .then(set)
      .catch((e) => say(e.message));
    cmsRequest<{ items: { state: string }[] }>("editorial")
      .then((d) => count(d.items.filter((x) => x.state === "pending").length))
      .catch(() => count(null));
  }, []);
  const norm = (v: string) =>
    v
      .toLowerCase()
      .normalize("NFD")
      .replace(/\p{M}/gu, "")
      .replaceAll("đ", "d")
      .trim();
  const list = rows?.filter(
    (p) =>
      (!filter || filter === p.status) &&
      norm(p.title + " " + p.category).includes(norm(query)),
  );
  return (
    <main className={s.wrap}>
      <h1>Bàn biên tập</h1>
      <p>Chuyên mục Công nghệ · Từ Đến Coffee</p>
      <div className={s.tiles}>
        <Link href="/admin/posts/new">
          <PenLine />
          Viết bài mới<small>Soạn và xem trước →</small>
        </Link>
        <Link href="/admin/bientap">
          <ClipboardCheck />
          Duyệt bài tự động
          <small>
            {pending === null
              ? "Mở danh sách"
              : pending === undefined
                ? "Đang cập nhật…"
                : pending + " bài chờ duyệt"}{" "}
            →
          </small>
        </Link>
        <button
          onClick={() => {
            choose("draft");
            search("");
          }}
        >
          <Files />
          Viết tiếp
          <small>
            {rows
              ? rows.filter((x) => x.status === "draft").length + " bản nháp"
              : "Xem nháp"}{" "}
            ↓
          </small>
        </button>
      </div>
      <Activity />
      <h2>Bài viết trong CMS</h2>
      <div className={s.flex}>
        <input
          aria-label="Tìm bài"
          type="search"
          placeholder="Tìm tiêu đề, chuyên mục…"
          value={query}
          onChange={(e) => search(e.target.value)}
        />
        <select
          aria-label="Trạng thái"
          value={filter}
          onChange={(e) => choose(e.target.value)}
        >
          <option value="">Tất cả ({rows?.length ?? "…"})</option>
          <option value="draft">Bản nháp</option>
          <option value="published">Đã đăng</option>
        </select>
      </div>
      {error ? (
        <p role="alert">{error}</p>
      ) : !list ? (
        <p>Đang tải bài…</p>
      ) : !list.length ? (
        <p>Không có bài phù hợp.</p>
      ) : (
        list.map((p) => (
          <div className={s.row} key={p.id}>
            <Link href={"/admin/posts/new?id=" + encodeURIComponent(p.id)}>
              <span
                style={{
                  position: "relative",
                  float: "left",
                  width: "clamp(82px,20vw,132px)",
                  aspectRatio: "1.6",
                  overflow: "hidden",
                  borderRadius: 10,
                  marginRight: 14,
                  marginBottom: 6,
                }}
              >
                <EditorialPicture
                  src={coverFor(p)}
                  title={p.title}
                  slug={p.slug}
                  category={p.category}
                  sizes="132px"
                  decorative
                />
              </span>
              <small>
                {p.status === "draft" ? "BẢN NHÁP" : "ĐÃ ĐĂNG"} · {p.category}{" "}
                {p.updated_at &&
                  "· " + new Date(p.updated_at).toLocaleDateString("vi-VN")}
              </small>
              <strong>{p.title}</strong>
            </Link>
            <div className={s.flex}>
              <Link href={"/admin/posts/new?id=" + encodeURIComponent(p.id)}>
                {p.status === "draft" ? "Viết tiếp" : "Sửa"}
              </Link>
              {p.status === "published" && (
                <Link href={"/congnghe/" + p.slug}>Xem ↗</Link>
              )}
            </div>
          </div>
        ))
      )}
    </main>
  );
}
