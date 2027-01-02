import { parseTrends } from "../trends";
import {
  sources,
  feeds,
  bulletins,
  rank,
  release,
  pick,
  fields,
  baseline,
  type Desk,
  type Release,
  type Copy,
} from "./core";
async function writeOne(
  { name, version, angle, mentions, date, publisher, tip }: Release,
  model: string,
): Promise<Copy | null> {
  try {
    const response = await fetch(
      "https://openrouter.ai/api/v1/chat/completions",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: "Bearer " + process.env.OPENROUTER_API_KEY,
        },
        body: JSON.stringify({
          model,
          reasoning: { enabled: false },
          max_tokens: 1500,
          temperature: 0.35,
          messages: [
            {
              role: "system",
              content:
                'Viết bản nháp công nghệ tiếng Việt cho Từ Đến Coffee. Trả một JSON {"title":"…","excerpt":"…","content":"…"}. title có tên ứng dụng và dưới 100 ký tự, excerpt 50-160 ký tự, content 180-260 từ chia 4 đoạn ngắn. Tiêu đề nêu rõ vấn đề hoặc kết quả, không thêm tên quán, không giật tít hay dùng câu mở đầu rập khuôn. Có một ví dụ cụ thể với dữ liệu giả định, một lỗi thường gặp và dấu hiệu để người đọc tự kiểm tra. Mở bằng một tình huống đời thường liên quan angle, đề xuất cách tự thử cụ thể và cách so sánh kết quả. mentions chỉ là từ xuất hiện trong ghi chú, không phải tính năng mới. Không suy diễn thay đổi, giá, tốc độ, trải nghiệm thực tế hay yêu cầu nâng cấp. Không bịa số, không sao chép, không liên kết, không Markdown.',
            },
            {
              role: "user",
              content: JSON.stringify({
                name,
                version,
                angle,
                mentions,
                publisher,
                tip,
                instruction: tip
                  ? "Viết hướng dẫn thực hành dựa vào tip, không mô tả sản phẩm hay tính năng mới của hãng."
                  : undefined,
              }),
            },
          ],
        }),
        signal: AbortSignal.timeout(17500),
      },
    );
    if (!response.ok) {
      console.warn("Draft AI HTTP", response.status);
      return null;
    }
    const payload = await response.json();
    const text = payload.choices?.[0]?.message?.content;
    if (typeof text !== "string" || !text.includes("{")) {
      console.warn(
        "Draft AI empty",
        payload.error?.code ?? payload.choices?.[0]?.finish_reason ?? "unknown",
      );
      return null;
    }
    const obj = JSON.parse(
      text.slice(text.indexOf("{"), text.lastIndexOf("}") + 1),
    );
    const parsed = fields.safeParse(obj);
    if (!parsed.success) return null;
    const { title, excerpt, content } = parsed.data;
    if (/(https?:|[<>]|www\.)/i.test(title + excerpt + content)) return null;
    return fields.parse({
      title: title.toLowerCase().includes(name.toLowerCase())
        ? title
        : name + " · " + title,
      excerpt,
      content: publisher
        ? content
        : content +
          "\n\nPhiên bản tham khảo: " +
          name +
          " " +
          version +
          " (" +
          new Date(date).toLocaleDateString("vi-VN", {
            timeZone: "Asia/Ho_Chi_Minh",
          }) +
          ").",
    });
  } catch (e) {
    console.warn("Draft AI", e instanceof Error ? e.name : "unavailable");
    return null;
  }
}
export async function generate(rows: Release[]) {
  const result = new Map<string, Copy>();
  if (process.env.OPENROUTER_API_KEY)
    await Promise.all(
      rows.map(async (row) => {
        const copy =
          (await writeOne(row, "google/gemma-4-26b-a4b-it:free")) ??
          (await writeOne(row, "openrouter/free"));
        if (copy) result.set(row.slug, copy);
      }),
    );
  return result;
}
export async function candidates(items: Desk["items"], now: number) {
  const trending = fetch("https://trends.google.com/trending/rss?geo=VN", {
    signal: AbortSignal.timeout(5000),
    next: { revalidate: 600 },
  })
    .then(async (r) =>
      r.ok
        ? parseTrends(await r.text())
            .filter(
              (t) => Math.abs(now - Date.parse(t.published)) < 48 * 3600000,
            )
            .map((t) => t.title)
        : [],
    )
    .catch(() => []);
  let checked = 0;
  const rows = await Promise.all([
    ...feeds.map(async (feed) => {
      try {
        const res = await fetch(feed[1], {
          signal: AbortSignal.timeout(6500),
          next: { revalidate: 3600 },
        });
        if (!res.ok) return null;
        const xml = await res.text();
        if (!/<(rss|feed)\b/i.test(xml)) return null;
        checked++;
        return bulletins(feed, xml, now);
      } catch {
        return null;
      }
    }),
    ...sources.map(async (source) => {
      try {
        const res = await fetch(
          "https://api.github.com/repos/" + source[0] + "/releases/latest",
          {
            headers: {
              "User-Agent": "TuDenCoffee-Editorial",
              Accept: "application/vnd.github+json",
            },
            signal: AbortSignal.timeout(6500),
            cache: "no-store",
          },
        );
        if (!res.ok) return null;
        const data = await res.json();
        checked++;
        return release(source, data, now);
      } catch {
        return null;
      }
    }),
  ]);
  if (!checked) throw Error("sources");
  const trends = await trending;
  const ranked = rows
    .flat()
    .filter((x): x is NonNullable<typeof x> => !!x)
    .map((r) => rank(r, now, trends));
  return { checked, selected: pick(ranked, items), trendCount: trends.length };
}
export async function collect(items: Desk["items"], now: number, limit = 3) {
  const { checked, selected: all } = await candidates(items, now);
  const selected = all.slice(0, limit);
  const copies = await generate(selected);
  return {
    checked,
    drafts: selected.map((row) => ({
      ...row,
      ...(copies.get(row.slug) || baseline(row)),
      ai: copies.has(row.slug),
      revision: 1,
      state: "pending" as const,
      created: new Date(now).toISOString(),
    })),
  };
}
