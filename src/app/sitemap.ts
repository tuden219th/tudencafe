import { articles, iso } from "@/lib/blog/news";
import { events } from "@/lib/dates";
import { catalog } from "./congnghe/catalog";
import { places } from "@/lib/weather/places";
import type { MetadataRoute } from "next";

export const revalidate = 300;
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const posts = await catalog(true);

  return [
    { url: "https://tudencafe.com/menu" },
    ...posts
      .filter(
        (p) =>
          !p.canonical ||
          new URL(p.canonical, "https://tudencafe.com").href ===
            "https://tudencafe.com" + p.href,
      )
      .map((p) => ({
        url: "https://tudencafe.com" + p.href,
        lastModified: p.modified
          ? new Date(p.modified)
          : p.published
            ? new Date(p.published)
            : undefined,
      })),
    { url: "https://tudencafe.com/ty-gia", changeFrequency: "daily" },
    { url: "https://tudencafe.com/tinh-lai-suat" },
    ...places.map((p) => ({
      url: "https://tudencafe.com/thoi-tiet/" + p.slug,
      changeFrequency: "hourly" as const,
    })),
    { url: "https://tudencafe.com/lich-am", changeFrequency: "daily" },
    { url: "https://tudencafe.com/lich-xem-tv" },
    { url: "https://tudencafe.com/tinh-ngay" },
    ...events.map((e) => ({ url: "https://tudencafe.com/dem-nguoc/" + e.id })),
    ...articles().map((post) => ({
      url: "https://tudencafe.com/tintuc/" + post.slug,
      lastModified: new Date(iso(post.date)),
    })),
    {
      url: "https://tudencafe.com",
      changeFrequency: "weekly",
      priority: 1,
    },

    {
      url: "https://tudencafe.com/about",
      changeFrequency: "monthly",
      priority: 0.8,
    },

    {
      url: "https://tudencafe.com/coffee",
      changeFrequency: "weekly",
      priority: 0.9,
    },

    {
      url: "https://tudencafe.com/tintuc",
      changeFrequency: "weekly",
      priority: 0.8,
    },

    {
      url: "https://tudencafe.com/congnghe",
      changeFrequency: "daily",
      priority: 0.9,
    },
  ];
}
