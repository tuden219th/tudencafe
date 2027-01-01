import CmsAdminGuard from "@/components/auth/CmsAdminGuard";
import Board from "./Board";
export const metadata = {
  title: "Duyệt bài công nghệ",
  robots: { index: false, follow: false },
};
export default function Page() {
  return (
    <CmsAdminGuard>
      <Board />
    </CmsAdminGuard>
  );
}
