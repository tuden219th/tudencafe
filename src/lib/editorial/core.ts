import { z } from "zod";
export const sources = [
  [
    "microsoft/PowerToys",
    "PowerToys",
    "Máy tính",
    "xếp cửa sổ khi làm việc với nhiều tài liệu",
  ],
  [
    "obsproject/obs-studio",
    "OBS Studio",
    "Ứng dụng",
    "ghi màn hình cho một bài hướng dẫn ngắn",
  ],
  [
    "localsend/localsend",
    "LocalSend",
    "Ứng dụng",
    "gửi ảnh giữa điện thoại và máy tính trong cùng mạng",
  ],
  [
    "microsoft/terminal",
    "Windows Terminal",
    "Máy tính",
    "quản lý nhiều cửa sổ dòng lệnh",
  ],
  [
    "HandBrake/HandBrake",
    "HandBrake",
    "Ứng dụng",
    "giảm kích thước video trước khi gửi",
  ],
  ["ShareX/ShareX", "ShareX", "Máy tính", "chụp và chú thích màn hình"],
  [
    "signalapp/Signal-Desktop",
    "Signal Desktop",
    "Ứng dụng",
    "nhắn tin từ máy tính",
  ],
  ["brave/brave-browser", "Brave", "Ứng dụng", "đọc nhiều trang web cùng lúc"],
  ["immich-app/immich", "Immich", "Ứng dụng", "tổ chức thư viện ảnh gia đình"],
  ["laurent22/joplin", "Joplin", "Ứng dụng", "sắp xếp ghi chú học tập"],
  [
    "syncthing/syncthing",
    "Syncthing",
    "Máy tính",
    "đồng bộ tài liệu giữa hai máy",
  ],
  ["zed-industries/zed", "Zed", "Máy tính", "soạn mã nguồn trên máy tính"],
  ["ollama/ollama", "Ollama", "AI", "chạy mô hình AI trên máy cá nhân"],
  [
    "rustdesk/rustdesk",
    "RustDesk",
    "Máy tính",
    "hỗ trợ người thân dùng máy tính từ xa",
  ],
] as const;
export const day = (now: number) =>
  new Date(now + 7 * 3600000).toISOString().slice(0, 10);
export const inTrial = (now: number) =>
  day(now) >= "2027-01-01" && day(now) < "2027-01-31";
const releaseSchema = z.object({
  id: z.number().int().positive(),
  tag_name: z.string().regex(/^[a-zA-Z0-9._+-]{1,60}$/),
  published_at: z.string().datetime(),
  draft: z.literal(false),
  prerelease: z.literal(false),
  body: z.string().nullish(),
});
export function release(
  source: (typeof sources)[number],
  raw: unknown,
  now: number,
) {
  const result = releaseSchema.safeParse(raw);
  if (!result.success) return null;
  const [repo, name, category, angle] = source;
  const { id, tag_name: version, published_at: date, body } = result.data;
  const age = now - Date.parse(date);
  if (age < 0 || age > 7 * 86400000) return null;
  const keywords = [
    ["audio", "âm thanh"],
    ["camera", "camera"],
    ["keyboard", "bàn phím"],
    ["screen capture", "chụp màn hình"],
    ["windows", "Windows"],
    ["android", "Android"],
    ["macos", "macOS"],
    ["linux", "Linux"],
    ["video", "video"],
    ["clipboard", "bộ nhớ tạm"],
    ["sync", "đồng bộ"],
  ];
  const mentions = keywords
    .filter(([word]) => body?.toLowerCase().includes(word))
    .map(([, vn]) => vn)
    .slice(0, 3);
  return {
    slug: "cap-nhat-" + repo.split("/")[1].toLowerCase() + "-" + id,
    name,
    version,
    category,
    angle,
    date,
    mentions,
    url:
      "https://github.com/" +
      repo +
      "/releases/tag/" +
      encodeURIComponent(version),
  };
}
export type Release = NonNullable<ReturnType<typeof release>>;
export const fields = z.object({
  title: z.string().trim().min(12).max(145),
  excerpt: z.string().trim().min(30).max(300),
  content: z.string().trim().min(150).max(7000),
});
export type Copy = z.infer<typeof fields>;
export type Draft = Release &
  Copy & {
    state: "pending" | "skipped" | "published";
    ai: boolean;
    revision: number;
    created: string;
  };
export type Desk = {
  paused: boolean;
  run?: {
    date: string;
    count: number;
    checked: number;
    ai: number;
    retried?: boolean;
  };
  items: Draft[];
};
export function pick(rows: (Release | null)[], items: Draft[]) {
  const seen = new Set(items.map((x) => x.slug));
  return rows
    .filter((r): r is Release => {
      if (!r || seen.has(r.slug)) return false;
      seen.add(r.slug);
      return true;
    })
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, 3);
}
export function baseline(r: Release): Copy {
  const when = day(Date.parse(r.date)).split("-").reverse().join("/");
  const hint = r.mentions.length
    ? "Ghi chú phát hành có nhắc đến " +
      r.mentions.join(", ") +
      ". Hãy tìm các mục này trong bản gốc và đối chiếu với thiết bị bạn đang dùng."
    : "Mở ghi chú của dự án để đối chiếu những thay đổi với nhu cầu của bạn.";
  return {
    title: r.name + " " + r.version + " có gì đáng xem trước khi cập nhật?",
    excerpt:
      "Nếu bạn dùng " +
      r.name +
      " để " +
      r.angle +
      ", hãy bắt đầu từ công việc mình làm thường xuyên nhất.",
    content:
      "Ngày " +
      when +
      ", dự án " +
      r.name +
      " phát hành phiên bản " +
      r.version +
      ". " +
      hint +
      "\n\nHãy thử " +
      r.angle +
      " trên một bản sao dữ liệu mẫu. Ghi lại số bước và kết quả trên phiên bản đang dùng. Nếu đã cập nhật, lặp lại đúng thao tác đó để xem điều gì thay đổi. Đây là gợi ý tự thử, chưa phải kết quả đánh giá hiệu năng.",
  };
}
export function article(d: Draft, copy: Copy) {
  const when = day(Date.parse(d.date)).split("-").reverse().join("/");
  return {
    ...copy,
    slug: d.slug,
    category: d.category,
    author: "Từ Đến Coffee",
    featured: false,
    status: "published",
    is_deleted: false,
    seo_title: copy.title,
    seo_description: copy.excerpt.slice(0, 160),
    content:
      copy.content +
      "\n\nNguồn phát hành · " +
      d.name +
      " " +
      d.version +
      " · " +
      when +
      "\n" +
      d.url,
  };
}
