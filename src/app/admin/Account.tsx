"use client";
import Link from "next/link";
import { useEffect, useState, type FormEvent } from "react";
import { Eye, EyeOff, KeyRound } from "lucide-react";
import { supabase } from "@/lib/supabase/client";
import s from "./cms.module.css";
const titles = {
  login: "Đăng nhập quản trị",
  forgot: "Quên mật khẩu",
  change: "Đổi mật khẩu",
  reset: "Đặt lại mật khẩu",
};
function Password({
  label,
  name,
  fresh = false,
}: {
  label: string;
  name: string;
  fresh?: boolean;
}) {
  const [visible, show] = useState(false);
  return (
    <label>
      {label}
      <span className={s.password}>
        <input
          required
          name={name}
          type={visible ? "text" : "password"}
          minLength={fresh ? 8 : 1}
          autoComplete={fresh ? "new-password" : "current-password"}
        />
        <button
          type="button"
          aria-label={(visible ? "Ẩn " : "Hiện ") + label.toLowerCase()}
          onClick={() => show(!visible)}
        >
          {visible ? <EyeOff size={19} /> : <Eye size={19} />}
        </button>
      </span>
    </label>
  );
}
export default function Account({ mode }: { mode: keyof typeof titles }) {
  const [step, set] = useState(mode);
  const [message, say] = useState("");
  const [busy, wait] = useState(false);
  const [email, mail] = useState("");
  const [ready, allow] = useState(mode !== "reset");
  const [done, finish] = useState(false);
  useEffect(() => {
    if (mode !== "reset") return;
    function check(id?: string) {
      if (id && id === sessionStorage.getItem("cms-recovery")) {
        allow(true);
        say("");
        return;
      }
      say("Liên kết không hợp lệ hoặc đã hết hạn. Hãy yêu cầu email mới.");
    }
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === "PASSWORD_RECOVERY") check(session?.user.id);
    });
    supabase.auth.getSession().then(({ data }) => check(data.session?.user.id));
    return () => subscription.unsubscribe();
  }, [mode]);
  function switchTo(next: keyof typeof titles) {
    say("");
    set(next);
    finish(false);
    allow(true);
  }
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (busy) return;
    const form = new FormData(e.currentTarget);
    const current = String(form.get("current") || "");
    const password = String(form.get("password") || "");
    wait(true);
    say("");
    try {
      if (step === "forgot") {
        const { error } = await supabase.auth.resetPasswordForEmail(
          email.trim(),
          { redirectTo: location.origin + "/admin/cms/reset" },
        );
        if (error) {
          say(
            error.status === 429
              ? "Bạn vừa yêu cầu email. Hãy đợi một lát rồi thử lại."
              : "Chưa gửi được email. Vui lòng thử lại sau.",
          );
          return;
        }
        say(
          "Nếu email thuộc tài khoản đã đăng ký, bạn sẽ nhận được liên kết đặt lại mật khẩu. Hãy kiểm tra cả thư rác.",
        );
        finish(true);
        return;
      }
      if (step === "login") {
        const { error } = await supabase.auth.signInWithPassword({
          email: email.trim(),
          password: current,
        });
        if (error) {
          say(
            error.status === 429
              ? "Hãy đợi một lát trước khi thử lại."
              : "Chưa đăng nhập được. Kiểm tra email, mật khẩu hoặc chọn Quên mật khẩu.",
          );
          return;
        }
        const next = new URLSearchParams(location.search).get("next") || "";
        location.replace(
          /^\/admin\/(?:cms(?:\/password)?|bientap|xuhuong|seo|posts\/new)(?:\?[^#]*)?$/.test(
            next,
          )
            ? next
            : "/admin/cms",
        );
        return;
      }
      if (password !== form.get("repeat")) {
        say("Hai mật khẩu mới chưa khớp.");
        return;
      }
      if (step === "change" && password === current) {
        say("Hãy chọn mật khẩu khác mật khẩu hiện tại.");
        return;
      }
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (
        !user?.email ||
        (step === "reset" && sessionStorage.getItem("cms-recovery") !== user.id)
      ) {
        say("Phiên đã hết hạn. Hãy đăng nhập hoặc gửi lại yêu cầu.");
        return;
      }
      if (step === "change") {
        const { error } = await supabase.auth.signInWithPassword({
          email: user.email,
          password: current,
        });
        if (error) {
          say("Không xác nhận được mật khẩu hiện tại.");
          return;
        }
      }
      const { error } = await supabase.auth.updateUser(
        step === "change"
          ? { password, current_password: current }
          : { password },
      );
      if (error) {
        say(
          "Chưa đổi được mật khẩu. Hãy thử mật khẩu mạnh hơn hoặc yêu cầu liên kết mới.",
        );
        return;
      }
      sessionStorage.removeItem("cms-recovery");
      say("Đã cập nhật mật khẩu.");
      finish(true);
    } catch {
      say("Không thể kết nối. Vui lòng thử lại.");
    } finally {
      wait(false);
    }
  }
  return (
    <main className={step === "change" ? s.wrap : s.auth}>
      <div className={s.card}>
        <Link className={s.logo} href="/">
          Từ Đến
        </Link>
        <h1>{titles[step]}</h1>
        {!done && ready && (
          <form onSubmit={submit} key={step}>
            {step === "forgot" && (
              <p>Nhập email quản trị để nhận liên kết đặt lại mật khẩu.</p>
            )}
            {(step === "login" || step === "forgot") && (
              <label>
                Email quản trị
                <input
                  required
                  autoComplete="username"
                  type="email"
                  value={email}
                  onChange={(e) => mail(e.target.value)}
                  placeholder="ban@vidu.vn"
                />
              </label>
            )}
            {(step === "login" || step === "change") && (
              <Password
                name="current"
                label={step === "login" ? "Mật khẩu" : "Mật khẩu hiện tại"}
              />
            )}
            {(step === "reset" || step === "change") && (
              <>
                <Password
                  fresh
                  name="password"
                  label="Mật khẩu mới (tối thiểu 8 ký tự)"
                />
                <Password fresh name="repeat" label="Nhập lại mật khẩu mới" />
              </>
            )}
            <button disabled={busy} className={s.primary}>
              <KeyRound size={17} />
              {busy
                ? "Đang xử lý…"
                : step === "login"
                  ? "Đăng nhập"
                  : step === "forgot"
                    ? "Gửi liên kết"
                    : "Lưu mật khẩu mới"}
            </button>
          </form>
        )}
        {message && (
          <p role="status" className={s.note}>
            {message}
          </p>
        )}
        <div className={s.flex}>
          {done && step !== "forgot" ? (
            <Link href="/admin/cms">Vào trang quản trị →</Link>
          ) : step === "forgot" ? (
            <button disabled={busy} onClick={() => switchTo("login")}>
              Quay lại đăng nhập
            </button>
          ) : (
            <button disabled={busy} onClick={() => switchTo("forgot")}>
              {step === "reset" ? "Gửi lại liên kết" : "Quên mật khẩu?"}
            </button>
          )}
          <Link href="/">Về trang chủ</Link>
        </div>
      </div>
    </main>
  );
}
