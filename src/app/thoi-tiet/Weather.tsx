"use client";
import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  Cloud,
  CloudFog,
  CloudLightning,
  CloudRain,
  CloudSun,
  CloudMoon,
  Sun,
  Moon,
  Snowflake,
  Droplets,
  Wind,
  Gauge,
  MapPin,
  Search,
  Bookmark,
  ChevronDown,
} from "lucide-react";
import { places, fold, type Place } from "@/lib/weather/places";
import { condition, local, type Forecast } from "@/lib/weather/model";
import Scene from "./Scene";
import s from "./sky.module.css";
const href = (p: Place) => "/thoi-tiet/" + p.slug;
const dateLabel = (d: string) => d.slice(8, 10) + "/" + d.slice(5, 7);
const time = (t: number) => local(t).slice(11, 16);
const mm = (v: number | null) =>
  v === null ? "—" : String(v).replace(".", ",") + " mm";
function Icon({ code }: { code: string }) {
  const night = code.includes("night");
  const I = code.includes("thunder")
    ? CloudLightning
    : code.includes("rain")
      ? CloudRain
      : code.includes("snow") || code.includes("sleet")
        ? Snowflake
        : code.includes("fog")
          ? CloudFog
          : code.includes("clearsky")
            ? night
              ? Moon
              : Sun
            : code === "cloudy"
              ? Cloud
              : night
                ? CloudMoon
                : CloudSun;
  return <I size={24} strokeWidth={1.65} aria-hidden />;
}
function Locations({ place }: { place: Place }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [q, setQ] = useState("");
  const [saved, save] = useState<string[]>([]);
  const [issue, warn] = useState(false);
  useEffect(() => {
    function sync() {
      try {
        const v = JSON.parse(localStorage.weatherPlaces || "[]");
        if (Array.isArray(v)) save(v);
      } catch {
        warn(true);
      }
    }
    const frame = requestAnimationFrame(sync);
    window.addEventListener("storage", sync);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("storage", sync);
    };
  }, []);
  const pinned = saved.includes(place.slug);
  const list = places.filter((p) =>
    fold(p.name + " " + p.aliases)
      .replaceAll(" ", "")
      .includes(fold(q).replaceAll(" ", "")),
  );
  return (
    <>
      <div className={s.controls}>
        <button
          onClick={() => {
            setQ("");
            dialog.current?.showModal();
          }}
        >
          <Search size={18} />
          Tìm địa điểm
        </button>
        <button
          aria-label={pinned ? "Bỏ lưu địa điểm" : "Lưu địa điểm"}
          aria-pressed={pinned}
          onClick={() => {
            const next = pinned
              ? saved.filter((x) => x !== place.slug)
              : [place.slug, ...saved];
            save(next);
            try {
              localStorage.weatherPlaces = JSON.stringify(next);
            } catch {
              warn(true);
            }
          }}
        >
          <Bookmark size={19} fill={pinned ? "currentColor" : "none"} />
        </button>
      </div>
      <dialog className={s.dialog} ref={dialog} aria-label="Chọn địa điểm">
        <div>
          <input
            autoFocus
            type="search"
            aria-label="Tìm tỉnh thành"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Tên tỉnh, thành phố…"
          />
          <button onClick={() => dialog.current?.close()}>Đóng</button>
        </div>
        {issue && <p>Trình duyệt không lưu được địa điểm.</p>}
        {!q && saved.length > 0 && (
          <>
            <b>Đã lưu trên máy</b>
            {places
              .filter((p) => saved.includes(p.slug))
              .map((p) => (
                <Link
                  key={p.slug}
                  href={href(p)}
                  prefetch={false}
                  onClick={() => dialog.current?.close()}
                >
                  {p.name}
                </Link>
              ))}
          </>
        )}
        <b>{list.length} điểm dự báo</b>
        {list.map((p) => (
          <Link
            key={p.slug}
            href={href(p)}
            prefetch={false}
            onClick={() => dialog.current?.close()}
          >
            {p.name}
            <small>{p.aliases}</small>
          </Link>
        ))}
        {!list.length && <p>Thử tìm theo tên tỉnh hoặc thành phố gần nhất.</p>}
      </dialog>
    </>
  );
}
function Panels({ data, place }: { data: Forecast; place: Place }) {
  const [index, pick] = useState(0);
  const strip = useRef<HTMLDivElement>(null);
  const h = data.hours[index] || data.hours[0],
    night = h.symbol.endsWith("night"),
    wet = /rain|thunder|sleet/.test(h.symbol);
  const low = Math.min(...data.days.map((d) => d.min)),
    high = Math.max(...data.days.map((d) => d.max));
  const shift = (n: number) =>
    strip.current?.scrollBy({ left: n * strip.current.clientWidth * 0.72 });
  const nextRain = data.hours
    .slice(0, 6)
    .find((x) => x.rain !== null && x.rain > 0);
  const stats = [
    [Droplets, "Độ ẩm", h.humidity + "%"],
    [Wind, "Gió", h.wind + " km/h"],
    [CloudRain, "Mưa trong 1 giờ", mm(h.rain)],
    [Gauge, "Áp suất", h.pressure + " hPa"],
  ] as const;
  return (
    <>
      <div className={s.hero} data-sky={night ? "night" : wet ? "rain" : "day"}>
        <Scene
          night={night}
          rain={wet}
          overcast={["cloudy", "fog"].includes(h.symbol)}
          hanoi={place.slug === "ha-noi"}
        />
        <div className={s.reading} aria-live="polite">
          <div className={s.place}>
            <MapPin size={19} />
            <h1>Thời tiết {place.name}</h1>
          </div>
          <div className={s.date}>
            {index === 0 ? "Giờ hiện tại" : "Dự báo"} · {time(h.t)} ·{" "}
            {dateLabel(h.date)}
          </div>
          <div className={s.temp}>
            {Math.round(h.temp)}
            <sup>°C</sup>
          </div>
          <div className={s.state}>
            <Icon code={h.symbol} />
            {condition(h.symbol)}
          </div>
        </div>
      </div>
      <div className={s.stats}>
        {stats.map(([Glyph, label, value]) => (
          <div key={label}>
            <Glyph size={21} />
            <span>{label}</span>
            <b>{value}</b>
          </div>
        ))}
      </div>
      <div className={s.pair}>
        <div className={s.panel}>
          <div className={s.head}>
            <h2>Dự báo từng giờ</h2>
            <div>
              <button aria-label="Các giờ trước" onClick={() => shift(-1)}>
                <ArrowLeft size={17} />
              </button>
              <button aria-label="Các giờ sau" onClick={() => shift(1)}>
                <ArrowRight size={17} />
              </button>
            </div>
          </div>
          <div ref={strip} className={s.strip}>
            {data.hours.map((x, i) => (
              <button
                key={x.t}
                aria-pressed={i === index}
                aria-label={
                  time(x.t) +
                  " " +
                  dateLabel(x.date) +
                  " " +
                  condition(x.symbol) +
                  " " +
                  Math.round(x.temp) +
                  " độ"
                }
                onClick={() => pick(i)}
              >
                {i ? x.hour + "h" : "Bây giờ"}
                <Icon code={x.symbol} />
                <b>{Math.round(x.temp)}°</b>
                <small>{mm(x.rain)}</small>
              </button>
            ))}
          </div>
          <p className={s.note}>
            <CloudRain size={19} />
            {nextRain
              ? "Dự báo có mưa lúc " +
                time(nextRain.t) +
                " ngày " +
                dateLabel(nextRain.date) +
                " · " +
                mm(nextRain.rain) +
                " trong một giờ."
              : data.hours.slice(0, 6).some((x) => x.rain === null)
                ? "Chưa đủ dữ liệu mưa trong 6 giờ tới."
                : "Dự báo không mưa trong 6 giờ tới."}
          </p>
          {index !== 0 && (
            <button
              className={s.reset}
              onClick={() => {
                pick(0);
                strip.current?.scrollTo({ left: 0 });
              }}
            >
              Về giờ hiện tại
            </button>
          )}
        </div>
        <div className={s.panel}>
          <h2>7 ngày tiếp theo</h2>
          {data.days.map((d, i) => (
            <div className={s.day} key={d.date}>
              <span>
                {!i
                  ? "Ngày mai"
                  : new Date(d.date).toLocaleDateString("vi-VN", {
                      weekday: "short",
                      timeZone: "UTC",
                    })}
                <small>{dateLabel(d.date)}</small>
              </span>
              <span
                title={condition(d.symbol)}
                aria-label={condition(d.symbol)}
              >
                <Icon code={d.symbol} />
              </span>
              <span>{d.min}°</span>
              <div>
                <i
                  style={{
                    left: ((d.min - low) * 100) / (high - low + 1) + "%",
                    width: ((d.max - d.min + 1) * 100) / (high - low + 1) + "%",
                  }}
                />
              </div>
              <b>{d.max}°</b>
            </div>
          ))}
        </div>
      </div>
    </>
  );
}
export default function Weather({
  place,
  data,
}: {
  place: Place;
  data: Forecast | null;
}) {
  const router = useRouter();
  useEffect(() => {
    function check() {
      if (
        !document.hidden &&
        (!data || Date.now() >= data.hours[0].t + 3600000)
      )
        router.refresh();
    }
    const id = setInterval(check, 60000);
    document.addEventListener("visibilitychange", check);
    return () => {
      clearInterval(id);
      document.removeEventListener("visibilitychange", check);
    };
  }, [router, data]);
  return (
    <>
      <header className={s.top}>
        <Link href="/">Từ Đến</Link>
        <Link href="/tintuc" aria-label="Trở về Góc đọc">
          <ArrowLeft size={16} />
          <span>Góc đọc</span>
        </Link>
        <Locations place={place} />
      </header>
      <div className={s.nav}>
        {places.slice(0, 6).map((p) => (
          <Link
            key={p.slug}
            aria-current={p.slug === place.slug ? "page" : undefined}
            href={href(p)}
            prefetch={false}
          >
            {p.name}
          </Link>
        ))}
      </div>
      {data ? (
        <>
          <Panels key={data.hours[0].t} data={data} place={place} />
          <p className={s.updated}>
            Dự báo từ mô hình · Cập nhật {time(data.updated)} ngày{" "}
            {dateLabel(local(data.updated))} · Giờ Việt Nam
          </p>
        </>
      ) : (
        <div className={s.panel}>
          <h1>Thời tiết {place.name}</h1>
          <p>
            Chưa lấy được dữ liệu dự báo. Bạn có thể chọn nơi khác hoặc thử lại.
          </p>
          <button className={s.reset} onClick={() => router.refresh()}>
            Thử lại
          </button>
        </div>
      )}
      <details className={s.details}>
        <summary>
          Địa điểm trên toàn quốc <ChevronDown size={16} />
        </summary>
        <div>
          {places.map((p) => (
            <Link key={p.slug} prefetch={false} href={href(p)}>
              {p.name}
            </Link>
          ))}
        </div>
      </details>
    </>
  );
}
