import { articles } from "@/lib/blog/news";
import Directory from "./Directory";
const description =
  "Xem thời tiết Hà Nội và toàn quốc, tra lịch âm hôm nay, đổi ngoại tệ, tính lãi tiết kiệm và đọc những câu chuyện từ Từ Đến Coffee.";
export const metadata = {
  title: "Góc đọc và tiện ích theo ngày",
  description,
  alternates: { canonical: "/tintuc" },
  openGraph: {
    images: ["/chia-se/tintuc"],
    title: "Góc đọc và tiện ích | Từ Đến Coffee",
    url: "/tintuc",
    description,
  },
};
export default function News() {
  return <Directory posts={articles()} />;
}
