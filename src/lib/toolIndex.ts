import { events } from "./dates";
const index = [
  {
    name: "Lịch âm hôm nay · Đổi ngày âm dương",
    href: "/lich-am",
    keywords:
      "lịch âm dương lịch vạn niên hôm nay ngày bao nhiêu tháng nhuận rằm mùng một",
  },
  {
    name: "Xem VTV3, VTV1, VTV2 trên VTVgo và hẹn giờ",
    href: "/lich-xem-tv",
    keywords: "vtv 3 truyền hình trực tiếp lịch phát sóng nhắc xem tv",
  },
  {
    name: "Tính số ngày giữa hai ngày",
    href: "/tinh-ngay",
    keywords: "khoảng cách ngày tháng",
  },
  ...events.map((e) => ({
    name: e.title,
    href: "/dem-nguoc/" + e.id,
    keywords: e.name,
  })),
];
export function matchTools(query: string) {
  const normalize = (text: string) =>
    text
      .toLowerCase()
      .normalize("NFD")
      .replace(/\p{M}/gu, "")
      .replaceAll("đ", "d")
      .replace(/\s+/g, "");
  const q = normalize(query);
  return q
    ? index.filter((t) => normalize(t.name + " " + t.keywords).includes(q))
    : [];
}
