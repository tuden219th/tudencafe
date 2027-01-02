import { schedule, directions, phones } from "@/lib/cafe";
import { Invitation } from "./Invitation";
import Link from "next/link";
import { menu } from "@/data/menu";
import s from "./menu.module.css";
const title = "Menu và giá cà phê tại 219 Tô Hiệu, Hà Nội";
const description =
  "Xem giá cà phê Việt, espresso và cold brew tại Từ Đến Coffee. Chọn món, gọi cho quán và xem đường đến 219 Tô Hiệu, Nghĩa Đô.";
export const metadata = {
  title,
  description,
  alternates: { canonical: "/menu" },
  openGraph: { title, description, url: "/menu", images: ["/chia-se/menu"] },
};
const groups = [
  ["vietnamese", "Cà phê Việt"],
  ["espresso", "Espresso bar"],
  ["coldbrew", "Cold brew"],
].map(([id, name]) => ({
  id,
  name,
  items: menu.filter((x) => x.category === id),
}));
const data = {
  "@context": "https://schema.org",
  "@type": "Menu",
  name: "Thực đơn Từ Đến Coffee",
  url: "https://tudencafe.com/menu",
  inLanguage: "vi-VN",
  hasMenuSection: groups.map(({ name, items }) => ({
    "@type": "MenuSection",
    name,
    hasMenuItem: items.map(({ name, description, price }) => ({
      "@type": "MenuItem",
      name,
      description,
      offers: { "@type": "Offer", price, priceCurrency: "VND" },
    })),
  })),
};
export default function Page() {
  return (
    <main className={s.page}>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(data).replace(/</g, "\\u003c"),
        }}
      />
      <header>
        <Link href="/">← Từ Đến Coffee</Link>
        <a href="#lien-he">Đường đến quán ↘</a>
      </header>
      <small>219 TÔ HIỆU · HÀ NỘI</small>
      <h1>Thực đơn Từ Đến</h1>
      <p>Hôm nay bạn uống gì? · Giá tham khảo theo ly</p>
      <nav>
        {groups.map((g) => (
          <a key={g.id} href={"#" + g.id}>
            {g.name}
          </a>
        ))}
      </nav>
      <Invitation />
      {groups.map((g) => (
        <section key={g.id} id={g.id}>
          <h2>{g.name}</h2>
          {g.items.map((i) => (
            <div key={i.id}>
              <h3>{i.name}</h3>
              <b>{i.price.toLocaleString("vi-VN")} đ</b>
              <p>{i.description}</p>
            </div>
          ))}
        </section>
      ))}
      <footer id="lien-he">
        <h2>Ghé Từ Đến</h2>
        <p>Mở cửa hằng ngày {schedule}</p>
        <p>
          Quán có hai lối vào ở Nghĩa Đô, Hà Nội. Chọn lối gần bạn để mở bản đồ.
        </p>
        <nav aria-label="Chỉ đường đến hai lối vào">
          {directions.map((d) => (
            <a key={d.url} href={d.url}>
              {d.label} ↗
            </a>
          ))}
        </nav>
        <nav aria-label="Gọi cho quán">
          {phones.map((p) => (
            <a key={p} href={"tel:" + p.replaceAll(" ", "")}>
              {p}
            </a>
          ))}
        </nav>
      </footer>
      <Link href="/coffee">Tìm hiểu cách chọn cà phê →</Link>
    </main>
  );
}
