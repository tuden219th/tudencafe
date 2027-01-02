import { ImageResponse } from "next/og";
import { catalog } from "@/app/congnghe/catalog";
import { places } from "@/lib/weather/places";
import { events } from "@/lib/dates";
import { articles } from "@/lib/blog/news";
const names: Record<string, string> = {
  menu: "Thực đơn cà phê · 219 Tô Hiệu",
  coffee: "Cẩm nang chọn cà phê",
  about: "Chuyện quán ở 219 Tô Hiệu",
  congnghe: "Công nghệ trong đời sống",
  tintuc: "Góc đọc và tiện ích",
  "lich-am": "Lịch âm hôm nay",
  "lich-xem-tv": "Lịch xem TV và hẹn giờ",
  "ty-gia": "Tỷ giá và đổi ngoại tệ",
  "tinh-lai-suat": "Tính lãi tiết kiệm",
  "tinh-ngay": "Khoảng cách giữa hai ngày",
};
export async function GET(
  _req: Request,
  { params }: { params: Promise<{ path: string[] }> },
) {
  const path = (await params).path.join("/");
  let title = Object.hasOwn(names, path) ? names[path] : undefined;
  let section = "Từ Đến Coffee";
  if (path.startsWith("congnghe/")) {
    title = (await catalog()).find((p) => p.href === "/" + path)?.title;
    section = "Công nghệ";
  }
  if (path.startsWith("tintuc/")) {
    title = articles().find((p) => "tintuc/" + p.slug === path)?.title;
    section = "Góc đọc";
  }
  if (path.startsWith("dem-nguoc/"))
    title = events.find((e) => "dem-nguoc/" + e.id === path)?.title;
  if (path.startsWith("thoi-tiet/")) {
    title = places.find((p) => "thoi-tiet/" + p.slug === path)?.name;
    section = "Thời tiết · Dự báo 7 ngày";
  }
  if (!title) return new Response(null, { status: 404 });
  const label =
    title.length > 104
      ? title.slice(0, 102).replace(/\s+\S*$/, "") + "…"
      : title;
  return new ImageResponse(
    <div
      style={{
        display: "flex",
        position: "relative",
        flexDirection: "column",
        justifyContent: "space-between",
        background: "#103c34",
        padding: "68px 80px",
        width: "100%",
        height: "100%",
        color: "#fff4dd",
      }}
    >
      {[0, 1, 2].map((i) => (
        <div
          key={i}
          style={{
            display: "flex",
            position: "absolute",
            width: 660 + i * 130,
            height: 660 + i * 130,
            borderRadius: "50%",
            border: "4px solid #336356",
            right: -360 - i * 65,
            bottom: -410 - i * 65,
          }}
        />
      ))}
      <div style={{ display: "flex", fontSize: 36, color: "#ffb785" }}>
        {section}
      </div>
      <div
        style={{
          display: "flex",
          fontSize: label.length > 72 ? 54 : label.length > 40 ? 66 : 84,
          lineHeight: 1.16,
          letterSpacing: "-2px",
        }}
      >
        {label}
      </div>
      <div style={{ display: "flex", fontSize: 30 }}>
        TỪ ĐẾN / tudencafe.com
      </div>
    </div>,
    {
      width: 1200,
      height: 630,
      headers: {
        "Cache-Control":
          "public, max-age=300, s-maxage=3600, stale-while-revalidate=600",
        "X-Robots-Tag": "noindex",
      },
    },
  );
}
