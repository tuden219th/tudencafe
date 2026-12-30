import rows from "./lunar-months.json" with { type: "json" };
export const dayMs = 86400000;
export const firstDay = Date.UTC(2000, 0, 1) / dayMs,
  lastDay = Date.UTC(2050, 11, 31) / dayMs;
export const isoDay = (day: number) =>
  new Date(day * dayMs).toISOString().slice(0, 10);
export const lunarMonths = rows
  .slice(0, -1)
  .map(([start, year, month, leap], i) => ({
    start,
    year,
    month,
    leap: !!leap,
    length: rows[i + 1][0] - start,
  }))
  .filter((m) => m.start <= lastDay && m.start + m.length > firstDay);
export function lunar(day: number) {
  if (!Number.isInteger(day) || day < firstDay || day > lastDay)
    throw new RangeError("Outside calendar");
  const m = lunarMonths.find(
    (m) => day >= m.start && day < m.start + m.length,
  )!;
  return { ...m, day: day - m.start + 1 };
}
export function yearName(year: number) {
  return (
    "Giáp Ất Bính Đinh Mậu Kỷ Canh Tân Nhâm Quý".split(" ")[(year + 6) % 10] +
    " " +
    "Tý Sửu Dần Mão Thìn Tỵ Ngọ Mùi Thân Dậu Tuất Hợi".split(" ")[
      (year + 8) % 12
    ]
  );
}
