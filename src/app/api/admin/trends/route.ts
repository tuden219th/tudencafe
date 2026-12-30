import { createClient } from "@supabase/supabase-js";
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
  const token = request.headers
    .get("authorization")
    ?.match(/^Bearer (\S+)$/i)?.[1];
  if (!token) return fail(401);
  try {
    const db = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
      {
        auth: { persistSession: false, autoRefreshToken: false },
        global: { headers: { Authorization: "Bearer " + token } },
      },
    );
    const {
      data: { user },
    } = await db.auth.getUser(token);
    if (!user) return fail(401);
    const { data } = await db
      .from("profiles")
      .select("role")
      .eq("id", user.id)
      .single();
    if (data?.role !== "admin") return fail(403);
    return Response.json(await readTrends(), { headers });
  } catch {
    return fail(503);
  }
}
