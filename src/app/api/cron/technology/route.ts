import { after } from "next/server";
import { expireTraffic } from "@/lib/trafficStore";
import { update, DeskError } from "@/lib/editorial/desk";
import { inTrial } from "@/lib/editorial/core";
export const maxDuration = 60;
export async function GET(req: Request) {
  const headers = {
    "Cache-Control": "private, no-store",
    "X-Robots-Tag": "noindex",
  };
  const secret = process.env.CRON_SECRET;
  if (!secret || req.headers.get("authorization") !== "Bearer " + secret)
    return new Response(null, { headers, status: 401 });
  after(async () => {
    try {
      await expireTraffic();
    } catch {
      console.warn("Traffic cleanup unavailable");
    }
  });
  if (!inTrial(Date.now())) return Response.json({ ended: true }, { headers });
  try {
    const { paused, run } = await update({ action: "run" });
    console.info("Editorial summary", JSON.stringify({ paused, run }));
    return Response.json({ paused, run }, { headers });
  } catch (e) {
    return Response.json(
      { error: e instanceof DeskError ? e.message : "Không lấy được nguồn." },
      { headers, status: 503 },
    );
  }
}
