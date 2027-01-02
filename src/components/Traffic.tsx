"use client";
import { useEffect } from "react";
import { usePathname } from "next/navigation";
function send(key: string) {
  void fetch("/api/activity", {
    method: "POST",
    headers: { "X-Tuden-Event": "1", "X-Tuden-Path": key },
    credentials: "omit",
    referrerPolicy: "origin",
    keepalive: true,
  }).catch(() => {});
}
export default function Traffic() {
  const path = usePathname();
  useEffect(() => {
    if (
      !path ||
      /^\/(admin|kitchen|table|api)(\/|$)/.test(path) ||
      navigator.doNotTrack === "1" ||
      navigator.webdriver ||
      !/^\/[a-zA-Z0-9_/-]*$/.test(path)
    )
      return;
    let sent = false;
    function view() {
      if (!sent && document.visibilityState === "visible") {
        sent = true;
        send(path);
      }
    }
    function click(e: MouseEvent) {
      if (!e.isTrusted || !(e.target instanceof Element)) return;
      const link = e.target.closest("a")?.getAttribute("href") || "";
      if (link.startsWith("tel:")) send("call");
      if (
        link.startsWith("https://maps.app.goo.gl/") ||
        link.startsWith("https://www.google.com/maps/dir/")
      )
        send("map");
    }
    const id = setTimeout(view, 350);
    document.addEventListener("visibilitychange", view);
    document.addEventListener("click", click, true);
    return () => {
      clearTimeout(id);
      document.removeEventListener("visibilitychange", view);
      document.removeEventListener("click", click, true);
    };
  }, [path]);
  return null;
}
