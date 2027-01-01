import {
  sources,
  release,
  pick,
  fields,
  baseline,
  type Desk,
  type Release,
  type Copy,
} from "./core";
async function writeOne(
  { name, version, angle, mentions, date }: Release,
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
          response_format: { type: "json_object" },
          max_tokens: 1250,
          temperature: 0.35,
          messages: [
            {
              role: "system",
              content:
                'Viết bản nháp công nghệ tiếng Việt cho Từ Đến Coffee. Trả một JSON {"title":"…","excerpt":"…","content":"…"}. title có tên ứng dụng và dưới 100 ký tự, excerpt 50-160 ký tự, content 120-160 từ chia đoạn. Mở bằng một tình huống đời thường liên quan angle, đề xuất cách tự thử cụ thể và cách so sánh kết quả. mentions chỉ là từ xuất hiện trong ghi chú, không phải tính năng mới. Không suy diễn thay đổi, giá, tốc độ, trải nghiệm thực tế hay yêu cầu nâng cấp. Không bịa số, không sao chép, không liên kết, không Markdown.',
            },
            {
              role: "user",
              content: JSON.stringify({ name, version, angle, mentions }),
            },
          ],
        }),
        signal: AbortSignal.timeout(16000),
      },
    );
    if (!response.ok) {
      console.warn("Draft AI HTTP", response.status);
      return null;
    }
    const text = (await response.json()).choices[0].message.content;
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
      content:
        content +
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
          (await writeOne(row, "google/gemma-4-31b-it:free")) ??
          (await writeOne(row, "openrouter/free"));
        if (copy) result.set(row.slug, copy);
      }),
    );
  return result;
}
export async function collect(items: Desk["items"], now: number) {
  let checked = 0;
  const rows = await Promise.all(
    sources.map(async (source) => {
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
  );
  if (!checked) throw Error("sources");
  const selected = pick(rows, items);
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
