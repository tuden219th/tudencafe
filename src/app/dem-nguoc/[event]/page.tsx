import Link from "next/link";
import { notFound } from "next/navigation";
import { events } from "@/lib/dates";
import { Featured } from "@/components/TimeTools";
import s from "../../tools.module.css";
type Props = { params: Promise<{ event: string }> };
export function generateStaticParams() {
  return events.map((e) => ({ event: e.id }));
}
export const dynamicParams = false;
async function eventFor({ params }: Props) {
  const { event } = await params;
  return events.find((e) => e.id === event) ?? notFound();
}
export async function generateMetadata(props: Props) {
  const { title, description, id } = await eventFor(props);
  const url = "/dem-nguoc/" + id;
  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: { images: ["/chia-se" + url], title, description, url },
  };
}
export default async function Page(props: Props) {
  const event = await eventFor(props);
  return (
    <main className={s.shell}>
      <div className={s.bar}>
        <Link href="/tintuc">← Góc đọc Từ Đến</Link>
        <Link href="/">Trang chủ</Link>
      </div>
      <h1>{event.title}</h1>
      <p>{event.description}</p>
      <Featured id={event.id} />
      <h2>Cách đọc đồng hồ</h2>
      <p>
        Mỗi ngày trên đồng hồ là 24 giờ trọn vẹn. Nếu bạn ở nước ngoài, đồng hồ
        vẫn đếm đến giao thừa tại Việt Nam. Hãy bật giờ tự động trên thiết bị để
        xem đúng thời gian còn lại.
      </p>
      <p>
        <a
          href="https://xaydungchinhsach.chinhphu.vn/lich-nghi-tet-nghi-le-2027-119261115134738791.htm"
          rel="noreferrer"
          target="_blank"
        >
          Tra cứu lịch nghỉ lễ 2027 trên Chinhphu.vn ↗
        </a>
      </p>
    </main>
  );
}
