import Link from "next/link";
import { codes, day, historyRows } from "@/lib/exchange";
import { todayVN } from "@/lib/dates";
import Converter from "./Converter";
import s from "./exchange.module.css";
const title = "Đổi ngoại tệ và tra tỷ giá USD, EUR, JPY, KRW, CNY, GBP, VND";
const description =
  "Quy đổi 7 loại tiền, xem biểu đồ tỷ giá tham khảo trong 7, 30 hoặc 90 ngày và so sánh giá trị theo đồng Việt Nam.";
export const metadata = {
  title,
  description,
  alternates: { canonical: "/ty-gia" },
  openGraph: {
    images: ["/chia-se/ty-gia"],
    title,
    description,
    url: "/ty-gia",
  },
};
export const dynamic = "force-dynamic";
async function load() {
  const now = new Date().getTime();
  const url =
    "https://api.frankfurter.dev/v2/rates?base=USD&quotes=" +
    codes.slice(1).join(",") +
    "&from=" +
    todayVN(now - 100 * day);
  try {
    const r = await fetch(url, {
      next: { revalidate: 3600 },
      signal: AbortSignal.timeout(9000),
    });
    if (!r.ok) return [];
    return historyRows(await r.json())
      .filter((row) => row.date <= todayVN(now))
      .slice(-100);
  } catch {
    return [];
  }
}
export default async function Page() {
  const rows = await load();
  const latest = rows.at(-1);
  const age = latest
    ? (Date.parse(todayVN(new Date().getTime())) - Date.parse(latest.date)) /
      day
    : Infinity;
  return (
    <main className={s.page}>
      <div className={s.wrap}>
        <nav>
          <Link href="/">Từ Đến</Link>
          <Link href="/tintuc">← Góc đọc & tiện ích</Link>
        </nav>
        <h1>Quy đổi ngoại tệ</h1>
        <p>
          Tỷ giá tham khảo từ{" "}
          <a href="https://frankfurter.dev/">Frankfurter ↗</a>
          {latest &&
            age <= 7 &&
            " · Ngày " + latest.date.split("-").reverse().join("/")}
        </p>
        {age > 7 ? (
          <div className={s.box}>
            Chưa có dữ liệu đủ mới cho cả 7 đồng tiền.{" "}
            <Link href="/ty-gia">Thử lại</Link>
          </div>
        ) : (
          <>
            {age >= 2 && (
              <p role="status">Dữ liệu gần nhất cách hôm nay {age} ngày.</p>
            )}
            <Converter rows={rows} />
          </>
        )}
        <details>
          <summary>Cách tính và nguồn tỷ giá</summary>
          <p>
            Từ Đến lấy tỷ giá tổng hợp theo ngày từ Frankfurter. Trang dùng ngày
            gần nhất có đủ cả 7 đồng tiền, quy đổi qua USD và chỉ làm tròn khi
            hiển thị. Biểu đồ nối các mốc có dữ liệu, mức thay đổi tính từ mốc
            đầu đến mốc cuối trong khoảng đã chọn.
          </p>
          <p>
            Giá giao dịch thực tế còn phụ thuộc vào chiều mua bán, ngân hàng và
            phí. Số tiền bạn nhập chỉ được xử lý trên thiết bị.
          </p>
        </details>
        <footer>
          <Link href="/tinh-lai-suat">Tính lãi tiết kiệm →</Link>
          <Link href="/tinh-ngay">Tính số ngày →</Link>
        </footer>
      </div>
    </main>
  );
}
