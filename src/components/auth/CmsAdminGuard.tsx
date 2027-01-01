"use client";
import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase/client";
import s from "@/app/admin/cms.module.css";
export default function CmsAdminGuard({
  children,
}: {
  children: React.ReactNode;
}) {
  const [state, set] = useState("loading");
  useEffect(() => {
    let live = true;
    let current = "";
    function login() {
      location.replace(
        "/admin/cms/login?next=" +
          encodeURIComponent(location.pathname + location.search),
      );
    }
    async function check() {
      const {
        data: { user },
        error,
      } = await supabase.auth.getUser();
      if (!live) return;
      if (error?.name === "AuthRetryableFetchError") {
        set("offline");
        return;
      }
      if (!user) {
        login();
        return;
      }
      current = user.id;
      const { data, error: dbError } = await supabase
        .from("profiles")
        .select("role")
        .eq("id", user.id)
        .maybeSingle();
      if (live)
        set(dbError ? "offline" : data?.role === "admin" ? "ok" : "denied");
    }
    check().catch(() => {
      if (live) set("offline");
    });
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === "SIGNED_OUT") {
        set("loading");
        login();
      } else if (current && session && current !== session.user.id) {
        set("loading");
        location.reload();
      }
    });
    return () => {
      live = false;
      subscription.unsubscribe();
    };
  }, []);
  if (state === "ok") return children;
  return (
    <main className={s.auth}>
      <div className={s.card}>
        <h1>
          {state === "loading"
            ? "Đang mở trang quản trị…"
            : state === "offline"
              ? "Chưa kết nối được với CMS"
              : "Tài khoản chưa có quyền quản trị"}
        </h1>
        {state !== "loading" && (
          <>
            <p>
              Thử lại hoặc đăng nhập bằng tài khoản quản trị được cấp quyền.
            </p>
            <button onClick={() => location.reload()}>Thử lại</button>{" "}
            <a href="/admin/cms/login">Đổi tài khoản</a>
          </>
        )}
      </div>
    </main>
  );
}
