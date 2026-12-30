"use client";
import Link from "next/link";
import { matchTools } from "@/lib/toolIndex";
import { useState, useEffect, useRef, useCallback } from "react";
import { supabase } from "@/lib/supabase/client";
import type { Trend } from "@/lib/trends";
import s from "../../tools.module.css";
const format = (date: string) =>
  new Date(date).toLocaleString("vi-VN", {
    timeZone: "Asia/Ho_Chi_Minh",
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
export default function Board() {
  const [feed, setFeed] = useState<{ items: Trend[]; fetched: string } | null>(
    null,
  );
  const [message, setMessage] = useState("Đang kiểm tra quyền quản trị…");
  const [query, search] = useState("");
  const [order, sort] = useState("new");
  const [busy, setBusy] = useState(false);
  const [stale, setStale] = useState(false);
  const running = useRef(false);
  const refresh = useCallback(async () => {
    if (running.current) return;
    running.current = true;
    setBusy(true);
    try {
      const {
        data: { session },
      } = await supabase.auth.getSession();
      const res = session
        ? await fetch("/api/admin/trends", {
            headers: { Authorization: "Bearer " + session.access_token },
            cache: "no-store",
          })
        : null;
      if (!res || res.status === 401 || res.status === 403) {
        setFeed(null);
        setMessage(
          res?.status === 403
            ? "Chỉ quản trị viên được xem dữ liệu."
            : "Đăng nhập CMS để xem xu hướng.",
        );
        return;
      }
      if (!res.ok) throw Error();
      const result = await res.json();
      setStale(Date.now() - Date.parse(result.fetched) > 1200000);
      setFeed(result);
      setMessage("");
    } catch {
      setMessage("Không lấy được dữ liệu mới. Vui lòng thử lại sau.");
    } finally {
      setBusy(false);
      running.current = false;
    }
  }, []);
  useEffect(() => {
    const timer = setInterval(refresh, 600000);
    const { data } = supabase.auth.onAuthStateChange(() => {
      setFeed(null);
      setTimeout(refresh, 0);
    });
    return () => {
      clearInterval(timer);
      data.subscription.unsubscribe();
    };
  }, [refresh]);
  const rows = (feed?.items || [])
    .filter((t) => t.title.toLowerCase().includes(query.toLowerCase().trim()))
    .sort((a, b) =>
      order === "new"
        ? b.published.localeCompare(a.published)
        : b.volume - a.volume,
    );
  return (
    <main className={s.shell}>
      <div className={s.bar}>
        <Link href="/admin/cms">← CMS</Link>
        <a
          href="https://trends.google.com/trending?geo=VN"
          target="_blank"
          rel="noreferrer"
        >
          Google Trends ↗
        </a>
      </div>
      <h1>Xu hướng tìm kiếm Việt Nam</h1>
      <p>
        Kiểm tra mỗi 10 phút khi mở trang. Lượt tìm là mức ước tính của Google
        Trends, không phải lượt truy cập Từ Đến.
      </p>
      {message && (
        <p role="status">
          {message}{" "}
          {!busy && !feed && <Link href="/admin/cms/login">Đăng nhập CMS</Link>}
        </p>
      )}
      {feed && (
        <>
          <p>
            {stale ? "Dữ liệu cũ · " : ""}Lấy lúc {format(feed.fetched)} · giờ
            Việt Nam
          </p>
          <div className={s.fields}>
            <input
              type="search"
              aria-label="Tìm từ khóa"
              placeholder="Lọc từ khóa"
              value={query}
              onChange={(e) => search(e.target.value)}
            />
            <select
              aria-label="Sắp xếp"
              value={order}
              onChange={(e) => sort(e.target.value)}
            >
              <option value="new">Mới nhất</option>
              <option value="volume">Lượt tìm cao nhất</option>
            </select>
          </div>
        </>
      )}
      <button disabled={busy} onClick={refresh}>
        {busy ? "Đang kiểm tra…" : "Kiểm tra lại"}
      </button>
      {feed && (
        <>
          <p>
            Chọn từ khóa để xem trên Google Trends. Không tự động đăng nội dung
            lên website.
          </p>
          {!rows.length && <p>Không có từ khóa phù hợp.</p>}
          {rows.map((t, i) => (
            <div key={t.title + i}>
              <a
                className={s.line}
                target="_blank"
                rel="noreferrer"
                href={
                  "https://trends.google.com/trends/explore?geo=VN&date=now%201-d&q=" +
                  encodeURIComponent(t.title)
                }
              >
                <span>
                  {t.title} ↗<small>{format(t.published)}</small>
                </span>
                <b>{t.volume.toLocaleString("vi-VN")}+</b>
              </a>
              {matchTools(t.title).map((tool) => (
                <p key={tool.href}>
                  <Link href={tool.href}>
                    Tiện ích liên quan · {tool.name} →
                  </Link>
                </p>
              ))}
            </div>
          ))}
          <p>
            <a
              href="https://search.google.com/search-console/performance/search-analytics?resource_id=https%3A%2F%2Ftudencafe.com%2F"
              target="_blank"
              rel="noreferrer"
            >
              Đối chiếu truy vấn của Từ Đến trong Search Console ↗
            </a>
          </p>
        </>
      )}
    </main>
  );
}
