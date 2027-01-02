import { notFound } from "next/navigation";
import { places } from "@/lib/weather/places";
import { getWeather, sourceUrl } from "@/lib/weather/source";
import Weather from "../Weather";
import s from "../sky.module.css";
export const dynamic = "force-dynamic";
type Props = { params: Promise<{ slug: string }> };
async function getPlace({ params }: Props) {
  const { slug } = await params;
  return places.find((p) => p.slug === slug) ?? notFound();
}
export async function generateMetadata(props: Props) {
  const p = await getPlace(props);
  const title = "Thời tiết " + p.name + " hôm nay, từng giờ và 7 ngày tới";
  const description =
    "Xem nhiệt độ, lượng mưa dự báo, độ ẩm và tốc độ gió tại " +
    p.name +
    " theo giờ Việt Nam.";
  const url = "/thoi-tiet/" + p.slug;
  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: { images: ["/chia-se" + url], url, title, description },
  };
}
export default async function Page(props: Props) {
  const p = await getPlace(props);
  const data = await getWeather(p);
  return (
    <main className={s.page}>
      <div className={s.wrap}>
        <Weather place={p} data={data} key={p.slug} />
        <footer className={s.foot}>
          <p>
            Điểm dự báo {p.name} ({p.lat}°B, {p.lon}°Đ). Nhiệt độ thấp và cao
            tính từ các mốc dự báo trong ngày. Biểu tượng ngày theo mốc 13 giờ.
            Áp suất quy về mực nước biển.
          </p>
          <p>
            Dữ liệu <a href={sourceUrl(p)}>MET Norway</a> ·{" "}
            <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>
            . Từ Đến đã dịch, đổi đơn vị, làm tròn và tổng hợp theo giờ Việt
            Nam.
          </p>
          <a href="https://nchmf.gov.vn/" target="_blank" rel="noreferrer">
            Cảnh báo chính thức từ Trung tâm Dự báo KTTV quốc gia ↗
          </a>
        </footer>
      </div>
    </main>
  );
}
