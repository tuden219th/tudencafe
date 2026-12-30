import { articles } from "@/lib/blog/news";
import Directory from "./Directory";
export const metadata = {
  title: "Góc đọc và tiện ích theo ngày",
  description:
    "Đếm ngược năm mới và Tết, tính số ngày giữa hai mốc, tra cứu nguồn chính thức và đọc bài viết của Từ Đến.",
  alternates: { canonical: "/tintuc" },
  openGraph: {
    title: "Góc đọc và tiện ích | Từ Đến Coffee",
    url: "/tintuc",
    description: "Góc đọc và danh mục nguồn tra cứu của Từ Đến.",
  },
};
export default function News() {
  return <Directory posts={articles()} />;
}
