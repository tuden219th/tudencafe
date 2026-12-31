import { events } from "./dates";
import { places } from "./weather/places";
const index = [
  {
    name: "Tỷ giá và quy đổi ngoại tệ",
    href: "/ty-gia",
    keywords:
      "đổi tiền USD VND EUR JPY KRW CNY GBP đô la mỹ euro yên nhật won hàn quốc nhân dân tệ bảng anh",
  },
  {
    name: "Tính lãi tiết kiệm",
    href: "/tinh-lai-suat",
    keywords: "lãi suất ngân hàng tính lãi suất tiết kiệm tiền gửi đáo hạn",
  },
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
  if (q === "thoitiet" || q === "dubaothoitiet")
    return [
      { name: "Thời tiết Hà Nội và toàn quốc", href: "/thoi-tiet/ha-noi" },
    ];
  const local = q.replace(/^(dubao)?thoitiet/, "");
  const forecasts =
    local.length >= 2
      ? places
          .filter((p) => normalize(p.name + " " + p.aliases).includes(local))
          .map((p) => ({
            name: "Thời tiết " + p.name,
            href: "/thoi-tiet/" + p.slug,
          }))
      : [];
  return q
    ? [
        ...forecasts,
        ...index.filter((t) =>
          normalize(t.name + " " + t.keywords).includes(q),
        ),
      ]
    : [];
}
