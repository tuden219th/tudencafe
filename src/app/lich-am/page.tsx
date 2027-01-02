import Link from "next/link";
import Calendar from "./Calendar";
import s from "../tools.module.css";
import { todayVN } from "@/lib/dates";
const title = "Lịch âm hôm nay và đổi ngày âm dương Việt Nam";
const description =
  "Tra lịch tháng, xem ngày âm hôm nay, ngày rằm, mùng một và đổi ngày âm sang dương theo giờ Việt Nam từ 2000 đến 2050.";
export const metadata = {
  title,
  description,
  alternates: { canonical: "/lich-am" },
  openGraph: {
    images: ["/chia-se/lich-am"],
    title,
    description,
    url: "/lich-am",
  },
};
export const dynamic = "force-dynamic";
export default function Page() {
  return (
    <main className={s.shell}>
      <div className={s.bar}>
        <Link href="/tintuc">← Góc đọc Từ Đến</Link>
        <Link href="/">Trang chủ</Link>
      </div>
      <h1>Lịch âm dương Việt Nam</h1>
      <Calendar initial={todayVN(new Date().getTime())} />
      <div className={s.links}>
        <Link href="/tinh-ngay">Tính số ngày giữa hai mốc →</Link>
        <Link href="/tintuc">Tiện ích khác →</Link>
      </div>
      <h2>Cách xem lịch</h2>
      <p>
        Số lớn là ngày dương, số nhỏ là ngày âm. Chọn một ô để xem chi tiết.
        Mùng một và ngày rằm được đánh dấu bằng chấm tròn. Khi đổi từ âm sang
        dương, chọn đúng tháng thường hoặc tháng nhuận.
      </p>
      <p>
        Lịch tham khảo tính theo múi giờ Việt Nam (UTC+7), từ 01/01/2000 đến
        31/12/2050. Các mốc đầu tháng được tính từ thời điểm trăng mới bằng{" "}
        <a href="https://github.com/cosinekitty/astronomy">Astronomy Engine</a>.
      </p>
    </main>
  );
}
