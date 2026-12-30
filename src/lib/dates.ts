export const events = [
  {
    id: "nam-moi-2027",
    name: "Countdown 2027",
    title: "Đếm ngược năm mới 2027",
    date: "2027-01-01",
    description:
      "Đồng hồ đếm ngược đến 0 giờ thứ Sáu, ngày 1 tháng 1 năm 2027 theo giờ Việt Nam.",
  },
  {
    id: "tet-2027",
    name: "Tết Đinh Mùi",
    title: "Còn bao lâu đến Tết Nguyên đán 2027?",
    date: "2027-02-06",
    description:
      "Mùng 1 Tết Đinh Mùi là thứ Bảy, ngày 6 tháng 2 năm 2027. Đồng hồ tính đến thời khắc giao thừa theo giờ Việt Nam.",
  },
];
export const momentVN = (date: string) => Date.parse(date + "T00:00:00+07:00");
export function todayVN(now: number) {
  return new Date(now + 7 * 3600000).toISOString().slice(0, 10);
}
export function remaining(date: string, now: number) {
  const seconds = Math.max(0, Math.ceil((momentVN(date) - now) / 1000));
  return [
    Math.floor(seconds / 86400),
    Math.floor(seconds / 3600) % 24,
    Math.floor(seconds / 60) % 60,
    seconds % 60,
  ];
}
export function daysBetween(from: string, to: string, inclusive: boolean) {
  return (
    Math.abs(Date.parse(to) - Date.parse(from)) / 86400000 + Number(inclusive)
  );
}
