import Link from "next/link";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Kiến thức Cà phê",
  description:
    "Chọn đen đá hay nâu đá, phân biệt latte với cappuccino, tìm hiểu cold brew và cách nếm cà phê khi nguội.",
  alternates: { canonical: "/coffee" },
  openGraph: {
    title: "Kiến thức Cà phê | Từ Đến Coffee",
    description:
      "Chọn cà phê Việt, latte, cappuccino hoặc cold brew theo sở thích của bạn.",
    url: "/coffee",
    images: ["/chia-se/coffee"],
  },
};

const categories = [
  {
    title: "Đen đá hay nâu đá?",
    description:
      "Nếu thích vị cà phê rõ ngay từ ngụm đầu, hãy bắt đầu với đen đá. Nếu thích hậu vị ngọt và sánh hơn, thử nâu đá với sữa đặc. Bạn có thể nhờ quán để sữa riêng và thêm từng chút một.",
    icon: "☕",
    href: "/menu#vietnamese",
    label: "Xem cà phê Việt",
  },
  {
    title: "Latte hay cappuccino?",
    description:
      "Cả hai đều kết hợp espresso và sữa. Latte thường có nhiều sữa nóng, lớp bọt mỏng và vị mềm hơn. Chọn cappuccino nếu bạn thích cảm giác lớp bọt dày chạm môi trước khi nếm cà phê.",
    icon: "🥛",
    href: "/menu#espresso",
    label: "Xem espresso bar",
  },
  {
    title: "Cold brew khác cà phê đá thế nào?",
    description:
      "Cà phê đá có thể được pha nóng rồi thêm đá. Với cold brew, cà phê ngâm trong nước mát hoặc lạnh nhiều giờ trước khi lọc. Nếu thích vị chua của quả, thử một ly kết hợp chanh vàng hoặc sấu.",
    icon: "🧊",
    href: "/menu#coldbrew",
    label: "Xem các vị cold brew",
  },
  {
    title: "Thích uống nóng hay để nguội?",
    description:
      "Thử cùng một tách ở ba thời điểm. Khi còn ấm, chú ý hương thơm. Vài phút sau, thử lại và để ý vị chua, ngọt. Đến ngụm cuối, xem vị nào còn lưu lại lâu nhất.",
    icon: "🌱",
    href: "/tintuc/thu-ca-phe-khi-nguoi",
    label: "Thử nếm cùng Từ Đến",
  },
];
export default function CoffeePage() {
  return (
    <main className="bg-[#F5EBDD] text-[#3B2416]">
      <section className="mx-auto max-w-6xl px-6 py-24 text-center">
        <p className="uppercase tracking-[0.35em] text-sm text-[var(--primary)]">
          Coffee Knowledge
        </p>

        <h1 className="mt-4 font-[var(--font-playfair)] text-5xl md:text-6xl">
          Kiến thức Cà phê
        </h1>

        <p className="mx-auto mt-8 max-w-3xl text-lg leading-9 opacity-80">
          Từ Đến Cafe không chỉ mong muốn phục vụ những ly cà phê ngon, mà còn
          chia sẻ kiến thức để mỗi người hiểu hơn về thế giới cà phê và tìm thấy
          hương vị phù hợp với mình.
        </p>
      </section>

      <section className="mx-auto max-w-6xl px-6 pb-24">
        <div className="grid gap-8 md:grid-cols-2">
          {categories.map((item) => (
            <article
              key={item.title}
              className="rounded-3xl bg-white p-8 shadow-sm transition hover:-translate-y-1 hover:shadow-lg"
            >
              <div className="text-5xl">{item.icon}</div>

              <h2 className="mt-6 text-2xl font-semibold">{item.title}</h2>

              <p className="mt-4 leading-8 opacity-75">{item.description}</p>

              <Link
                href={item.href}
                className="mt-8 inline-flex rounded-full bg-[#294A3A] px-4 py-2 text-sm text-white"
              >
                {item.label} →
              </Link>
            </article>
          ))}
        </div>
      </section>

      <section className="border-t border-black/5 bg-white py-20">
        <div className="mx-auto max-w-3xl px-6 text-center">
          <h2 className="font-[var(--font-playfair)] text-4xl">
            Học một điều mới mỗi ngày
          </h2>

          <p className="mt-6 leading-8 opacity-75">
            <Link href="/menu">Thực đơn và giá →</Link> ·{" "}
            <Link href="/">Về trang chủ</Link>
          </p>
        </div>
      </section>
    </main>
  );
}
