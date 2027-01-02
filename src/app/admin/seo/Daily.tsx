"use client";
import { useEffect, useState } from "react";
import type { Digest } from "@/lib/seoDaily";
import { cmsRequest } from "../request";
import a from "./report.module.css";
const fmt = (n: number) =>
  n.toLocaleString("vi-VN", { maximumFractionDigits: 1 });
const delta = (n: number) => (n > 0 ? "+" : "") + fmt(n);
export default function Daily({ preview }: { preview?: Digest }) {
  const [stored, set] = useState<Digest>();
  const [msg, say] = useState("Đang đọc bản gần nhất…");
  const [busy, wait] = useState(true);
  const [now] = useState(() => Date.now());
  useEffect(() => {
    let active = true;
    cmsRequest<Digest>("seo-daily")
      .then((d) => {
        if (active) {
          set(d);
          say("");
        }
      })
      .catch((e) => {
        if (active) say(e.message);
      })
      .finally(() => {
        if (active) wait(false);
      });
    return () => {
      active = false;
    };
  }, []);
  async function refresh() {
    wait(true);
    say("Đang lấy số liệu Google…");
    try {
      set(await cmsRequest<Digest>("seo-daily", {}));
      say("");
    } catch (e) {
      say(e instanceof Error ? e.message : "Chưa cập nhật được.");
    } finally {
      wait(false);
    }
  }
  const manual = preview && preview.at > (stored?.at ?? 0);
  const data = manual ? preview : stored;
  const t = data?.total,
    o = data?.old;
  return (
    <section className={a.box}>
      <small>LỊCH SEO · 07–08 GIỜ HÀ NỘI</small>
      <h2>Từ khóa và bài cần chú ý</h2>
      <button disabled={busy} onClick={refresh}>
        Chạy bằng tài khoản dịch vụ
      </button>
      <p role="status">{msg}</p>
      {manual && <p>Bản xem trực tiếp trong thẻ này. Chưa lưu vào báo cáo hằng ngày.</p>}
      {data && (
        <>
          <p>
            Cập nhật{" "}
            {new Date(data.at).toLocaleString("vi-VN", {
              timeZone: "Asia/Ho_Chi_Minh",
            })}{" "}
            · {data.current.startDate} → {data.current.endDate}
          </p>
          {now - data.at > 36 * 3600000 && (
            <strong>Báo cáo đã quá 36 giờ. Hãy cập nhật lại.</strong>
          )}
          {!t?.impressions ? (
            <p>
              Google chưa trả về lượt hiển thị cho kỳ này. Chưa đủ dữ liệu để đề
              xuất sửa bài.
            </p>
          ) : (
            <>
              <div className={a.metrics}>
                {[
                  ["Lượt nhấp", fmt(t.clicks)],
                  ["Hiển thị", fmt(t.impressions)],
                  ["CTR", fmt((100 * t.clicks) / t.impressions) + "%"],
                  ["Vị trí TB", fmt(t.position)],
                ].map(([label, value]) => (
                  <div key={label}>
                    {label}
                    <strong>{value}</strong>
                  </div>
                ))}
              </div>
              <p>
                {o?.impressions
                  ? "So với " +
                    data.previous.startDate +
                    " → " +
                    data.previous.endDate +
                    " · " +
                    delta(t.clicks - o.clicks) +
                    " lượt nhấp · " +
                    delta(t.impressions - o.impressions) +
                    " hiển thị"
                  : "Kỳ trước chưa đủ dữ liệu để so sánh."}
              </p>
              <h3>Từ khóa tăng hiển thị</h3>
              {data.rising.map((x) => (
                <p key={x.term}>
                  <b>{x.term}</b> · +{fmt(x.gain)} hiển thị · {delta(x.clicks)}{" "}
                  lượt nhấp
                </p>
              ))}
              {!data.rising.length && <p>Chưa có từ khóa đạt ngưỡng tăng.</p>}
              <h3>Gần top 10</h3>
              {data.opportunities.map((x) => (
                <article
                  className={a.tip}
                  key={JSON.stringify([x.url, x.term])}
                >
                  <a href={x.url} target="_blank" rel="noreferrer">
                    <b>{x.term} ↗</b> · {new URL(x.url).pathname}
                  </a>
                  <p>
                    Vị trí {fmt(x.position)} · {fmt(x.views)} hiển thị
                  </p>
                  {x.action}
                </article>
              ))}
              {!data.opportunities.length && <p>Chưa có trang phù hợp.</p>}
              <details>
                <summary>Cách chọn gợi ý</summary>
                <p>
                  Xét tối đa 5.000 dòng mỗi nhóm, tối thiểu 20 hiển thị. Từ khóa
                  cần xuất hiện cả hai kỳ và tăng ít nhất 20% cùng 10 hiển thị.
                  Trang có vị trí trung bình trên 10 đến 15 được ưu tiên theo số
                  hiển thị. Mỗi nhóm hiển thị tối đa 6 gợi ý.
                </p>
              </details>
            </>
          )}
        </>
      )}
    </section>
  );
}
