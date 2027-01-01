"use client";
import { useState, useEffect } from "react";
import Link from "next/link";
import { remaining, events, momentVN, todayVN, daysBetween } from "@/lib/dates";
import s from "@/app/tools.module.css";
function useTime() {
  const [now, set] = useState<number | null>(null);
  useEffect(() => {
    const tick = () => set(Date.now());
    tick();
    const timer = setInterval(tick, 1000);
    return () => clearInterval(timer);
  }, []);
  return now;
}
function Digits({ date, now }: { date: string; now: number | null }) {
  const values = now === null ? null : remaining(date, now);
  return (
    <div className={s.digits} role="timer">
      {["Ngày", "Giờ", "Phút", "Giây"].map((unit, i) => (
        <div key={unit}>
          {values ? String(values[i]).padStart(2, "0") : "–"}
          <small>{unit}</small>
        </div>
      ))}
    </div>
  );
}
export function Featured({ id }: { id?: string }) {
  const now = useTime();
  const active =
    events.find((e) => e.id === id) ||
    events.find((e) => !now || momentVN(e.date) > now);
  const passed = active && now && now >= momentVN(active.date);
  const celebrating =
    (!id || id === "nam-moi-2027") && now !== null &&
    now >= momentVN("2027-01-01") && now < momentVN("2027-01-04");
  const tet = events.find((event) => event.id === "tet-2027");
  return (
    <div className={s.feature}>
      {celebrating && tet ? (
        <div className={`${s.night} ${s.celebration}`}>
          <div>
            <small>✦ TỪ ĐẾN COFFEE ✦</small>
            <h2>Chào 2027!</h2>
            <p>Chúc bạn một năm đủ thảnh thơi để ngồi uống cà phê với những người mình thương.</p>
          </div>
          <div>
            <Link href={"/dem-nguoc/" + tet.id}>Còn bao lâu đến {tet.name}? →</Link>
            <Digits date={tet.date} now={now} />
          </div>
        </div>
      ) : active && (
        <div className={s.night}>
          <div>
            <small>GIỜ VIỆT NAM · UTC+7</small>
            <h2>
              <Link href={"/dem-nguoc/" + active.id}>
                {active.id === "nam-moi-2027" && !passed ? "Cùng đón 2027" : active.name} {id ? "" : "↗"}
              </Link>
            </h2>
            <time dateTime={active.date}>
              00:00 · {active.date.split("-").reverse().join("/")}
            </time>
          </div>
          {passed ? (
            <b>Đã đến mốc đếm ngược</b>
          ) : (
            <Digits date={active.date} now={now} />
          )}
        </div>
      )}
      {id && <div className={s.links}>
        <Link href="/thoi-tiet/ha-noi">Thời tiết Hà Nội & toàn quốc →</Link>
        <Link href="/tinh-lai-suat">Tính lãi tiết kiệm →</Link>
        <Link href="/ty-gia">Tỷ giá & đổi ngoại tệ →</Link>
        <Link href="/lich-am">Lịch âm hôm nay →</Link>
        <Link href="/lich-xem-tv">VTV3 · Xem và hẹn giờ →</Link>
        {events
          .filter((e) => e !== active && !(celebrating && e === tet) && (!now || momentVN(e.date) > now))
          .map((e) => (
            <Link key={e.id} href={"/dem-nguoc/" + e.id}>
              {e.name} →
            </Link>
          ))}
        <Link href="/tinh-ngay">Tính khoảng cách giữa hai ngày →</Link>
      </div>}
    </div>
  );
}
export function Calculator() {
  const [from, start] = useState(""),
    [to, end] = useState(""),
    [both, include] = useState(false);
  const now = useTime();
  const first = from || (now ? todayVN(now) : "");
  const count = daysBetween(first, to, both);
  return (
    <>
      <div className={s.fields}>
        <label>
          Từ ngày
          <input
            type="date"
            value={first}
            onChange={(e) => start(e.target.value)}
          />
        </label>
        <label>
          Đến ngày
          <input type="date" value={to} onChange={(e) => end(e.target.value)} />
        </label>
      </div>
      <label>
        <input
          type="checkbox"
          checked={both}
          onChange={(e) => include(e.target.checked)}
        />{" "}
        Tính cả ngày đầu và ngày cuối
      </label>
      <output className={s.result}>
        {Number.isFinite(count)
          ? count.toLocaleString("vi-VN") + " ngày"
          : "Chọn ngày kết thúc"}
      </output>
      <div className={s.links}>
        <button
          onClick={() => {
            start("");
            end("");
            include(false);
          }}
        >
          Đặt lại
        </button>
        {events
          .filter((e) => !now || momentVN(e.date) > now)
          .map((e) => (
            <button
              key={e.id}
              onClick={() => {
                start("");
                end(e.date);
                include(false);
              }}
            >
              Từ hôm nay đến {e.name}
            </button>
          ))}
      </div>
    </>
  );
}
