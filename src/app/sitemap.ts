import { articles, iso } from "@/lib/blog/news";
import { events } from "@/lib/dates";
import { stories } from "./congnghe/stories";
import {places} from "@/lib/weather/places";
import type { MetadataRoute } from "next";

export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date();

  return [
    ...stories.map(({slug}) => ({url:"https://tudencafe.com/congnghe/doc/"+slug})),
    {url:"https://tudencafe.com/ty-gia",changeFrequency:"daily"},
    {url:"https://tudencafe.com/tinh-lai-suat"},
    ...places.map(p=>({url:"https://tudencafe.com/thoi-tiet/"+p.slug,changeFrequency:"hourly" as const})),
    {url:"https://tudencafe.com/lich-am",changeFrequency:"daily"},
    {url:"https://tudencafe.com/lich-xem-tv"},
    {url:"https://tudencafe.com/tinh-ngay"},
    ...events.map(e=>({url:"https://tudencafe.com/dem-nguoc/"+e.id})),
    ...articles().map(post => ({
      url: "https://tudencafe.com/tintuc/" + post.slug,
      lastModified: new Date(iso(post.date)),
    })),
    {
      url: "https://tudencafe.com",
      lastModified,
      changeFrequency: "weekly",
      priority: 1,
    },

    {
      url: "https://tudencafe.com/about",
      lastModified,
      changeFrequency: "monthly",
      priority: 0.8,
    },

    {
      url: "https://tudencafe.com/coffee",
      lastModified,
      changeFrequency: "weekly",
      priority: 0.9,
    },

    {
      url: "https://tudencafe.com/tintuc",
      lastModified,
      changeFrequency: "weekly",
      priority: 0.8,
    },

    {
      url: "https://tudencafe.com/congnghe",
      lastModified,
      changeFrequency: "weekly",
      priority: 0.9,
    },
  ];
}
