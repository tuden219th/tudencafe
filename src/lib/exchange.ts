export const currencies = {
  USD: "Đô la Mỹ",
  VND: "Đồng Việt Nam",
  EUR: "Euro",
  JPY: "Yên Nhật",
  KRW: "Won Hàn Quốc",
  CNY: "Nhân dân tệ",
  GBP: "Bảng Anh",
};
export type Code = keyof typeof currencies;
export const codes = Object.keys(currencies) as Code[];
export type Snapshot = { date: string; rates: Record<Code, number> };
export const day = 86400000;
export function historyRows(input: unknown) {
  if (!Array.isArray(input)) throw Error("Missing rates");
  const grouped = new Map<string, Partial<Record<Code, number>>>();
  for (const row of input) {
    if (
      row?.base !== "USD" ||
      !codes.includes(row.quote) ||
      row.quote === "USD" ||
      !Number.isFinite(row.rate) ||
      row.rate <= 0 ||
      !/^\d{4}-\d{2}-\d{2}$/.test(row.date) ||
      !Number.isFinite(Date.parse(row.date))
    )
      continue;
    const rates: Partial<Record<Code, number>> = grouped.get(row.date) ?? {
      USD: 1,
    };
    rates[row.quote as Code] = row.rate;
    grouped.set(row.date, rates);
  }
  return Array.from(grouped, ([date, rates]) => ({ date, rates }))
    .filter((row): row is Snapshot =>
      codes.every((c) => row.rates[c] !== undefined),
    )
    .sort((a, b) => a.date.localeCompare(b.date));
}
export function rate(row: Snapshot, from: Code, to: Code) {
  return row.rates[to] / row.rates[from];
}
export function parseAmount(text: string) {
  const s = text.trim();
  if (!/^(?:\d+|\d{1,3}(?:\.\d{3})+)(?:,\d{1,4})?$/.test(s)) return null;
  const n = Number(s.replaceAll(".", "").replace(",", "."));
  return n > 0 && n <= 999999999999 ? n : null;
}
