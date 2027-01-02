import { revalidateTag } from "next/cache";
import { admin } from "@/lib/editorial/admin";
import { command, view, update, DeskError } from "@/lib/editorial/desk";
import { inTrial, day } from "@/lib/editorial/core";
export const maxDuration = 60;
const headers = {
  "Cache-Control": "private, no-store",
  "X-Robots-Tag": "noindex",
};
async function handle(request: Request) {
  const fail = (message: string, status = 503) =>
    Response.json({ message }, { status, headers });
  try {
    if (!(await admin(request)))
      return fail("Hãy đăng nhập CMS bằng tài khoản quản trị.", 403);
    const body =
      request.method === "POST"
        ? command.safeParse(await request.json())
        : null;
    if (body && !body.success)
      return fail(
        "Kiểm tra tiêu đề, mô tả, nội dung và xác nhận nguồn trước khi đăng.",
        400,
      );
    const desk = body?.success ? await update(body.data) : await view();
    if (body?.success && body.data.action === "publish")
      revalidateTag("technology", { expire: 0 });
    return Response.json(
      { ...desk, active: inTrial(Date.now()), today: day(Date.now()) },
      { headers },
    );
  } catch (e) {
    return fail(
      e instanceof DeskError
        ? e.message
        : "Không lấy được dữ liệu. Vui lòng thử lại.",
    );
  }
}
export const GET = handle;
export const POST = handle;
