import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import s from "./news.module.css";

export default function NewsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className={s.page}>
      <header className={s.top}>
        <Link href="/" className={s.brand}>
          Từ Đến
        </Link>
        <Link href="/tintuc" className={s.name}>
          Góc đọc
        </Link>
        <Link href="/" className={s.home}>
          <ArrowLeft size={16} /> Trang chủ
        </Link>
      </header>
      {children}
      <footer className={s.footer}>
        <b>Từ Đến Coffee</b>
        <span>219 Tô Hiệu, Hà Nội</span>
        <Link href="/admin/cms">Đăng nhập quản trị</Link>
        <a href="tel:0981815219">Góp ý, đính chính · 0981 815 219</a>
      </footer>
    </div>
  );
}
