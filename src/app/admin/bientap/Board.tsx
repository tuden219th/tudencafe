"use client";
import { StoryText } from "@/components/technology/StoryText";
import { Radar } from "./Radar";
import { CoverPicker } from "@/components/admin/CoverPicker";
import SeoPanel from "@/components/admin/SeoPanel";
import Link from "next/link";
import { useState, useCallback, useEffect, useRef } from "react";
import { supabase } from "@/lib/supabase/client";
import {
  day,
  sources,
  feeds,
  type Desk,
  type Draft,
} from "@/lib/editorial/core";
import s from "./desk.module.css";
type Data = Desk & { active: boolean; today: string };
const tabs = {
  pending: "Chờ duyệt",
  skipped: "Đã bỏ qua",
  published: "Đã đăng",
};
const date = (v: string) => v.split("-").reverse().join("/");
type Send = (command?: object, message?: string) => Promise<void>;
function Editor({
  item,
  send,
  busy,
}: {
  item: Draft;
  send: Send;
  busy: boolean;
}) {
  const [title, setTitle] = useState(item.title);
  const [excerpt, setExcerpt] = useState(item.excerpt);
  const [content, setContent] = useState(item.content);
  const [confirmed, check] = useState(false);
  const [cover_image, selectCover] = useState(item.cover_image || "");
  const post = { ...item, title, cover_image };
  const dirty =
    cover_image !== (item.cover_image || "") ||
    title !== item.title ||
    excerpt !== item.excerpt ||
    content !== item.content;
  useEffect(() => {
    if (!dirty) return;
    const warn = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = true;
    };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);
  function submit(action: string) {
    if (
      action === "skip" &&
      dirty &&
      !confirm("Bỏ qua bài và bỏ các chỉnh sửa chưa lưu?")
    )
      return;
    if (
      action === "publish" &&
      !window.confirm("Đăng công khai bài “" + title + "” lên trang Công nghệ?")
    )
      return;
    send(
      {
        action,
        slug: item.slug,
        revision: item.revision,
        copy: { title, excerpt, content, cover_image },
        confirmed,
      },
      action === "publish"
        ? "Đã đăng bài trên trang Công nghệ."
        : action === "skip"
          ? "Đã chuyển sang mục bỏ qua."
          : action === "restore"
            ? "Đã khôi phục bài."
            : "Đã lưu bản nháp.",
    );
  }
  return (
    <article>
      <div className={s.bar}>
        <b>
          {item.name} · {item.publisher || item.version}
        </b>
        <span>
          {item.ai ? "Bản nháp AI" : "Bản theo mẫu"} ·{" "}
          {date(day(Date.parse(item.created)))}
        </span>
      </div>
      {item.priority !== undefined && (
        <p>
          Ưu tiên {item.priority}/100 · {item.reasons?.join(" · ")}
        </p>
      )}
      <CoverPicker compact post={post} />
      <h2>{title}</h2>
      <p>{excerpt}</p>
      <a href={item.url} target="_blank" rel="noopener noreferrer">
        Nguồn phát hành ngày {date(day(Date.parse(item.date)))} ↗
      </a>
      {item.state === "published" ? (
        <Link href={"/congnghe/" + item.slug}>Đọc bài đã đăng →</Link>
      ) : item.state === "skipped" ? (
        <button disabled={busy} onClick={() => submit("restore")}>
          Khôi phục
        </button>
      ) : (
        <details>
          <summary>Đọc, chỉnh sửa và duyệt {dirty ? "· Chưa lưu" : ""}</summary>
          <fieldset
            disabled={busy}
            onChange={(e) => {
              if (!(
                e.target instanceof HTMLInputElement &&
                e.target.type === "checkbox"
              ))
                check(false);
            }}
          >
            <CoverPicker
              post={post}
              onPick={(v) => {
                selectCover(v);
                check(false);
              }}
            />
            <label>
              Tiêu đề
              <input
                maxLength={145}
                value={title}
                onChange={(e) => setTitle(e.target.value)}
              />
            </label>
            <label>
              Mô tả ngắn
              <textarea
                rows={3}
                maxLength={300}
                value={excerpt}
                onChange={(e) => setExcerpt(e.target.value)}
              />
            </label>
            <label>
              Nội dung
              <textarea
                rows={12}
                maxLength={7000}
                value={content}
                onChange={(e) => setContent(e.target.value)}
              />
            </label>
            <SeoPanel
              source={item.url}
              form={{
                ...post,
                excerpt,
                content,
                seo_description: excerpt.slice(0, 160),
              }}
            />
            <details>
              <summary>
                Xem trước · {content.trim().split(/\s+/).filter(Boolean).length}{" "}
                từ
              </summary>
              <CoverPicker post={post} />
              <h2>{title}</h2>
              <strong>{excerpt}</strong>
              <StoryText post={post} content={content} />
            </details>
            <p>
              Đường dẫn nguồn được thêm tự động cuối bài. Kiểm tra phiên bản,
              ngày công bố, quyền sử dụng và từng nhận định trước khi đăng.
            </p>
            <label>
              <input
                type="checkbox"
                checked={confirmed}
                onChange={(e) => check(e.target.checked)}
              />{" "}
              Tôi đã đối chiếu nguồn và duyệt nội dung.
            </label>
            <div className={s.bar}>
              <button onClick={() => submit("save")}>Lưu chỉnh sửa</button>
              <button onClick={() => submit("skip")}>Bỏ qua</button>
              <button
                disabled={!confirmed}
                className={s.primary}
                onClick={() => submit("publish")}
              >
                Đăng ngay
              </button>
            </div>
          </fieldset>
        </details>
      )}
    </article>
  );
}
export default function Board() {
  const [data, setData] = useState<Data>();
  const [busy, setBusy] = useState(false);
  const [status, show] = useState("");
  const [tab, choose] = useState<Draft["state"]>("pending");
  const [query, search] = useState("");
  const [onlyAI, filter] = useState(false);
  const visible = (d: Draft) =>
    d.state === tab &&
    (!onlyAI || d.ai) &&
    (d.title + " " + d.name + " " + d.version)
      .toLowerCase()
      .includes(query.trim().toLowerCase());
  const running = useRef(false);
  const send: Send = useCallback(async (command?: object, message = "") => {
    if (running.current) return;
    running.current = true;
    setBusy(true);
    show("Đang xử lý…");
    try {
      const {
        data: { session },
      } = await supabase.auth.getSession();
      if (!session) {
        setData(undefined);
        show("Cần đăng nhập lại CMS.");
        return;
      }
      const response = await fetch("/api/admin/editorial", {
        method: command ? "POST" : "GET",
        cache: "no-store",
        headers: {
          Authorization: "Bearer " + session.access_token,
          "Content-Type": "application/json",
        },
        body: command ? JSON.stringify(command) : undefined,
      });
      const result = await response.json();
      if (!response.ok) {
        if (response.status === 403) setData(undefined);
        show(result.message);
        return;
      }
      setData(result);
      show(message);
    } catch {
      show("Kết nối bị gián đoạn. Hãy tải lại trước khi thao tác tiếp.");
    } finally {
      running.current = false;
      setBusy(false);
    }
  }, []);
  useEffect(() => {
    const timer = setTimeout(() => send(), 0);
    const { data: subscription } = supabase.auth.onAuthStateChange((event) => {
      if (event === "SIGNED_OUT") {
        setData(undefined);
        location.replace("/admin/cms/login");
      }
    });
    return () => {
      clearTimeout(timer);
      subscription.subscription.unsubscribe();
    };
  }, [send]);
  return (
    <main className={s.desk}>
      <div className={s.wrap}>
        <div className={s.bar}>
          <Link href="/admin/cms">← Quản trị</Link>
          <Link href="/congnghe">Trang Công nghệ ↗</Link>
        </div>
        <h1>Duyệt bài công nghệ</h1>
        <p>
          01–30/01/2027 · 6–7 giờ sáng Việt Nam · Tối đa 3 nháp/ngày. Chỉ đăng
          khi bạn duyệt.
        </p>
        {data && (
          <>
            <div className={s.panel}>
              <div className={s.bar}>
                <b>
                  {!data.active
                    ? "Đã kết thúc thử nghiệm"
                    : data.paused
                      ? "Đã tạm dừng"
                      : "Đang chạy"}
                </b>
                {data.active && (
                  <>
                    <button
                      disabled={busy}
                      onClick={() =>
                        send({ action: "pause", paused: !data.paused })
                      }
                    >
                      {data.paused ? "Bật lại" : "Tạm dừng"}
                    </button>
                    <button
                      disabled={
                        busy ||
                        data.paused ||
                        (data.today === data.run?.date &&
                          (data.run.retried ||
                            !data.items.some(
                              (d) =>
                                !d.ai &&
                                d.revision === 1 &&
                                d.state === "pending" &&
                                day(Date.parse(d.created)) === data.today,
                            )))
                      }
                      onClick={() =>
                        send({ action: "run" }, "Đã kiểm tra nguồn.")
                      }
                    >
                      {data.today === data.run?.date
                        ? "Thử lại AI"
                        : "Tạo nháp hôm nay"}
                    </button>
                  </>
                )}
              </div>
              <p>
                {data.run
                  ? date(data.run.date) +
                    " · Đọc được " +
                    data.run.checked +
                    "/" +
                    (data.run.total || sources.length) +
                    " nguồn · " +
                    data.run.count +
                    " bản nháp (" +
                    data.run.ai +
                    " dùng AI)"
                  : "Chưa chạy lần đầu."}
              </p>
              <details>
                <summary>
                  Nguồn đang theo dõi · {feeds.length + sources.length}
                </summary>
                {feeds.map(([name, url]) => (
                  <a
                    key={url}
                    href={url}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    {name} ↗
                  </a>
                ))}
                {sources.map(([repo, name]) => (
                  <a
                    href={"https://github.com/" + repo + "/releases"}
                    target="_blank"
                    rel="noopener noreferrer"
                    key={repo}
                  >
                    {name} ↗
                  </a>
                ))}
              </details>
            </div>
            <div className={s.bar}>
              <input
                type="search"
                aria-label="Tìm bản nháp"
                placeholder="Tên ứng dụng, tiêu đề, phiên bản…"
                value={query}
                onChange={(e) => search(e.target.value)}
              />
              <button aria-pressed={onlyAI} onClick={() => filter(!onlyAI)}>
                Chỉ bài AI
              </button>
            </div>
            <div className={s.bar}>
              {(Object.keys(tabs) as Draft["state"][]).map((t) => (
                <button
                  key={t}
                  aria-pressed={tab === t}
                  onClick={() => choose(t)}
                >
                  {tabs[t]} · {data.items.filter((x) => x.state === t).length}
                </button>
              ))}
            </div>
          </>
        )}
        {data && <Radar />}
        <div role="status" className={s.notice}>
          {status}
        </div>
        {data?.items.map((d) => (
          <div key={d.slug + "-" + d.revision} hidden={!visible(d)}>
            <Editor item={d} send={send} busy={busy} />
          </div>
        ))}
        {data && !data.items.some(visible) && (
          <p>
            Chưa có bài phù hợp.{" "}
            {(query || onlyAI) && (
              <button
                onClick={() => {
                  search("");
                  filter(false);
                }}
              >
                Xóa bộ lọc
              </button>
            )}
          </p>
        )}
      </div>
    </main>
  );
}
