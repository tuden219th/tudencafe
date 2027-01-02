"use client";
import { useState } from "react";
import { cmsRequest } from "../request";
import type { Release } from "@/lib/editorial/core";
export function Radar() {
  const [data, set] = useState<{
      checked: number;
      total: number;
      trendCount: number;
      selected: Release[];
    }>(),
    [busy, wait] = useState(false),
    [error, say] = useState("");
  return (
    <div style={{ margin: "16px 0" }}>
      <button
        disabled={busy}
        onClick={async () => {
          wait(true);
          say("");
          set(undefined);
          try {
            set(await cmsRequest("radar"));
          } catch {
            say("Chưa đọc được nguồn. Vui lòng thử lại.");
          } finally {
            wait(false);
          }
        }}
      >
        {busy ? "Đang đối chiếu…" : "Quét chủ đề mới"}
      </button>
      <small> Chỉ xem gợi ý · Không tạo nháp hoặc đăng bài</small>
      {error && <p role="alert">{error}</p>}
      {data && (
        <div>
          <p>
            Đã đọc {data.checked}/{data.total} nguồn ·{" "}
            {data.trendCount
              ? data.trendCount + " xu hướng Google Việt Nam để đối chiếu"
              : "Chưa có dữ liệu xu hướng gần đây"}
          </p>
          <small>
            Điểm ưu tiên nội bộ dựa trên độ mới, hướng dẫn thực hành, nguồn Việt
            Nam và từ khóa xu hướng.
          </small>
          {!data.selected.length && <p>Chưa có góc viết mới phù hợp.</p>}
          {data.selected.map((r) => (
            <article key={r.slug}>
              <strong>
                {r.priority}/100 · {r.name} · {r.angle}
              </strong>
              <p>{r.reasons?.join(" · ")}</p>
              <a href={r.url} target="_blank" rel="noreferrer">
                {r.publisher || r.name} ·{" "}
                {new Date(r.date).toLocaleDateString("vi-VN", {
                  timeZone: "Asia/Ho_Chi_Minh",
                })}{" "}
                ↗
              </a>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
