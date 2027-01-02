import { choices, automatic } from "./illustrations";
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
export type Release = Omit<
  NonNullable<ReturnType<typeof release>>,
  "name" | "category" | "angle"
> & {
  name: string;
  category: string;
  angle: string;
  publisher?: string;
  tip?: string;
  priority?: number;
  reasons?: string[];
};
export const feeds = [
  ["Apple", "https://www.apple.com/newsroom/rss-feed.rss"],
  ["Google", "https://blog.google/rss/"],
  ["Microsoft", "https://blogs.windows.com/feed/"],
  ["Samsung", "https://news.samsung.com/global/feed"],
  ["OpenAI", "https://openai.com/news/rss.xml"],
  ["Apple VN", "https://www.apple.com/vn/newsroom/rss-feed.rss"],
  ["Samsung VN", "https://news.samsung.com/vn/feed"],
  [
    "Android",
    "https://blog.google/products-and-platforms/platforms/android/rss/",
  ],
  ["Cloudflare", "https://blog.cloudflare.com/rss/"],
] as const;
const topics = [
  [
    /passkey|password|mật khẩu|privacy|quyền riêng tư|phishing/i,
    "Quyền riêng tư",
    "Internet",
    "rà soát quyền truy cập của ứng dụng",
    "Chọn một ứng dụng ít dùng. Mở phần quyền truy cập trên máy, đối chiếu với chức năng bạn thực sự cần và ghi lại mục nào còn chưa rõ. Tra hướng dẫn chính thức trước khi đổi thiết lập.",
  ],
  [
    /cloud storage|icloud|google drive|lưu trữ đám mây/i,
    "Lưu trữ đám mây",
    "Ứng dụng",
    "sắp xếp thư mục dùng chung",
    "Tạo thư mục thử với một tài liệu trống. Kiểm tra danh sách người xem và người chỉnh sửa trước khi chuyển tài liệu vào thư mục.",
  ],
  [
    /odyssey|gaming monitor/i,
    "Màn hình chơi game",
    "Máy tính",
    "chọn màn hình cho góc làm việc kiêm chơi game",
    "Đo chiều sâu mặt bàn và khoảng cách từ mắt tới màn hình. Dùng băng giấy đánh dấu hai mép màn hình dự kiến. Bạn có phải quay đầu để đọc hết một hàng chữ không?",
  ],
  [
    /bespoke|home appliance/i,
    "Thiết bị gia dụng",
    "Gia đình",
    "chọn thiết bị thông minh cho gia đình",
    "Thử liệt kê ba việc bạn làm hằng ngày khi tay đang ướt hoặc không cầm điện thoại. Kiểm tra xem những thao tác đó có nút bấm trực tiếp hay phải mở ứng dụng.",
  ],
  [
    /galaxy/i,
    "Galaxy",
    "Điện thoại",
    "chuyển từ điện thoại cũ sang Galaxy",
    "Trước khi đổi máy, hãy lập danh sách ứng dụng ngân hàng, xác thực và các album ảnh quan trọng. Kiểm tra từng mục trên máy mới trước khi xóa máy cũ.",
  ],
  [
    /iphone|siri/i,
    "iPhone",
    "Apple",
    "chọn một chiếc iPhone đủ dùng",
    "Mở phần dung lượng của máy cũ và xem ảnh, video chiếm bao nhiêu. Thử tính thêm một năm chụp ảnh với thói quen hiện tại trước khi quyết định mua bản dung lượng cao.",
  ],
  [
    /google photos/i,
    "Google Photos",
    "Ứng dụng",
    "sắp xếp ảnh gia đình",
    "Chọn một chuyến đi, tìm ảnh bằng địa điểm rồi thử lại bằng từ khóa mô tả cảnh. So sánh hai nhóm kết quả trước khi chọn ảnh cho album chung.",
  ],
  [
    /android|pixel/i,
    "Android",
    "Android",
    "giảm số lần bị điện thoại làm phiền",
    "Ghi lại nhóm ứng dụng làm sáng màn hình nhiều nhất trong một buổi sáng. Giữ thông báo cần thiết rồi tắt riêng các nhắc nhở quảng cáo trong từng ứng dụng.",
  ],
  [
    /chatgpt|gemini|copilot|gpt-\d/i,
    "Trợ lý AI",
    "AI",
    "kiểm tra độ chính xác khi AI tóm tắt tài liệu",
    "Dùng một thông báo công khai có cả thời hạn và ngoại lệ. Yêu cầu trợ lý tóm tắt thành ba dòng rồi chỉ ra câu gốc cho từng ý. Đọc lại xem điều kiện nào đã bị bỏ sót.",
  ],
  [
    /windows 11|windows insider/i,
    "Windows",
    "Máy tính",
    "quyết định có nên thử bản Windows mới",
    "Kiểm tra xem thông báo dành cho bản thử nghiệm hay bản phổ thông. Liệt kê máy in, phần mềm kế toán và các ứng dụng bắt buộc dùng mỗi ngày trước khi quyết định.",
  ],
  [
    /\btv\b|micro rgb|the first look/i,
    "TV gia đình",
    "Gia đình",
    "chọn TV cho phòng khách",
    "Đứng ở vị trí cửa sổ và xem ánh sáng phản chiếu lên chỗ đặt TV. Khi thử ở cửa hàng, hãy xem cả một đoạn phim có phụ đề từ khoảng cách tương đương ở nhà.",
  ],
  [
    /education|learning|classroom|giáo dục|học tập/i,
    "Học tập số",
    "Gia đình",
    "cùng con học ngoại ngữ",
    "Chọn một đoạn hội thoại ngắn phù hợp độ tuổi. Cho con nghe trước khi nhìn phụ đề, sau đó kể lại bằng lời của mình. Ghi chú những từ còn vướng để ôn vào hôm sau.",
  ],
] as const;
export function bulletins(
  feed: (typeof feeds)[number],
  xml: string,
  now: number,
): Release[] {
  const [publisher, url] = feed;
  const entries: Release[] = [];
  const clean = (s = "") =>
    s
      .trim()
      .replace(/^<!\[CDATA\[([\s\S]*?)\]\]>$/, "$1")
      .trim();
  for (const [, entry] of xml.matchAll(
    /<(?:item|entry)\b[^>]*>([\s\S]*?)<\/(?:item|entry)>/gi,
  )) {
    const title = clean(entry.match(/<title\b[^>]*>([\s\S]*?)<\/title>/i)?.[1]);
    const topic = topics.find(([re]) => re.test(title));
    const stamp = Date.parse(
      clean(entry.match(/<(?:pubDate|published|updated)>([^]*?)<\//i)?.[1]),
    );
    if (
      !topic ||
      !Number.isFinite(stamp) ||
      stamp > now ||
      now - stamp > 14 * 86400000
    )
      continue;
    const link = clean(
      entry.match(/<link>(.*?)<\/link>/i)?.[1] ||
        entry.match(/<link [^>]*href="([^"]+)"/i)?.[1],
    );
    if (!URL.canParse(link)) continue;
    const target = new URL(link);
    if (
      target.origin !== new URL(url).origin ||
      target.username ||
      target.password ||
      target.pathname === "/"
    )
      continue;
    const [, name, category, angle, tip] = topic;
    const path = target.pathname.replace(/\/$/, "");
    const id = path
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .slice(-100)
      .replace(/^-|-$/g, "");
    if (!id) continue;
    entries.push({
      slug: "goc-" + publisher.toLowerCase().replaceAll(" ", "-") + "-" + id,
      name,
      category,
      angle,
      tip,
      publisher,
      version: "",
      date: new Date(stamp).toISOString(),
      url: target.origin + target.pathname,
      mentions: [],
    });
  }
  return entries.sort((a, b) => b.date.localeCompare(a.date));
}
export function bulletin(...args: Parameters<typeof bulletins>) {
  return bulletins(...args)[0] ?? null;
}
export function rank(r: Release, now: number, trends: string[]) {
  const age = Math.max(0, now - Date.parse(r.date)) / 86400000;
  const fresh = Math.max(0, 40 - Math.floor(age * 3));
  const local = r.publisher?.endsWith(" VN") ? 15 : 0;
  const practical = r.tip ? 20 : r.mentions.length ? 16 : 10;
  const normalize = (s: string) =>
    s
      .toLowerCase()
      .replace(/[^\p{L}\d]+/gu, " ")
      .trim();
  const hay = " " + normalize(r.name + " " + r.slug + " " + r.angle) + " ";
  const hit = trends.find(
    (v) => normalize(v).length >= 4 && hay.includes(" " + normalize(v) + " "),
  );
  return {
    ...r,
    priority: fresh + local + practical + (hit ? 25 : 0),
    reasons: [
      "Độ mới +" + fresh,
      "Tính thực hành +" + practical,
      ...(local ? ["Nguồn Việt Nam +15"] : []),
      ...(hit ? ["Trùng xu hướng Việt Nam · " + hit + " +25"] : []),
    ],
  };
}
export const fields = z.object({
  cover_image: z
    .string()
    .refine((v) => !v || choices.some((x) => x.src === v))
    .optional(),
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
    total?: number;
  };
  items: Draft[];
};
export function pick(rows: (Release | null)[], items: Draft[]) {
  const seen = new Set(items.map((x) => x.slug));
  const angles = new Set(items.filter((d) => d.publisher).map((d) => d.angle));
  const publishers = new Set<string>();
  return rows
    .filter((r): r is Release => !!r)
    .sort(
      (a, b) =>
        (b.priority || 0) - (a.priority || 0) || b.date.localeCompare(a.date),
    )
    .filter((r): r is Release => {
      if (!r || seen.has(r.slug)) return false;
      if (r.publisher && angles.has(r.angle)) return false;
      if (r.publisher) {
        const publisher = r.publisher.replace(/ VN$/, "");
        if (publishers.has(publisher)) return false;
        publishers.add(publisher);
        angles.add(r.angle);
      }
      seen.add(r.slug);
      return true;
    })
    .slice(0, 3);
}
export function baseline(r: Release): Copy {
  const when = day(Date.parse(r.date)).split("-").reverse().join("/");
  if (r.publisher && r.tip)
    return {
      title: r.name + " · Một cách để " + r.angle,
      excerpt:
        "Từ thông báo ngày " +
        when +
        " của " +
        r.publisher +
        ", thử nhìn lại cách bạn đang sử dụng thiết bị và ứng dụng hằng ngày.",
      content:
        r.tip +
        "\n\nTrước khi quyết định, hãy đối chiếu với thông tin gốc của " +
        r.publisher +
        ". Kiểm tra mục nào áp dụng tại Việt Nam và mục nào còn phụ thuộc thiết bị hay tài khoản của bạn.",
    };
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
    cover_image:
      (copy.cover_image ?? d.cover_image) ||
      automatic({ ...d, title: copy.title }),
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
      (d.publisher || d.name) +
      " " +
      d.version +
      " · " +
      when +
      "\n" +
      d.url,
  };
}
