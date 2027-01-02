import { admin } from "@/lib/editorial/admin";
import { dailySeo } from "@/lib/seoStore";
export const maxDuration = 60;
const headers = { "Cache-Control": "private, no-store" };
async function handle(req: Request) {
  if (!(await admin(req))) return new Response(null, { status: 403, headers });
  try {
    return Response.json(await dailySeo(req.method === "POST"), { headers });
  } catch (e) {
    const reason = e instanceof Error ? e.message : "";
    return Response.json(
      {
        message:
          reason === "read"
            ? "Chưa đọc được bản tự động. Chọn “Đọc 28 ngày và phân tích bằng Google” bên dưới để xem trực tiếp."
            : reason.startsWith("search ")
              ? "Google trả về lỗi " +
                reason.slice(7) +
                ". Kiểm tra quyền Search Console."
              : reason.startsWith("authentication")
                ? "Chưa xác thực được tài khoản dịch vụ."
                : "Không thể cập nhật báo cáo. Hãy thử lại.",
      },
      { headers, status: 503 },
    );
  }
}
export { handle as GET, handle as POST };
