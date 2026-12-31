import Link from "next/link";
import {
  ArrowRight, ArrowUpRight, CalendarRange, CloudSun, Coins, Flower2,
  MoonStar, PiggyBank, Sparkles, TrendingUp, TvMinimalPlay,
} from "lucide-react";
import s from "./shelf.module.css";

const tools = [
  ["/thoi-tiet/ha-noi", "Thời tiết", "Hà Nội & toàn quốc", CloudSun, s.sky],
  ["/tinh-lai-suat", "Tính lãi tiết kiệm", "Lãi khi đáo hạn", PiggyBank, s.peach],
  ["/ty-gia", "Tỷ giá", "Quy đổi ngoại tệ", Coins, s.mint],
  ["/lich-am", "Lịch âm hôm nay", "Đổi ngày âm dương", MoonStar, s.lilac],
  ["/lich-xem-tv", "Xem VTV3", "Hẹn giờ xem TV", TvMinimalPlay, s.aqua],
  ["/dem-nguoc/tet-2027", "Tết Đinh Mùi", "Giao thừa 2027", Flower2, s.rose],
  ["/tinh-ngay", "Tính số ngày", "Giữa hai ngày", CalendarRange, s.honey],
  ["https://trends.google.com/trending?geo=VN", "Google Trends", "Xu hướng Việt Nam", TrendingUp, s.blue],
] as const;

export default function ToolShelf() {
  return (
    <nav className={s.shelf} aria-labelledby="daily-tools">
      <h2 id="daily-tools"><Sparkles aria-hidden size={19} />Tiện ích mỗi ngày</h2>
      <ul>
        {tools.map(([href, title, detail, Icon, tone]) => {
          const external = href.startsWith("https:");
          const Arrow = external ? ArrowUpRight : ArrowRight;
          return (
            <li key={href} className={tone}>
              <Link href={href} prefetch={false}
                target={external ? "_blank" : undefined}
                rel={external ? "noopener noreferrer" : undefined}>
                <span className={s.badge}><Icon aria-hidden size={25} strokeWidth={1.8} /></span>
                <Arrow aria-hidden size={17} className={s.arrow} />
                <strong>{title}</strong>
                <span>{detail}</span>
                {external && <span className="sr-only"> (mở trong thẻ mới)</span>}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
