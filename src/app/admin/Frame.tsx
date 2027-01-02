"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ChartNoAxesCombined,
  LayoutDashboard,
  PenLine,
  Newspaper,
  TrendingUp,
  KeyRound,
  LogOut,
} from "lucide-react";
import CmsAdminGuard from "@/components/auth/CmsAdminGuard";
import { supabase } from "@/lib/supabase/client";
import s from "./cms.module.css";
const links = [
  ["/admin/cms", "Tổng quan", LayoutDashboard],
  ["/admin/posts/new", "Viết bài", PenLine],
  ["/admin/bientap", "Duyệt bài", Newspaper],
  ["/admin/xuhuong", "Xu hướng", TrendingUp],
  ["/admin/seo", "SEO", ChartNoAxesCombined],
  ["/admin/cms/password", "Đổi mật khẩu", KeyRound],
] as const;
export default function Frame({ children }: { children: React.ReactNode }) {
  const path = usePathname();
  if (!links.some(([href]) => path === href)) return children;
  return (
    <CmsAdminGuard>
      <div className={s.root}>
        <div className={s.navbar}>
          <header className={s.flex}>
            <Link href="/" className={s.logo}>
              Từ Đến
            </Link>
            <strong>Quản trị</strong>
            <Link href="/congnghe">Xem trang ↗</Link>
            <button
              onClick={async () => {
                const { error } = await supabase.auth.signOut({
                  scope: "local",
                });
                if (error) alert("Chưa đăng xuất được. Vui lòng thử lại.");
              }}
            >
              <LogOut size={16} />
              Đăng xuất
            </button>
          </header>
          <nav>
            {links.map(([href, label, Icon]) => (
              <Link
                key={href}
                href={href}
                aria-current={path === href ? "page" : undefined}
              >
                <Icon size={17} />
                {label}
              </Link>
            ))}
          </nav>
        </div>
        {children}
      </div>
    </CmsAdminGuard>
  );
}
