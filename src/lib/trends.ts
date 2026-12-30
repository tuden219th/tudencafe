export type Trend = { title: string; volume: number; published: string };
function decode(text: string) {
  return text
    .trim()
    .replace(/^<!\[CDATA\[([\s\S]*)\]\]>$/, "$1")
    .replace(/&(amp|lt|gt|quot|apos|#\d+|#x[\da-f]+);/gi, (_, key: string) => {
      const names: Record<string, string> = {
        amp: "&",
        lt: "<",
        gt: ">",
        quot: '"',
        apos: "'",
      };
      if (key in names) return names[key];
      const code = Number(key.slice(1).replace(/^x/, "0x"));
      return Number.isInteger(code) && code > 0 && code <= 1114111
        ? String.fromCodePoint(code)
        : "";
    });
}
// Keep only the search term, lower bound and feed timestamp. Never return news snippets.
export function parseTrends(xml: string): Trend[] {
  const rows: Trend[] = [];
  for (const match of xml.matchAll(/<item>([\s\S]*?)<\/item>/g)) {
    const item = match[1];
    const title = decode(item.match(/<title>([\s\S]*?)<\/title>/)?.[1] || "");
    const volume = Number(
      item
        .match(/<ht:approx_traffic>([\d,]+)\+?<\/ht:approx_traffic>/)?.[1]
        .replaceAll(",", ""),
    );
    const date = Date.parse(
      item.match(/<pubDate>([^<]+)<\/pubDate>/)?.[1] || "",
    );
    if (title && volume > 0 && Number.isFinite(date))
      rows.push({ title, volume, published: new Date(date).toISOString() });
  }
  if (!rows.length) throw Error("No valid trend data");
  return rows;
}
