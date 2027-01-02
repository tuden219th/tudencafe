export const gallery = {
  windows: "Các cửa sổ ứng dụng trên máy tính",
  studio: "Micro, tai nghe và bàn thu âm",
  notes: "Sổ tay, bút chì và danh sách công việc",
  ai: "Kính lúp và tài liệu bên biểu tượng AI",
  monitor: "Màn hình cong trong góc làm việc",
};
export function picture(key: string) {
  return "/images/editorial/" + key + ".webp";
}
export const choices = Object.entries(gallery).map(([key, label]) => ({
  src: picture(key),
  label,
}));
export type Subject = {
  slug: string;
  title: string;
  category?: string | null;
  cover_image?: string | null;
};
export function automatic({ slug, title, category }: Subject) {
  const text = (slug + " " + title).toLowerCase();
  if (
    /obs-studio|obs studio|handbrake|video|thu âm|microphone|podcast|âm thanh/.test(
      text,
    )
  )
    return picture("studio");
  if (
    /odyssey|gaming monitor|màn hình (cong|chơi|máy)|tivi|\btv\b|chọn màn hình|gaming/.test(
      text,
    )
  )
    return picture("monitor");
  if (
    /joplin|ghi chú|học tập|sổ tay|classroom|education|học ngoại ngữ/.test(text)
  )
    return picture("notes");
  if (/powertoys|windows|rustdesk|sharex|terminal|syncthing/.test(text))
    return picture("windows");
  if (
    /\bai\b|gemini|ollama|copilot|trí tuệ nhân tạo|chatgpt/.test(text) ||
    category === "AI"
  )
    return picture("ai");
  return picture(
    category === "Gaming" || category === "Gia đình" ? "monitor" : "windows",
  );
}
export function coverFor(p: Subject) {
  const url = p.cover_image?.trim();
  if (
    url &&
    !/^\/images\/blog\/(ai-2026|cong-nghe-2026|tu-den-coffee-cover)\.jpg$/.test(
      url,
    ) &&
    (/^\/images\/[\w./-]+\.(?:png|webp|jpe?g|avif|gif)$/i.test(url) ||
      /^https:\/\/(images\.unsplash\.com|picsum\.photos)\/\S+/.test(url))
  ) {
    try {
      const parsed = new URL(url, "https://tudencafe.com");
      if (url.startsWith("/") && !parsed.pathname.startsWith("/images/"))
        return automatic(p);
      return url;
    } catch {}
  }
  return automatic(p);
}
