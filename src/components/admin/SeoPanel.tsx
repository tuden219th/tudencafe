"use client";
import { useEffect, useState } from "react";
import { cmsRequest } from "@/app/admin/request";
import { related, suggestion, type Candidate } from "@/lib/seo";
import s from "./seo.module.css";
type Input = {
  title: string;
  slug: string;
  category: string;
  content: string;
  excerpt: string;
  seo_title?: string;
  seo_description?: string;
  cover_image?: string;
};
let loading: Promise<Candidate[]> | undefined;
function load() {
  if (!loading) {
    loading = cmsRequest<Candidate[]>("related").finally(() => {
      loading = undefined;
    });
  }
  return loading;
}
export default function SeoPanel({
  form: f,
  source,
  apply,
}: {
  form: Input;
  source?: string;
  apply?: (patch: { seo_title: string; seo_description: string }) => void;
}) {
  const [rows, set] = useState<Candidate[] | null>(),
    [open, show] = useState(false);
  useEffect(() => {
    if (!open) return;
    let active = true;
    load()
      .then((x) => {
        if (active) set(x);
      })
      .catch(() => {
        if (active) set(null);
      });
    return () => {
      active = false;
    };
  }, [open]);
  const href = "/congnghe/" + f.slug;
  const title = (f.seo_title || f.title).trim(),
    description = (f.seo_description || f.excerpt).trim();
  const matches = related(f.title, f.category, href, rows || []);
  const duplicate = matches.find((x) => x.duplicate);
  const recommended = matches.filter((x) => !x.duplicate).slice(0, 3);
  const proposed = suggestion(f.title, f.excerpt, f.content);
  const checks: [boolean, string][] = [
    [
      title.length >= 20 && title.length <= 65,
      "Tiêu đề rõ ý, gợi ý 20–65 ký tự (" + title.length + ")",
    ],
    [
      description.length >= 60 && description.length <= 160,
      "Mô tả gợi ý 60–160 ký tự (" + description.length + ")",
    ],
    [
      /^[a-z0-9]+(-[a-z0-9]+)*$/.test(f.slug) && f.slug.length <= 90,
      "Đường dẫn gọn, không dấu",
    ],
    [
      !!(f.cover_image || f.title.trim()),
      f.cover_image
        ? "Đã chọn ảnh minh họa"
        : "Dùng ảnh minh họa tự động theo chủ đề",
    ],
    [
      !!source || /^https?:\/\/\S+$/m.test(f.content),
      "Nguồn tham khảo trên dòng riêng nếu trích dẫn",
    ],
    [
      !!rows && !duplicate,
      duplicate
        ? "Tiêu đề gần giống bài đã đăng"
        : "Đối chiếu tiêu đề với bài đã đăng",
    ],
    [recommended.length > 0, "Có bài đọc tiếp tự động"],
  ];
  return (
    <details className={s.panel} onToggle={(e) => show(e.currentTarget.open)}>
      <summary>
        Kiểm tra SEO và xem trước tìm kiếm{" "}
        {rows
          ? " · " +
            Math.round(
              (100 * checks.filter((x) => x[0]).length) / checks.length,
            ) +
            "/100"
          : ""}
      </summary>
      {open && (
        <>
          <p>
            Điểm biên tập nội bộ. Google có thể hiển thị tiêu đề và mô tả khác.
          </p>
          <div className={s.preview}>
            <small>tudencafe.com{href}</small>
            <div>{title || "Chưa có tiêu đề"} | Từ Đến Coffee</div>
            {description || "Hãy viết mô tả ngắn."}
          </div>
          {rows === null ? (
            <p>Chưa đối chiếu được bài đã đăng. Đóng và mở lại để thử lại.</p>
          ) : !rows ? (
            <p>Đang đối chiếu…</p>
          ) : null}
          {checks.map(([ok, label]) => (
            <div key={label} style={{ color: ok ? "#135445" : "#93420e" }}>
              {ok ? "✓ " : "○ "}
              {label}
            </div>
          ))}
          {duplicate && (
            <a href={duplicate.href} target="_blank" rel="noopener noreferrer">
              {duplicate.title} ↗
            </a>
          )}
          {proposed.title && (
            <>
              <h3>Gợi ý từ bản thảo</h3>
              <b>{proposed.title}</b>
              <p>{proposed.description}</p>
              {apply && (
                <button
                  type="button"
                  onClick={() =>
                    apply({
                      seo_title: proposed.title,
                      seo_description: proposed.description,
                    })
                  }
                >
                  Dùng gợi ý cho hai trường SEO
                </button>
              )}
            </>
          )}
          {recommended.length > 0 && (
            <>
              <h3>Đọc tiếp khi xuất bản</h3>
              {recommended.map((p) => (
                <a
                  key={p.href}
                  href={p.href}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  {p.title} ↗
                </a>
              ))}
            </>
          )}
        </>
      )}
    </details>
  );
}
