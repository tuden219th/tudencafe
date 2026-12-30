"use client";
import { useState, useEffect } from "react";
import { todayVN } from "@/lib/dates";
import {
  dayMs,
  firstDay,
  lastDay,
  isoDay,
  lunar,
  lunarMonths,
  yearName,
} from "@/lib/lunar";
import s from "./calendar.module.css";
const years = Array.from(new Set(lunarMonths.map((m) => m.year)));
const range = (n: number) => Array.from({ length: n }, (_, i) => i + 1);
const bound = (day: number) => Math.max(firstDay, Math.min(lastDay, day));
const vnDate = (d: number) => isoDay(d).split("-").reverse().join("/");
const toDay = (iso: string) => Date.parse(iso) / dayMs;
export default function Calendar({ initial }: { initial: string }) {
  const [today, setToday] = useState(toDay(initial));
  const [choice, choose] = useState<number | null>(null);
  const [reverse, flip] = useState(false);
  useEffect(() => {
    const tick = () => setToday(toDay(todayVN(Date.now())));
    tick();
    const timer = setInterval(tick, 15000);
    return () => clearInterval(timer);
  }, []);
  const day = bound(choice ?? today);
  const date = new Date(day * dayMs),
    year = date.getUTCFullYear(),
    month = date.getUTCMonth();
  const a = lunar(day);
  const begin = Date.UTC(year, month, 1) / dayMs;
  const size = new Date(Date.UTC(year, month + 1, 0)).getUTCDate();
  const offset = (new Date(begin * dayMs).getUTCDay() + 6) % 7;
  function shift(delta: number) {
    const last = new Date(Date.UTC(year, month + delta + 1, 0)).getUTCDate();
    choose(
      Date.UTC(year, month + delta, Math.min(last, date.getUTCDate())) / dayMs,
    );
  }
  function pickMonth(start: number) {
    const m = lunarMonths.find((m) => m.start === start)!;
    choose(bound(start + Math.min(a.day, m.length) - 1));
  }
  function pickYear(y: number) {
    const list = lunarMonths.filter((m) => m.year === y);
    pickMonth(
      (
        list.find((m) => m.month === a.month && m.leap === a.leap) ||
        list.find((m) => m.month === a.month) ||
        list[0]
      ).start,
    );
  }
  return (
    <div className={s.calendar}>
      <div className={s.summary} aria-live="polite">
        <div>
          <small>
            {day === today ? "Hôm nay · " : ""}
            {date.toLocaleDateString("vi-VN", {
              weekday: "long",
              timeZone: "UTC",
            })}
          </small>
          <strong>{vnDate(day)}</strong>
        </div>
        <div>
          <small>Âm lịch · {yearName(a.year)}</small>
          <strong>
            {a.day} tháng {a.month}
            {a.leap ? " nhuận" : ""}
          </strong>
        </div>
      </div>
      <div className={s.tabs}>
        <button aria-pressed={!reverse} onClick={() => flip(false)}>
          Dương → Âm
        </button>
        <button aria-pressed={reverse} onClick={() => flip(true)}>
          Âm → Dương
        </button>
      </div>
      <div className={s.inputs}>
        {reverse ? (
          <>
            <label>
              Năm âm
              <select
                value={a.year}
                onChange={(e) => pickYear(+e.target.value)}
              >
                {years.map((y) => (
                  <option key={y}>{y}</option>
                ))}
              </select>
            </label>
            <label>
              Tháng âm
              <select
                value={a.start}
                onChange={(e) => pickMonth(+e.target.value)}
              >
                {lunarMonths
                  .filter((m) => m.year === a.year)
                  .map((m) => (
                    <option key={m.start} value={m.start}>
                      {m.month}
                      {m.leap ? " nhuận" : ""}
                    </option>
                  ))}
              </select>
            </label>
            <label>
              Ngày âm
              <select
                value={a.day}
                onChange={(e) => choose(a.start + Number(e.target.value) - 1)}
              >
                {range(a.length)
                  .filter((n) => bound(a.start + n - 1) === a.start + n - 1)
                  .map((n) => (
                    <option key={n}>{n}</option>
                  ))}
              </select>
            </label>
          </>
        ) : (
          <>
            <label>
              Năm dương
              <select
                value={year}
                onChange={(e) => shift((+e.target.value - year) * 12)}
              >
                {years
                  .filter((y) => y >= 2000)
                  .map((y) => (
                    <option key={y}>{y}</option>
                  ))}
              </select>
            </label>
            <label>
              Tháng
              <select
                value={month + 1}
                onChange={(e) => shift(+e.target.value - month - 1)}
              >
                {range(12).map((n) => (
                  <option key={n}>{n}</option>
                ))}
              </select>
            </label>
            <label>
              Ngày
              <select
                value={date.getUTCDate()}
                onChange={(e) => choose(begin + Number(e.target.value) - 1)}
              >
                {range(size).map((n) => (
                  <option key={n}>{n}</option>
                ))}
              </select>
            </label>
          </>
        )}
      </div>
      <div className={s.head}>
        <button
          aria-label="Tháng trước"
          disabled={begin === firstDay}
          onClick={() => shift(-1)}
        >
          ‹
        </button>
        <b>
          Tháng {month + 1}/{year}
        </b>
        <button
          aria-label="Tháng sau"
          disabled={begin + size - 1 === lastDay}
          onClick={() => shift(1)}
        >
          ›
        </button>
        <button onClick={() => choose(null)}>Hôm nay</button>
      </div>
      <div className={s.grid}>
        {["T2", "T3", "T4", "T5", "T6", "T7", "CN"].map((d) => (
          <b key={d}>{d}</b>
        ))}
        {range(size).map((n) => {
          const d = begin + n - 1,
            l = lunar(d);
          return (
            <button
              data-sunday={(offset + n) % 7 === 0}
              style={n === 1 ? { gridColumnStart: offset + 1 } : undefined}
              key={n}
              aria-label={
                vnDate(d) +
                ", âm lịch " +
                l.day +
                " tháng " +
                l.month +
                (l.leap ? " nhuận" : "")
              }
              aria-pressed={d === day}
              aria-current={d === today ? "date" : undefined}
              onClick={() => choose(d)}
            >
              {n}
              <span>
                {l.day}
                {l.day === 1 || n === 1
                  ? "/" + l.month + (l.leap ? "N" : "")
                  : ""}
              </span>
              {(l.day === 1 || l.day === 15) && <i />}
            </button>
          );
        })}
      </div>
    </div>
  );
}
