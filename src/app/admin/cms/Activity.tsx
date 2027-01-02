"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { cmsRequest } from "../request";
import type { report } from "@/lib/trafficStore";
import s from "./activity.module.css";
export function Activity() {
  const [data, set] = useState<Awaited<ReturnType<typeof report>>>(),
    [error, say] = useState(""),
    [tick, refresh] = useState(0);
  useEffect(() => {
    let active = true;
    cmsRequest<Awaited<ReturnType<typeof report>>>("traffic")
      .then((r) => {
        if (active) set(r);
      })
      .catch((e) => {
        if (active) say(e.message);
      });
    return () => {
      active = false;
    };
  }, [tick]);
  const max = Math.max(1, ...(data?.days.map((d) => d.views) || []));
  return (
    <section className={s.box}>
      <header>
        <h2>Nhịp ghé thăm</h2>
        <button
          onClick={() => {
            refresh(tick + 1);
            say("");
            set(undefined);
          }}
          disabled={!error && !data}
        >
          Cập nhật
        </button>
      </header>
      {error ? (
        <p role="alert">{error}</p>
      ) : data ? (
        <>
          <small>
            Giờ Hà Nội ·{" "}
            {new Date(data.asOf).toLocaleString("vi-VN", {
              timeZone: "Asia/Ho_Chi_Minh",
            })}
          </small>
          <div className={s.metrics}>
            {[
              ["Hôm nay", data.days[0].views],
              ["7 ngày qua", data.week],
              ["7 ngày trước", data.previous],
              ["Xem menu", data.days.reduce((n, x) => n + x.menu, 0)],
              ["Bấm gọi", data.days.reduce((n, x) => n + x.call, 0)],
              ["Chỉ đường", data.days.reduce((n, x) => n + x.map, 0)],
            ].map(([k, v]) => (
              <div key={k}>
                {k}
                <strong>{v}</strong>
              </div>
            ))}
          </div>
          <div className={s.chart}>
            {data.days
              .slice()
              .reverse()
              .map((d) => (
                <div key={d.date}>
                  <b>{d.views}</b>
                  <i style={{ height: Math.round((70 * d.views) / max) + 2 }} />
                  {d.date.slice(5).split("-").reverse().join("/")}
                </div>
              ))}
          </div>
          <h3>Bài được đọc nhiều · 7 ngày</h3>
          {data.top.length ? (
            data.top.map((p) => (
              <Link key={p.href} href={p.href}>
                {p.title}
                <b>{p.views}</b>
              </Link>
            ))
          ) : (
            <p>Chưa ghi nhận lượt đọc bài.</p>
          )}
          <small>
            Lượt xem trang, không phải số người. Menu, nút gọi và chỉ đường tính
            trong 7 ngày. Chỉ tính từ lúc bật đo, có thể thiếu lượt do chặn theo
            dõi. Số bấm gọi không xác nhận cuộc gọi đã kết nối.
          </small>
        </>
      ) : (
        <p>Đang tổng hợp lượt xem…</p>
      )}
      <Link href="/admin/seo">Từ khóa tìm kiếm từ Search Console →</Link>
    </section>
  );
}
