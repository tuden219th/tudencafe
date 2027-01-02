export type Result = {
  term: string;
  clicks: number;
  impressions: number;
  position: number;
};
export function parseReport(text: string): Result[] {
  const data = text
    .replace(/^\uFEFF/, "")
    .trim()
    .split(/\r?\n/);
  const sep = data[0].includes(";") ? ";" : data[0].includes("\t") ? "\t" : ",";
  if (
    !/(click|nhấp)/i.test(data[0]) ||
    !/(position|vị trí)/i.test(data[0]) ||
    !/(query|queries|truy vấn|cụm từ|từ khoá|từ khóa)/i.test(data[0])
  )
    throw Error("Chọn tệp Truy vấn hoặc Queries của báo cáo Hiệu suất.");
  const rows: Result[] = [];
  for (const line of data.slice(1)) {
    const cols = [""];
    let quote = false;
    for (let i = 0; i < line.length; i++) {
      const ch = line[i];
      if (ch === '"') {
        if (quote && line[i + 1] === '"') {
          cols[cols.length - 1] += '"';
          i++;
        } else quote = !quote;
      } else if (!quote && ch === sep) cols.push("");
      else cols[cols.length - 1] += ch;
    }
    if (cols.length !== 5 || quote)
      throw Error("Cần báo cáo 5 cột, không bật so sánh ngày.");
    const [term, c, n, , p] = cols;
    const clicks = Number(c),
      impressions = Number(n),
      position = Number(p.replace(",", "."));
    if (
      !term ||
      !Number.isInteger(clicks) ||
      clicks < 0 ||
      !Number.isInteger(impressions) ||
      impressions < clicks ||
      !Number.isFinite(position) ||
      position <= 0
    )
      throw Error("Một dòng có số liệu không hợp lệ. Hãy dùng tệp CSV gốc.");
    if (impressions) rows.push({ term, clicks, impressions, position });
  }
  return rows;
}
export const priority = (r: Result) =>
  r.position >= 4 && r.position <= 15 && r.impressions >= 20;
export function period(now: number) {
  const date = (ago: number) =>
    new Intl.DateTimeFormat("sv-SE", {
      timeZone: "America/Los_Angeles",
    }).format(now - ago * 86400000);
  return { startDate: date(30), endDate: date(3) };
}
