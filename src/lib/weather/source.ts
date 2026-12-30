import { unstable_cache } from "next/cache";
import type { Place } from "./places";
import { forecast } from "./model";

export const sourceUrl = (p: Place) =>
  "https://api.met.no/weatherapi/locationforecast/2.0/compact?lat=" +
  p.lat +
  "&lon=" +
  p.lon;
type Cached = {
  expires: number;
  modified: string | null;
  body: Parameters<typeof forecast>[0];
};
const recent = new Map<string, Cached>();
const read = unstable_cache(
  async (url: string) => {
    const previous = recent.get(url);
    if (previous && previous.expires > Date.now()) return previous.body;
    const headers: Record<string, string> = {
      "User-Agent": "TuDenCafe/1.0 https://tudencafe.com/",
    };
    if (previous?.modified) headers["If-Modified-Since"] = previous.modified;
    const res = await fetch(url, {
      headers,
      cache: "no-store",
      signal: AbortSignal.timeout(7500),
    });
    if (!res.ok && !(res.status === 304 && previous))
      throw Error("Weather provider unavailable");
    const body =
      res.status === 304 && previous ? previous.body : await res.json();
    forecast(body, Date.now());
    recent.set(url, {
      body,
      modified: res.headers.get("last-modified") || previous?.modified || null,
      expires:
        Date.parse(res.headers.get("expires") || "") || Date.now() + 3600000,
    });
    return body;
  },
  ["weather-met-v1"],
  { revalidate: 3600 },
);
export async function getWeather(place: Place) {
  try {
    return forecast(await read(sourceUrl(place)), Date.now());
  } catch {
    return null;
  }
}
