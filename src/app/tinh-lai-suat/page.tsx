import Link from "next/link";
import Calculator from "./Calculator";
import { todayVN } from "@/lib/dates";
import s from "./saving.module.css";
export const dynamic = "force-dynamic";
const title = "Tính lãi suất tiết kiệm ngân hàng theo ngày thực tế";
const description =
  "Tính tiền lãi cuối kỳ, ngày đáo hạn và tổng tiền nhận. So sánh hai mức lãi suất cho cùng số tiền và kỳ hạn gửi.";
export const metadata = {
  title,
  description,
  alternates: { canonical: "/tinh-lai-suat" },
  openGraph: {
    images: ["/chia-se/tinh-lai-suat"],
    title,
    description,
    url: "/tinh-lai-suat",
  },
};
export default function Page() {
  return (
    <main className={s.page}>
      <div className={s.wrap}>
        <nav>
          <Link href="/">Từ Đến</Link>
          <Link href="/tintuc">← Góc đọc & tiện ích</Link>
        </nav>
        <h1>Tính lãi tiết kiệm</h1>
        <p>
          Nhập số tiền và lãi suất ngân hàng báo cho bạn. Kết quả cập nhật ngay
          khi bạn thay đổi.
        </p>
        <Calculator initial={todayVN(new Date().getTime())} />
        <details>
          <summary>Cách tính và giả định</summary>
          <p>
            Tiền lãi = tiền gửi × (lãi suất năm ÷ 100) × số ngày thực gửi ÷ 365.
            Ví dụ, 100 triệu đồng ở mức 5%/năm trong 365 ngày sinh lãi 5 triệu
            đồng.
          </p>
          <p>
            Công cụ giả định gửi một lần, số dư và lãi suất cố định, nhận lãi
            cuối kỳ. Ngày đáo hạn dự kiến trùng ngày gửi trong tháng kết thúc,
            hoặc ngày cuối tháng nếu tháng đó ngắn hơn. Số ngày là chênh lệch
            giữa hai mốc, không cộng thêm một ngày. Lãi được làm tròn đến đồng
            khi kết thúc kỳ gửi.
          </p>
          <p>
            Chưa tính việc dời ngày nghỉ, rút trước hạn, tái tục hoặc nhập lãi
            vào gốc. Hãy đối chiếu ngày đáo hạn, cách tính và quy tắc làm tròn
            trên thỏa thuận tiền gửi.
          </p>
          <a
            href="https://congbao.cdnchinhphu.vn/CongBaoCP/VanBan/2017/9/24903/19542-1-2017793-79414-2017-tt-nhnn.pdf#page=3"
            target="_blank"
            rel="noreferrer"
          >
            Tham khảo Điều 4 và 5, Thông tư 14/2017/TT-NHNN ↗
          </a>
        </details>
        <footer>
          <Link href="/tinh-ngay">Tính số ngày →</Link>
          <Link href="/lich-am">Đổi ngày âm dương →</Link>
        </footer>
      </div>
    </main>
  );
}
