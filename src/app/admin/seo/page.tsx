"use client";
import { schedule, entrances, phones } from "@/lib/cafe";
import { useState } from "react";
import Script from "next/script";
import { parseReport, priority, period, type Result } from "@/lib/searchReport";
import s from "../cms.module.css";
import a from "./report.module.css";
import { collect, type Digest } from "@/lib/seoDaily";
import Daily from "./Daily";
const client_id = process.env.NEXT_PUBLIC_GSC_CLIENT_ID;
type Google = {
  accounts: {
    oauth2: {
      initTokenClient: (opts: {
        client_id: string;
        scope: string;
        callback: (response: { access_token?: string }) => void;
        error_callback: () => void;
      }) => { requestAccessToken: () => void };
    };
  };
};
async function query(token: string) {
  const range = period(Date.now());
  for (const property of [
    "https://tudencafe.com/",
    "sc-domain:tudencafe.com",
  ]) {
    const res = await fetch(
      "https://www.googleapis.com/webmasters/v3/sites/" +
        encodeURIComponent(property) +
        "/searchAnalytics/query",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: "Bearer " + token,
        },
        body: JSON.stringify({
          ...range,
          dimensions: ["query"],
          rowLimit: 1000,
          dimensionFilterGroups: [
            {
              filters: [
                {
                  dimension: "page",
                  operator: "includingRegex",
                  expression: "^https://tudencafe[.]com/",
                },
              ],
            },
          ],
        }),
        signal: AbortSignal.timeout(15000),
      },
    );
    if (res.status === 403 || res.status === 404) continue;
    if (!res.ok) throw Error();
    const data = await res.json();
    return {
      label: property + " · " + range.startDate + " → " + range.endDate,
      rows: (data.rows || []).map((r: Result & { keys: string[] }) => ({
        term: r.keys[0],
        clicks: r.clicks,
        impressions: r.impressions,
        position: r.position,
      })) as Result[],
    };
  }
  throw Error();
}
export default function Page() {
  const [preview, showPreview] = useState<Digest>();
  const [ready, enable] = useState(false),
    [message, say] = useState(""),
    [rows, set] = useState<Result[]>([]),
    [only, filter] = useState(false),
    [busy, wait] = useState(false),
    [q, search] = useState("");
  function display(list: Result[], label: string) {
    set(list);
    search("");
    filter(false);
    say(label + " · " + list.length + " truy vấn");
  }
  function connect() {
    if (!client_id) return;
    wait(true);
    say("Đang kết nối Google…");
    set([]);
    const fail = () => {
      wait(false);
      say(
        "Chưa đọc được dữ liệu. Kiểm tra quyền Search Console hoặc mở tệp CSV.",
      );
    };
    try {
      (window as Window & { google?: Google })
        .google!.accounts.oauth2.initTokenClient({
          client_id,
          scope: "https://www.googleapis.com/auth/webmasters.readonly",
          error_callback: fail,
          callback: async (r) => {
            if (!r.access_token) return fail();
            try {
              const result = await query(r.access_token);
              display(result.rows, result.label);
              try {
                showPreview(await collect(r.access_token));
              } catch {
                say(
                  result.label +
                    " · Đã tải truy vấn, chưa so sánh được hai kỳ.",
                );
              }
              wait(false);
            } catch {
              fail();
            }
          },
        })
        .requestAccessToken();
    } catch {
      fail();
    }
  }
  const view = rows
    .filter(
      (r) =>
        (!only || priority(r)) &&
        r.term.toLowerCase().includes(q.trim().toLowerCase()),
    )
    .sort((x, y) => y.impressions - x.impressions);
  return (
    <main className={s.wrap}>
      <h1>Hiệu suất tìm kiếm</h1>
      <p>
        Đọc truy vấn của tudencafe.com từ Google Search Console. Dữ liệu chỉ
        hiển thị trong thẻ này.
      </p>
      <div className={a.links}>
        <a
          href="https://search.google.com/search-console/performance/search-analytics?resource_id=https%3A%2F%2Ftudencafe.com%2F"
          target="_blank"
          rel="noreferrer"
        >
          Hiệu suất ↗
        </a>
        <a
          href="https://search.google.com/search-console/sitemaps?resource_id=https%3A%2F%2Ftudencafe.com%2F"
          target="_blank"
          rel="noreferrer"
        >
          Gửi sitemap ↗
        </a>
        <a href="/sitemap.xml" target="_blank">
          Xem sitemap ↗
        </a>
        <a
          href="https://business.google.com/locations"
          target="_blank"
          rel="noreferrer"
        >
          Hồ sơ quán ↗
        </a>
      </div>
      <Daily preview={preview} />
      <details className={a.box}>
        <summary style={{ cursor: "pointer", fontWeight: 700 }}>
          Thông tin đối chiếu Google Maps và Search Console
        </summary>
        <p>
          <a
            href="https://maps.app.goo.gl/QMD2MBb9AGcSVPUx9"
            target="_blank"
            rel="noreferrer"
          >
            Xem ghim Từ Đến trên Google Maps ↗
          </a>
        </p>
        <p>
          {entrances} · Mở hằng ngày {schedule}
        </p>
        <p>{phones.join(" · ")}</p>
        <p>Đường dẫn thực đơn cho hồ sơ quán</p>
        <input
          readOnly
          aria-label="Địa chỉ menu"
          value="https://tudencafe.com/menu"
          onFocus={(e) => e.target.select()}
        />
        <p>Đường dẫn gửi cho Search Console</p>
        <input
          readOnly
          aria-label="Địa chỉ sitemap"
          value="https://tudencafe.com/sitemap.xml"
          onFocus={(e) => e.target.select()}
        />
      </details>
      {client_id ? (
        <>
          <Script
            src="https://accounts.google.com/gsi/client"
            onReady={() => enable(true)}
            onError={() => say("Trình duyệt không tải được Google.")}
          />
          <button disabled={!ready || busy} onClick={connect}>
            Đọc 28 ngày và phân tích bằng Google
          </button>
        </>
      ) : (
        <p>Chưa cấu hình Google OAuth. Có thể dùng ngay báo cáo CSV.</p>
      )}
      <section className={a.box}>
        <label>
          <b>Mở báo cáo truy vấn</b>
          <p>
            Trong mục Hiệu suất, chọn Xuất → CSV. Giải nén rồi chọn Truy vấn.csv
            hoặc Queries.csv. Tệp được xử lý ngay trên máy.
          </p>
          <input
            type="file"
            disabled={busy}
            accept=".csv,text/csv"
            onChange={async (e) => {
              const f = e.currentTarget.files?.[0];
              e.currentTarget.value = "";
              if (!f) return;
              set([]);
              try {
                if (f.size > 5000000) throw Error("Chọn tệp nhỏ hơn 5 MB.");
                display(parseReport(await f.text()), f.name);
              } catch (e) {
                say(e instanceof Error ? e.message : "Không đọc được báo cáo.");
              }
            }}
          />
        </label>
        <p role="status">{message}</p>
      </section>
      {rows.length > 0 && (
        <>
          <h2>{rows.filter(priority).length} truy vấn đáng xem lại</h2>
          <p>
            Gợi ý nội bộ cho các từ có ít nhất 20 lượt hiển thị và vị trí trung
            bình 4–15. Xem trang đang xếp hạng trước khi sửa tiêu đề hoặc bổ
            sung câu trả lời.
          </p>
          <div className={s.flex}>
            <input
              aria-label="Lọc từ khóa"
              placeholder="Tìm từ khóa…"
              value={q}
              onChange={(e) => search(e.target.value)}
            />
            <button aria-pressed={only} onClick={() => filter(!only)}>
              {only ? "Hiện tất cả" : "Chỉ xem gợi ý"}
            </button>
          </div>
          <div className={a.table}>
            <table>
              <thead>
                <tr>
                  <th>Truy vấn</th>
                  <th>Nhấp</th>
                  <th>Hiển thị</th>
                  <th>CTR</th>
                  <th>Vị trí TB</th>
                </tr>
              </thead>
              <tbody>
                {view.map((r, i) => (
                  <tr key={i}>
                    <td>{r.term}</td>
                    <td>{r.clicks}</td>
                    <td>{r.impressions}</td>
                    <td>{((100 * r.clicks) / r.impressions).toFixed(1)}%</td>
                    <td>{r.position.toFixed(1)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            {!view.length && <p>Không có truy vấn khớp bộ lọc.</p>}
          </div>
        </>
      )}
    </main>
  );
}
