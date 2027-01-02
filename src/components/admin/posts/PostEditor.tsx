"use client";
import { StoryText } from "@/components/technology/StoryText";
import { CoverPicker } from "../CoverPicker";
import SeoPanel from "../SeoPanel";
import Link from "next/link";
import { useEffect, useState } from "react";
import { cmsRequest } from "@/app/admin/request";
import { supabase } from "@/lib/supabase/client";
import s from "@/app/admin/cms.module.css";
const initial = {
  id: undefined as string | undefined,
  updated_at: null as string | null,
  status: "draft",
  title: "",
  slug: "",
  content: "",
  excerpt: "",
  author: "Từ Đến Coffee",
  category: "Ứng dụng",
  tags: "",
  featured: false,
  cover_image: "",
  seo_title: "",
  seo_description: "",
  seo_keywords: "",
};
type Form = typeof initial;
const slug = (v: string) =>
  v
    .toLowerCase()
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .replaceAll("đ", "d")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
const csv = (v: string) =>
  v
    .split(",")
    .map((t) => t.trim())
    .filter(Boolean);
export default function PostEditor({ id }: { id?: string }) {
  const [form, set] = useState(initial);
  const [key, identify] = useState("");
  const [dirty, mark] = useState(false);
  const [preview, show] = useState(false);
  const [busy, wait] = useState(false);
  const [message, say] = useState("");
  const published = form.status === "published";
  useEffect(() => {
    let active = true;
    async function load() {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) throw Error("Cần đăng nhập lại.");
      const storage = "cms-writing-" + user.id + "-" + (id || "new");
      const data = id
        ? await cmsRequest<Form>("articles?id=" + encodeURIComponent(id))
        : initial;
      if (!active) return;
      const loaded = {
        ...initial,
        ...Object.fromEntries(
          Object.entries(data)
            .filter(([k, v]) => v != null || k === "updated_at")
            .map(([k, v]) => [k, Array.isArray(v) ? v.join(", ") : v]),
        ),
      } as Form;
      set(loaded);
      identify(storage);
      try {
        const backup = JSON.parse(sessionStorage.getItem(storage) || "null");
        if (
          backup &&
          backup.updated_at === loaded.updated_at &&
          backup.id === loaded.id
        ) {
          set(backup);
          mark(true);
          say("Đã khôi phục phần chưa lưu trong thẻ này.");
        }
      } catch {
        say("Không thể giữ bản tạm. Hãy lưu lên CMS thường xuyên.");
      }
    }
    load().catch((e) => say(e.message));
    return () => {
      active = false;
    };
  }, [id]);
  function change(patch: Partial<Form>) {
    const next = { ...form, ...patch };
    set(next);
    mark(true);
    say("");
    try {
      sessionStorage.setItem(key, JSON.stringify(next));
    } catch {
      say("Trình duyệt không lưu được bản tạm. Hãy lưu lên CMS.");
    }
  }
  async function save(publish: boolean) {
    if (!form.title.trim() || !form.slug) {
      say("Nhập tiêu đề và đường dẫn bài viết.");
      return;
    }
    if (publish && form.content.trim().length < 20) {
      say("Nội dung cần tối thiểu 20 ký tự để đăng.");
      return;
    }
    if (
      publish &&
      !confirm(
        (published ? "Cập nhật bài đang công khai" : "Đăng bài công khai") +
          " “" +
          form.title +
          "”?",
      )
    )
      return;
    wait(true);
    try {
      const result = await cmsRequest<
        Pick<Form, "id" | "updated_at" | "slug" | "status">
      >("articles", {
        ...form,
        tags: csv(form.tags),
        seo_keywords: csv(form.seo_keywords),
        status: publish ? "published" : "draft",
        confirmed: publish,
      });
      set({ ...form, ...result });
      mark(false);
      try {
        sessionStorage.removeItem(key);
      } catch {}
      if (!form.id && result.id) {
        identify(key.slice(0, -3) + result.id);
        window.history.replaceState(
          null,
          "",
          "/admin/posts/new?id=" + encodeURIComponent(result.id),
        );
      }
      say(publish ? "Đã lưu và đăng bài." : "Đã lưu bản nháp trên CMS.");
    } catch (e) {
      say(e instanceof Error ? e.message : "Chưa thể lưu bài.");
    } finally {
      wait(false);
    }
  }
  if (!key)
    return (
      <main className={s.wrap}>{message || "Đang mở trình soạn thảo…"}</main>
    );
  return (
    <main className={s.wrap}>
      <div className={s.flex}>
        <h1>
          {published
            ? "Sửa bài đã đăng"
            : form.id
              ? "Viết tiếp"
              : "Viết bài mới"}
        </h1>
        <button onClick={() => show(!preview)}>
          {preview ? "Soạn thảo" : "Xem trước"}
        </button>
      </div>
      <p>
        {form.content.trim().split(/\s+/).filter(Boolean).length} từ ·{" "}
        {dirty ? "Chưa lưu lên CMS" : form.id ? "Đã lưu" : "Bản mới"}
      </p>
      {preview ? (
        <article className={s.preview}>
          <CoverPicker post={form} />
          <small>
            {form.category} · {form.author}
          </small>
          <h1>{form.title || "Chưa có tiêu đề"}</h1>
          <strong>{form.excerpt}</strong>
          <StoryText post={form} content={form.content} />
        </article>
      ) : (
        <fieldset disabled={busy}>
          <label>
            Tiêu đề
            <input
              value={form.title}
              maxLength={200}
              onChange={(e) =>
                change({
                  title: e.target.value,
                  slug:
                    !published && (!form.slug || form.slug === slug(form.title))
                      ? slug(e.target.value)
                      : form.slug,
                })
              }
            />
          </label>
          <label>
            Chuyên mục
            <input
              value={form.category}
              list="topics"
              onChange={(e) => change({ category: e.target.value })}
            />
            <datalist id="topics">
              {[
                "AI",
                "Ứng dụng",
                "Điện thoại",
                "Máy tính",
                "Apple",
                "Android",
                "Gaming",
                "Camera",
                "Internet",
                "Khoa học",
                "Windows",
                "Review",
                "Xe",
              ].map((c) => (
                <option key={c}>{c}</option>
              ))}
            </datalist>
          </label>
          <label>
            Mô tả ngắn
            <textarea
              rows={2}
              maxLength={500}
              value={form.excerpt}
              onChange={(e) => change({ excerpt: e.target.value })}
            />
          </label>
          <label>
            Nội dung
            <textarea
              rows={12}
              value={form.content}
              onChange={(e) => change({ content: e.target.value })}
            />
          </label>
          <CoverPicker
            post={form}
            onPick={(cover_image) => change({ cover_image })}
          />
          <SeoPanel form={form} apply={change} />
          <details>
            <summary>Tùy chọn · đường dẫn, ảnh bìa và SEO</summary>
            <label>
              Đường dẫn /congnghe/
              <input
                disabled={published}
                value={form.slug}
                onChange={(e) => change({ slug: e.target.value })}
              />
            </label>
            {(
              [
                ["author", "Tác giả"],
                [
                  "cover_image",
                  "Ảnh bìa (/images/, images.unsplash.com hoặc picsum.photos)",
                ],
                ["tags", "Thẻ, cách nhau bằng dấu phẩy"],
                ["seo_title", "Tiêu đề SEO"],
                ["seo_description", "Mô tả SEO"],
                ["seo_keywords", "Từ khóa SEO, cách nhau bằng dấu phẩy"],
              ] as const
            ).map(([name, label]) => (
              <label key={name}>
                {label}
                <input
                  value={form[name]}
                  onChange={(e) => change({ [name]: e.target.value })}
                />
              </label>
            ))}
            <label>
              <input
                type="checkbox"
                checked={form.featured}
                onChange={(e) => change({ featured: e.target.checked })}
              />{" "}
              Bài nổi bật
            </label>
          </details>
        </fieldset>
      )}
      <div className={s.actions}>
        <div role="status">
          {message}{" "}
          {published && <a href={"/congnghe/" + form.slug}>Xem bài ↗</a>}
        </div>
        <div className={s.flex}>
          <Link href="/admin/cms">Danh sách</Link>
          {!published && (
            <button disabled={busy} onClick={() => save(false)}>
              Lưu nháp
            </button>
          )}
          <button
            className={s.primary}
            disabled={busy}
            onClick={() => save(true)}
          >
            {busy ? "Đang lưu…" : published ? "Cập nhật bài" : "Đăng bài"}
          </button>
        </div>
      </div>
    </main>
  );
}
