import { Suspense } from "react";
import Feed from "./Feed";
import { Versions } from "./Versions";
import { Schema } from "./Schema";
import { catalog } from "./catalog";
const title = "Công nghệ | AI, điện thoại và ứng dụng";
const description =
  "Đọc nhanh những thay đổi trên iPhone, Android, Windows và các công cụ AI. Gợi ý tự thử, nguồn từ hãng và bảng phiên bản phần mềm.";
export const metadata = {
  title,
  description,
  alternates: { canonical: "/congnghe" },
  openGraph: {
    title,
    description,
    url: "/congnghe",
    type: "website",
    images: ["/chia-se/congnghe"],
  },
};
export default async function Technology() {
  const posts = await catalog();
  return (
    <>
      <Schema
        title={title}
        description={description}
        href="/congnghe"
        items={posts}
      />
      <Feed posts={posts}>
        <Suspense fallback={<p>Đang lấy phiên bản phần mềm…</p>}>
          <Versions />
        </Suspense>
      </Feed>
    </>
  );
}
