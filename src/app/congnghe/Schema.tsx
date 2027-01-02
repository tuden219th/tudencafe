const origin = "https://tudencafe.com";
const brand = { "@type": "Organization", name: "Từ Đến Coffee", url: origin };
type Props = {
  section?: string;
  title: string;
  href: string;
  description: string;
  date?: string;
  modified?: string;
  image?: string;
  author?: string;
  source?: string;
  items?: { title: string; href: string }[];
};
export function Schema({
  section = "Công nghệ",
  title,
  href,
  description,
  date,
  modified,
  image,
  author,
  source,
  items,
}: Props) {
  const url = new URL(href, origin).href;
  const graph = [
    {
      "@type": "BreadcrumbList",
      itemListElement: [
        ["Trang chủ", origin + "/"],
        [section, origin + "/" + href.split("/")[1]],
        ...(!items ? [[title, url]] : []),
      ].map(([name, item], i) => ({
        "@type": "ListItem",
        position: i + 1,
        name,
        item,
      })),
    },
    items
      ? {
          "@type": "CollectionPage",
          name: title,
          url,
          description,
          inLanguage: "vi-VN",
          publisher: brand,
          mainEntity: {
            "@type": "ItemList",
            itemListElement: items.map((p, i) => ({
              "@type": "ListItem",
              position: i + 1,
              name: p.title,
              url: origin + p.href,
            })),
          },
        }
      : {
          "@type": "Article",
          headline: title,
          description,
          inLanguage: "vi-VN",
          datePublished: date || undefined,
          dateModified: modified || date || undefined,
          mainEntityOfPage: url,
          url,
          publisher: brand,
          author:
            author && !author.startsWith("Từ Đến")
              ? { "@type": "Person", name: author }
              : brand,
          citation: source,
          image: new URL(image || "/og-image.jpg", origin).href,
        },
  ];
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        __html: JSON.stringify({
          "@context": "https://schema.org",
          "@graph": graph,
        }).replace(/</g, "\\u003c"),
      }}
    />
  );
}
