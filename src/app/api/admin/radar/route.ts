import { admin } from "@/lib/editorial/admin";
import { view } from "@/lib/editorial/desk";
import { candidates } from "@/lib/editorial/collect";
import { feeds, sources } from "@/lib/editorial/core";
export async function GET(req: Request) {
  if (!(await admin(req)))
    return Response.json({ message: "Cần đăng nhập." }, { status: 403 });
  try {
    const d = await candidates((await view()).items, Date.now());
    return Response.json(
      { ...d, total: feeds.length + sources.length },
      { headers: { "Cache-Control": "private,no-store" } },
    );
  } catch {
    return Response.json({ message: "Chưa đọc được nguồn." }, { status: 503 });
  }
}
