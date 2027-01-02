import { logEvent } from "@/lib/trafficStore";
let minute = 0,
  requests = 0;
export async function POST(req: Request) {
  const reply = (status: number) =>
    new Response(null, { status, headers: { "Cache-Control": "no-store" } });
  if (
    req.headers.get("origin") !== new URL(req.url).origin ||
    req.headers.get("sec-fetch-site") !== "same-origin" ||
    req.headers.get("x-tuden-event") !== "1"
  )
    return reply(403);
  const key = req.headers.get("x-tuden-path") || "";
  if (!key || key.length > 240 || !/^[a-zA-Z0-9_/-]+$/.test(key))
    return reply(400);
  if (
    /bot\b|crawler|spider|headless/i.test(req.headers.get("user-agent") || "")
  )
    return reply(204);
  const m = Math.floor(Date.now() / 60000);
  if (minute !== m) {
    minute = m;
    requests = 0;
  }
  if (++requests > 180) return reply(429);
  try {
    return reply((await logEvent(key)) ? 204 : 400);
  } catch {
    return reply(503);
  }
}
