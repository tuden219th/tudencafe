import { articles } from "@/lib/blog/news";
import Directory from "./Directory";
export const metadata = {
  title: "Tin tức và góc đọc",
  description:
    "Bài viết của Từ Đến Coffee về cà phê, ứng dụng và học tập. Tra cứu các cổng thông tin chính thức.",
  alternates: { canonical: "/tintuc" },
  openGraph: {
    title: "Tin tức | Từ Đến Coffee",
    url: "/tintuc",
    description: "Góc đọc và danh mục nguồn tra cứu của Từ Đến.",
  },
};
export default function News() {
  return <Directory posts={articles()} />;
}
