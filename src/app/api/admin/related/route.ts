import { admin } from "@/lib/editorial/admin";
import { catalog } from "@/app/congnghe/catalog";
export async function GET(req: Request) {
  if (!(await admin(req)))
    return Response.json(
      { message: "Đăng nhập để xem bài liên quan." },
      { status: 403 },
    );
  try {
    return Response.json(
      (await catalog(true)).map(({ href, title, topic }) => ({
        href,
        title,
        topic,
      })),
      { headers: { "Cache-Control": "private, no-store" } },
    );
  } catch {
    return Response.json(
      { message: "Không tải được danh sách bài." },
      { status: 503 },
    );
  }
}
