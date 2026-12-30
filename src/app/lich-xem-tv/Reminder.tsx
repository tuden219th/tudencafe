"use client";
import { useState } from "react";
import { calendar, channels, type Channel } from "@/lib/tv";
import s from "../tools.module.css";
export default function Reminder() {
  const [status, setStatus] = useState("");
  return (
    <form
      onChange={() => setStatus("")}
      onSubmit={(e) => {
        e.preventDefault();
        const data = new FormData(e.currentTarget);
        const channel = data.get("channel") as Channel;
        const content = calendar(
          channel,
          String(data.get("time")),
          Number(data.get("minutes")),
          Date.now(),
        );
        if (!content)
          return setStatus(
            "Giờ nhắc đã qua. Hãy chọn mốc muộn hơn hoặc giảm số phút nhắc trước.",
          );
        const a = document.createElement("a");
        a.href = URL.createObjectURL(
          new Blob([content], { type: "text/calendar;charset=utf-8" }),
        );
        a.download = "Tu-Den-" + channel + ".ics";
        a.click();
        setTimeout(() => URL.revokeObjectURL(a.href), 30000);
        setStatus(
          "Mở tệp .ics vừa tải và chọn thêm vào Lịch. Kiểm tra quyền thông báo của ứng dụng Lịch.",
        );
      }}
    >
      <div className={s.fields}>
        <label>
          Kênh
          <select name="channel">
            {channels.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
        </label>
        <label style={{ flexGrow: 2 }}>
          Ngày giờ Việt Nam (UTC+7)
          <input name="time" type="datetime-local" required />
        </label>
        <label>
          Nhắc trước
          <select name="minutes">
            {[5, 10, 15, 30].map((n) => (
              <option key={n} value={n}>
                {n} phút
              </option>
            ))}
          </select>
        </label>
      </div>
      <button>Tải lịch nhắc (.ics)</button>
      <p role="status">{status}</p>
      <p>
        Tệp tạo một cuộc hẹn 15 phút kèm liên kết đến kênh. Bạn có thể đóng
        trang sau khi thêm lịch. Giờ hẹn được xử lý ngay trên thiết bị.
      </p>
    </form>
  );
}
