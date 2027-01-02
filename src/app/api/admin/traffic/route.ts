import { admin } from "@/lib/editorial/admin";
import { report } from "@/lib/trafficStore";
export async function GET(req: Request) {
  const headers = { "Cache-Control": "private, no-store" };
  if (!(await admin(req)))
    return Response.json(
      { message: "Cần đăng nhập quản trị." },
      { headers, status: 403 },
    );
  try {
    return Response.json(await report(), { headers });
  } catch {
    return Response.json(
      { message: "Chưa đọc được thống kê. Hãy thử lại." },
      { headers, status: 503 },
    );
  }
}
