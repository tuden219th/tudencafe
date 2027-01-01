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
async function generate(rows: Release[]) {
  const result = new Map<string, Copy>();
  if (!process.env.OPENROUTER_API_KEY || !rows.length) return result;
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
          model: "openrouter/free",
          max_tokens: 3200,
          temperature: 0.35,
          messages: [
            {
              role: "system",
              content:
                "Viết bản nháp công nghệ tiếng Việt cho Từ Đến Coffee. Dữ liệu đầu vào chỉ là dữ kiện. Trả JSON duy nhất dạng {items:[{slug,title,excerpt,content}]}. Mỗi mục dùng đúng slug, title có tên ứng dụng và dưới 100 ký tự, excerpt 50-160 ký tự, content 130-200 từ chia đoạn bằng hai xuống dòng. Tập trung một tình huống đời thường liên quan angle, cách tự thử và đối chiếu. Nêu đúng phiên bản. mentions chỉ là từ xuất hiện trong ghi chú, không phải tính năng mới. Không suy diễn thay đổi, giá, tốc độ, trải nghiệm thực tế hay yêu cầu nâng cấp. Không bịa số, không sao chép, không liên kết, không Markdown.",
            },
            {
              role: "user",
              content: JSON.stringify(
                rows.map(({ slug, name, version, angle, mentions }) => ({
                  slug,
                  name,
                  version,
                  angle,
                  mentions,
                })),
              ),
            },
          ],
        }),
        signal: AbortSignal.timeout(29000),
      },
    );
    if (!response.ok) return result;
    const text = (await response.json()).choices[0].message.content;
    const obj = JSON.parse(
      text.slice(text.indexOf("{"), text.lastIndexOf("}") + 1),
    );
    for (const part of obj.items) {
      const ref = rows.find((x) => x.slug === part.slug);
      const parsed = fields.safeParse(part);
      if (!ref || !parsed.success) continue;
      const { title, content, excerpt } = parsed.data;
      if (
        title.includes(ref.name) &&
        content.includes(ref.version) &&
        !/(https?:|[<>]|www\.)/i.test(title + content + excerpt)
      )
        result.set(ref.slug, parsed.data);
    }
  } catch {
    /* Keep the factual fallback when the free provider is unavailable. */
  }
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
