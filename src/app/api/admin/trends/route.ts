import { adminStatus } from "@/lib/editorial/admin";
import { unstable_cache } from "next/cache";
import { parseTrends } from "@/lib/trends";
const readTrends = unstable_cache(
  async () => {
    const response = await fetch(
      "https://trends.google.com/trending/rss?geo=VN",
      { cache: "no-store", signal: AbortSignal.timeout(9000) },
    );
    if (!response.ok) throw Error("Feed unavailable");
    return {
      items: parseTrends(await response.text()),
      fetched: new Date().toISOString(),
    };
  },
  ["vn-search-trends-v1"],
  { revalidate: 600 },
);
export async function GET(request: Request) {
  const headers = {
    "Cache-Control": "private, no-store",
    "X-Robots-Tag": "noindex",
  };
  const fail = (status: number) => new Response(null, { status, headers });
  const status = await adminStatus(request);
  if (status !== 200) return fail(status);
  try {
    return Response.json(await readTrends(), { headers });
  } catch {
    return fail(503);
  }
}
