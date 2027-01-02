import Link from "next/link";
import { channels, watch } from "@/lib/tv";
import Reminder from "./Reminder";
import s from "../tools.module.css";
const title = "Xem VTV3, VTV1, VTV2 trên VTVgo và tạo lịch nhắc";
const description =
  "Mở kênh trên VTVgo, tra lịch phát sóng tại VTV và tải lịch nhắc xem theo giờ Việt Nam.";
export const metadata = {
  title,
  description,
  alternates: { canonical: "/lich-xem-tv" },
  openGraph: {
    images: ["/chia-se/lich-xem-tv"],
    title,
    description,
    url: "/lich-xem-tv",
  },
};
export default function Page() {
  return (
    <main className={s.shell}>
      <div className={s.bar}>
        <Link href="/tintuc">← Góc đọc Từ Đến</Link>
        <Link href="/">Trang chủ</Link>
      </div>
      <h1>Xem trực tiếp trên VTVgo</h1>
      <p>Chọn kênh để mở trang phát của VTV trong thẻ mới.</p>
      <div className={s.channels}>
        {channels.map((c) => (
          <a key={c} href={watch(c)} target="_blank" rel="noopener noreferrer">
            {c} ↗
          </a>
        ))}
      </div>
      <h2>Hẹn giờ xem chương trình</h2>
      <p>
        <a
          href="https://vtv.vn/lich-phat-song.htm"
          target="_blank"
          rel="noopener noreferrer"
        >
          Tra lịch phát sóng của VTV ↗
        </a>{" "}
        rồi nhập giờ bắt đầu bên dưới. Nếu lịch phát thay đổi, bạn cần sửa giờ
        trong ứng dụng Lịch.
      </p>
      <Reminder />
    </main>
  );
}
