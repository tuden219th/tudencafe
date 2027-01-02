import Link from "next/link";
import { Calculator } from "@/components/TimeTools";
import s from "../tools.module.css";
const title = "Tính số ngày giữa hai ngày";
const description =
  "Chọn hai ngày để tính khoảng cách theo lịch, có thể tính cả ngày đầu và ngày cuối.";
export const metadata = {
  title,
  description,
  alternates: { canonical: "/tinh-ngay" },
  openGraph: {
    images: ["/chia-se/tinh-ngay"],
    title,
    description,
    url: "/tinh-ngay",
  },
};
export default function Page() {
  return (
    <main className={s.shell}>
      <div className={s.bar}>
        <Link href="/tintuc">← Góc đọc Từ Đến</Link>
        <Link href="/">Trang chủ</Link>
      </div>
      <h1>{title}</h1>
      <p>{description}</p>
      <Calculator />
      <h2>Khi nào cần tính cả hai ngày?</h2>
      <p>
        Từ ngày 1 đến ngày 3 cách nhau 2 ngày. Nếu bạn đặt lịch dùng phòng từ
        ngày 1 đến hết ngày 3, chọn tính cả hai đầu để nhận kết quả 3 ngày. Công
        cụ tính cả cuối tuần và ngày lễ.
      </p>
    </main>
  );
}
