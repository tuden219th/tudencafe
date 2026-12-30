"use client";
import { useState } from "react";
import { RotateCcw, Wallet, LockKeyhole } from "lucide-react";
import { interest, maturity, parseMoney } from "@/lib/savings";
import s from "./saving.module.css";
const num = new Intl.NumberFormat("vi-VN");
const money = (v: number) => num.format(v) + " ₫";
const options = [1, 3, 6, 12, 18, 24];
export default function Calculator({ initial }: { initial: string }) {
  const [amount, setAmount] = useState("100.000.000");
  const [rate, setRate] = useState("5");
  const [date, setDate] = useState(initial);
  const [months, setMonths] = useState("12");
  const [compare, toggle] = useState(false);
  const [other, setOther] = useState("");
  const principal = parseMoney(amount);
  const period = maturity(date, Number(months));
  const gain = interest(principal ?? 1, rate, period?.days ?? 1);
  const second = interest(principal ?? 1, other, period?.days ?? 1);
  const show = principal !== null && period !== null && gain !== null;
  function reset() {
    setAmount("100.000.000");
    setRate("5");
    setDate(initial);
    setMonths("12");
    toggle(false);
    setOther("");
  }
  return (
    <div className={s.grid}>
      <div className={s.entry}>
        <a href="#ket-qua" className={s.quick}>
          <span>Lãi dự kiến</span>
          <b>{show ? money(gain) : "—"} ↓</b>
        </a>
        <div className={s.heading}>
          <h2>Khoản gửi</h2>
          <button onClick={reset}>
            <RotateCcw size={15} /> Đặt lại
          </button>
        </div>
        <label>
          Số tiền gửi (đồng)
          <input
            type="text"
            inputMode="numeric"
            autoComplete="off"
            value={amount}
            aria-invalid={!principal}
            onFocus={(e) => {
              if (principal) {
                e.target.value = String(principal);
                setAmount(String(principal));
              }
              e.target.select();
            }}
            onBlur={() => {
              if (principal) setAmount(num.format(principal));
            }}
            onChange={(e) => setAmount(e.target.value)}
          />
        </label>
        {!principal && (
          <p role="alert">Nhập số đồng nguyên dương, tối đa 14 chữ số.</p>
        )}
        <div className={s.chips}>
          {[10, 50, 100, 1000].map((n) => (
            <button
              key={n}
              aria-pressed={principal === n * 1000000}
              onClick={() => setAmount(num.format(n * 1000000))}
            >
              {n === 1000 ? "1 tỷ" : n + " triệu"}
            </button>
          ))}
        </div>
        <div className={s.row}>
          <label>
            Lãi suất (%/năm)
            <input
              inputMode="decimal"
              value={rate}
              onFocus={(e) => e.target.select()}
              onChange={(e) => setRate(e.target.value)}
              aria-invalid={gain === null}
            />
          </label>
          <label>
            Kỳ hạn (tháng)
            <input
              type="number"
              min="1"
              max="120"
              inputMode="numeric"
              value={months}
              onChange={(e) => setMonths(e.target.value)}
            />
          </label>
        </div>
        {gain === null && (
          <p role="alert">Nhập từ 0 đến 100, tối đa 4 chữ số thập phân.</p>
        )}
        <div className={s.chips}>
          {options.map((n) => (
            <button
              key={n}
              aria-pressed={Number(months) === n}
              onClick={() => setMonths(String(n))}
            >
              {n}
            </button>
          ))}
        </div>
        <label>
          Ngày gửi
          <input
            type="date"
            min="1900-01-01"
            max="9900-12-31"
            value={date}
            onChange={(e) => setDate(e.target.value)}
          />
        </label>
        {!period && (
          <p role="alert">
            Chọn ngày gửi hợp lệ và kỳ hạn từ 1 đến 120 tháng tròn.
          </p>
        )}
        <label className={s.check}>
          <input
            type="checkbox"
            checked={compare}
            onChange={(e) => toggle(e.target.checked)}
          />
          So sánh thêm một lãi suất
        </label>
        {compare && (
          <>
            <label>
              Lãi suất thứ hai (%/năm)
              <input
                inputMode="decimal"
                placeholder="Ví dụ 5,5"
                value={other}
                onChange={(e) => setOther(e.target.value)}
                aria-invalid={second === null}
              />
            </label>
            {second === null && (
              <p role="alert">
                Nhập mức thứ hai từ 0 đến 100, tối đa 4 chữ số thập phân.
              </p>
            )}
          </>
        )}
      </div>
      <div>
        <div id="ket-qua" className={s.receipt} aria-live="polite">
          <div className={s.title}>
            <Wallet size={20} /> Tiền lãi dự kiến
          </div>
          <strong>{show ? money(gain) : "—"}</strong>
          {show ? (
            <>
              <dl>
                <div>
                  <dt>Tiền gốc</dt>
                  <dd>{money(principal)}</dd>
                </div>
                <div>
                  <dt>Thời gian gửi</dt>
                  <dd>{period.days} ngày</dd>
                </div>
                <div>
                  <dt>Đáo hạn dự kiến</dt>
                  <dd>{period.date.split("-").reverse().join("/")}</dd>
                </div>
                <div>
                  <dt>Gốc và lãi cuối kỳ</dt>
                  <dd>{money(principal + gain)}</dd>
                </div>
              </dl>
              {compare && second !== null && (
                <div className={s.diff}>
                  Mức thứ hai sinh lãi <b>{money(second)}</b>
                  <br />
                  {second === gain
                    ? "Hai mức cho cùng tiền lãi sau làm tròn."
                    : (second > gain ? "Cao hơn " : "Thấp hơn ") +
                      money(Math.abs(second - gain)) +
                      " so với mức đầu."}
                </div>
              )}
            </>
          ) : (
            <p>Kiểm tra lại thông tin khoản gửi.</p>
          )}
        </div>
        <p className={s.note}>
          Mức 5% ban đầu chỉ là ví dụ. Công cụ tính lãi cuối kỳ theo số ngày
          thực tế, với một năm quy ước 365 ngày.
        </p>
        <div className={s.private}>
          <LockKeyhole size={16} /> Số tiền và lãi suất chỉ được tính trên thiết
          bị.
        </div>
      </div>
    </div>
  );
}
