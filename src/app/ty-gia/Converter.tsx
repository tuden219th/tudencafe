"use client";
import { useState } from "react";
import { ArrowRightLeft, Check, Copy } from "lucide-react";
import {
  codes,
  currencies,
  day,
  parseAmount,
  rate,
  type Snapshot,
  type Code,
} from "@/lib/exchange";
import s from "./exchange.module.css";
const format = (v: number, digits = 2) =>
  new Intl.NumberFormat("vi-VN", { maximumFractionDigits: digits }).format(v);
const precise = (v: number) => (v < 0.01 ? format(v, 9) : format(v, 5));
const date = (d: string) => d.slice(8) + "/" + d.slice(5, 7);
function Chart({ rows, from, to }: { rows: Snapshot[]; from: Code; to: Code }) {
  const [days, range] = useState(30);
  const [hover, point] = useState<number | null>(null);
  const end = Date.parse(rows[rows.length - 1].date);
  const data = rows.filter((r) => end - Date.parse(r.date) < days * day);
  const values = data.map((r) => rate(r, from, to));
  const last = values.length - 1;
  const i = hover === null ? last : Math.min(hover, last);
  const min = Math.min(...values),
    max = Math.max(...values);
  const start = Date.parse(data[0].date);
  const x = (j: number) =>
    ((Date.parse(data[j].date) - start) / Math.max(1, end - start)) * 500;
  const y = (j: number) =>
    max === min ? 80 : 144 - (128 * (values[j] - min)) / (max - min);
  const line = values
    .map((_, j) => (j ? "L" : "M") + x(j) + " " + y(j))
    .join(" ");
  const pct = 100 * (values[last] / values[0] - 1);
  return (
    <div className={s.box}>
      <div className={s.head}>
        <h2>
          {from} / {to}
        </h2>
        <div className={s.period}>
          {[7, 30, 90].map((n) => (
            <button
              key={n}
              aria-pressed={days === n}
              onClick={() => {
                range(n);
                point(null);
              }}
            >
              {n}N
            </button>
          ))}
        </div>
      </div>
      <div className={s.head}>
        <span>
          {date(data[i].date)} · {precise(values[i])} {to}
        </span>
        <b className={pct < 0 ? s.down : s.up}>
          {pct > 0 ? "+" : ""}
          {format(pct)}%
        </b>
      </div>
      {last > 0 ? (
        <>
          <div
            className={s.graph}
            onPointerMove={(e) => {
              const box = e.currentTarget.getBoundingClientRect();
              const at = ((e.clientX - box.left) * 500) / box.width;
              point(
                values.reduce(
                  (a, _, j) =>
                    Math.abs(x(j) - at) < Math.abs(x(a) - at) ? j : a,
                  0,
                ),
              );
            }}
            onPointerLeave={() => point(null)}
          >
            <svg
              viewBox="0 0 500 160"
              preserveAspectRatio="none"
              aria-hidden="true"
            >
              <defs>
                <linearGradient id="shade" x2="0" y2="1">
                  <stop stopColor="#55ad95" stopOpacity=".32" />
                  <stop offset="1" stopColor="#55ad95" stopOpacity="0" />
                </linearGradient>
              </defs>
              {[16, 80, 144].map((n) => (
                <path
                  key={n}
                  d={"M0 " + n + "H500"}
                  stroke="#cfded9"
                  strokeDasharray="4 6"
                />
              ))}
              <path d={line + " L500 160 H0Z"} fill="url(#shade)" />
              <path
                d={line}
                fill="none"
                stroke="#247b67"
                strokeWidth="2.5"
                strokeLinejoin="round"
                vectorEffect="non-scaling-stroke"
              />
              <path
                d={"M" + x(i) + " 0V160"}
                stroke="#54796c"
                strokeDasharray="3 4"
              />
            </svg>
            <i style={{ left: x(i) / 5 + "%", top: y(i) / 1.6 + "%" }} />
            <input
              type="range"
              aria-label="Xem tỷ giá từng ngày"
              min={0}
              max={last}
              value={i}
              aria-valuetext={data[i].date + " " + precise(values[i])}
              onChange={(e) => point(+e.target.value)}
              onBlur={() => point(null)}
            />
          </div>
          <div className={s.head}>
            <span>{date(data[0].date)}</span>
            <span>{days} ngày</span>
            <span>{date(data[last].date)}</span>
          </div>
          <div className={s.bounds}>
            <span>
              Thấp nhất<b>{precise(min)}</b>
            </span>
            <span>
              Cao nhất<b>{precise(max)}</b>
            </span>
          </div>
        </>
      ) : (
        <p>Chưa đủ dữ liệu để so sánh.</p>
      )}
    </div>
  );
}
export default function Converter({ rows }: { rows: Snapshot[] }) {
  const [amount, setAmount] = useState("100");
  const [from, a] = useState<Code>("USD"),
    [to, b] = useState<Code>("VND");
  const [copy, setCopy] = useState("");
  const latest = rows[rows.length - 1];
  const unit = rate(latest, from, to);
  const n = parseAmount(amount);
  const value = n === null ? null : n * unit;
  const output =
    value === null
      ? "—"
      : value < 0.01
        ? precise(value)
        : format(value, to === "VND" && value >= 1 ? 0 : 2);
  const swap = () => {
    a(to);
    b(from);
    setCopy("");
  };
  function select(code: Code, first: boolean) {
    return (
      <label>
        {first ? "Từ" : "Sang"}
        <select
          value={code}
          onChange={(e) => {
            const newCode = e.target.value as Code;
            if (newCode === (first ? to : from)) swap();
            else (first ? a : b)(newCode);
            setCopy("");
          }}
        >
          {codes.map((c) => (
            <option key={c} value={c}>
              {code === c ? c : c+" · "+currencies[c]}
            </option>
          ))}
        </select>
        <small>{currencies[code]}</small>
      </label>
    );
  }
  return (
    <>
      <div className={s.grid}>
        <div className={s.box}>
          <label>
            Số tiền cần đổi
            <input
              type="text"
              autoComplete="off"
              inputMode="decimal"
              value={amount}
              aria-invalid={n === null}
              onFocus={(e) => e.target.select()}
              onChange={(e) => {
                setAmount(e.target.value);
                setCopy("");
              }}
              onBlur={() => {
                if (n) setAmount(format(n, 4));
              }}
            />
          </label>
          {n === null && (
            <p role="alert">
              Nhập số dương dưới 1.000 tỷ, tối đa 4 số lẻ. Ví dụ 1.250,50.
            </p>
          )}
          <div className={s.pair}>
            {select(from, true)}
            <button aria-label="Đảo chiều quy đổi" onClick={swap}>
              <ArrowRightLeft size={19} />
            </button>
            {select(to, false)}
          </div>
          <div className={s.total}>
            <div className={s.head}>
              <span>Giá trị tham khảo</span>
              <button
                aria-label="Sao chép kết quả"
                disabled={!n}
                onClick={async () => {
                  try {
                    await navigator.clipboard.writeText(output + " " + to);
                    setCopy("Đã sao chép");
                  } catch {
                    setCopy("Hãy chọn số để sao chép");
                  }
                }}
              >
                {copy === "Đã sao chép" ? (
                  <Check size={16} />
                ) : (
                  <Copy size={16} />
                )}
              </button>
            </div>
            <strong aria-live="polite">
              {output} {to}
            </strong>
            <div>
              1 {from} ≈ {precise(unit)} {to}
            </div>
            {copy && <small role="status">{copy}</small>}
          </div>
          <p>Chưa gồm phí và chênh lệch mua bán của ngân hàng.</p>
        </div>
        <Chart key={from + to} rows={rows} from={from} to={to} />
      </div>
      <div className={s.box}>
        <h2>Tỷ giá so với đồng Việt Nam</h2>
        <p>Chọn một dòng để đổi nhanh 1 đơn vị ngoại tệ.</p>
        {codes
          .filter((c) => c !== "VND")
          .map((c) => (
            <button
              key={c}
              className={s.line}
              onClick={() => {
                a(c);
                b("VND");
                setAmount("1");
                setCopy("");
                window.scrollTo({ top: 0, behavior: "instant" });
              }}
            >
              <b>{c}</b>
              <span>{currencies[c]}</span>
              <b>{format(rate(latest, c, "VND"))} ₫</b>
            </button>
          ))}
      </div>
    </>
  );
}
