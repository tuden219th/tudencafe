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
  const [email, setEmail] = useState("");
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
        data: { session },
        error,
      } = await supabase.auth.getSession();
      if (!live) return;
      if (error?.name === "AuthRetryableFetchError") {
        set("offline");
        return;
      }
      if (!session) {
        login();
        return;
      }
      current = session.user.id;
      setEmail(session.user.email ?? "");
      const response = await fetch("/api/admin/session", {
        headers: { Authorization: "Bearer " + session.access_token },
        cache: "no-store",
        redirect: "error",
        signal: AbortSignal.timeout(15000),
      });
      if (!live) return;
      if (response.status === 401) return login();
      set(
        response.status === 200
          ? "ok"
          : response.status === 403
            ? "denied"
            : "offline",
      );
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
              {state === "offline"
                ? "Chưa thể kiểm tra quyền. Vui lòng thử lại."
                : "Bạn đang đăng nhập bằng " +
                  (email || "tài khoản khác") +
                  ". Hãy chọn đúng tài khoản quản trị."}
            </p>
            <button onClick={() => location.reload()}>Thử lại</button>{" "}
            <a href="/admin/cms/login">Đổi tài khoản</a>
          </>
        )}
      </div>
    </main>
  );
}
