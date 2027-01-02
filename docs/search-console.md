# Theo dõi tìm kiếm cho Từ Đến

Mở [/admin/seo](https://tudencafe.com/admin/seo) bằng tài khoản quản trị. Có thể dùng báo cáo CSV khi chưa kết nối API. Chọn báo cáo Hiệu suất của đúng trang web, loại tìm kiếm Web, 28 ngày gần nhất, xuất CSV và giải nén. Chọn tệp Truy vấn hoặc Queries. CMS chỉ đọc trên trình duyệt.

## Xác minh và kết nối

1. Vào [Google Search Console](https://search.google.com/search-console/) và kiểm tra thuộc tính https://tudencafe.com/ hoặc miền tudencafe.com. Nếu chưa xác minh thuộc tính tiền tố URL, có thể chọn thẻ HTML, đặt phần content của thẻ trong biến GOOGLE_SITE_VERIFICATION trên Vercel và triển khai lại. Không thay bản ghi DNS đã có.
2. Trong mục Sơ đồ trang web, kiểm tra hoặc gửi [sitemap.xml](https://tudencafe.com/sitemap.xml). Kiểm tra URL của trang chủ, thực đơn và một bài mới qua công cụ Kiểm tra URL.
3. Để kết nối trực tiếp, bật Google Search Console API trong dự án Google Cloud do chủ quán quản lý. Cấu hình Google Auth Platform, dùng ứng dụng Web với JavaScript origin https://tudencafe.com và phạm vi https://www.googleapis.com/auth/webmasters.readonly. Khi ở chế độ thử nghiệm, thêm đúng tài khoản quản trị vào danh sách người thử nghiệm.
4. Đặt mã client công khai trong NEXT_PUBLIC_GSC_CLIENT_ID trên Vercel Production và triển khai lại. Không đưa client secret vào website. Vào SEO, chọn Đọc 28 ngày và cấp quyền đọc. Mã truy cập chỉ dùng trong phiên yêu cầu tại trình duyệt.
5. Dữ liệu lấy theo ngày Thái Bình Dương, lùi ba ngày để hạn chế dữ liệu chưa ổn định. Tối đa 1.000 truy vấn. Khi đối chiếu với Search Console, dùng cùng thời gian và lọc đúng host. Tổng các dòng truy vấn có thể thiếu truy vấn ẩn danh.

## Đánh giá hằng tuần

- Theo dõi lượt nhấp, lượt hiển thị, CTR và vị trí của từng nhóm. Đối chiếu 28 ngày trước đó trong Search Console. Tránh kết luận từ ngày lẻ.
- Với nhóm địa phương, đối chiếu tên quán, địa chỉ, giờ, số liên hệ, website và liên kết /menu trong Hồ sơ doanh nghiệp. Xem lượt gọi và chỉ đường riêng trong báo cáo Hiệu suất của hồ sơ.
- Với nhóm đồ uống, đối chiếu /menu và /coffee. Nhóm công nghệ dùng /congnghe và các bài hướng dẫn. Nhóm tiện ích dùng các trang thời tiết, tỷ giá và lịch. Mở tab Trang của từng truy vấn trước khi sửa bài.
- Bộ lọc vị trí 4–15 với ít nhất 20 lượt hiển thị là gợi ý biên tập. Kiểm tra độ phù hợp của câu trả lời, độ mới, nguồn, tiêu đề và liên kết nội bộ trước khi tạo bài khác cùng chủ đề.
