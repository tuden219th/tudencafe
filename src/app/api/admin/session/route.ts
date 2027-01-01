import { adminStatus } from "@/lib/editorial/admin";

export async function GET(request: Request) {
  return new Response(null, {
    status: await adminStatus(request),
    headers: {
      "Cache-Control": "private, no-store",
      "X-Robots-Tag": "noindex",
    },
  });
}
