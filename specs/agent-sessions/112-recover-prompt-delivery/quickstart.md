# Quickstart — RT-05

1. Chạy `pnpm --dir sidecar test` để kiểm tra mất kết nối khi chưa nhận phản hồi, restart trong lúc bàn giao và đọc lại ảnh từ mục phục hồi.
2. Chạy `pnpm test` để kiểm tra Composer giữ mã trên lần gửi lại và chỉ gọi retry khi xác nhận.
3. Trên bản macOS đóng gói, gửi prompt có ảnh khi lượt trước đang chạy, mở lại GUI rồi dừng và mở lại runtime. Xác minh mục chờ còn ảnh và mục chưa xác minh chặn tiếp tục. Chọn Retry, đọc cảnh báo và kiểm tra cả Cancel lẫn Retry message.


## Kết quả kiểm chứng

- Bản macOS đóng gói khôi phục hàng đợi đã chuẩn bị ở ranh giới bàn giao. Kiểm tra trên phiên Claude và Codex riêng, với một mục chưa xác minh và một mục chờ có ảnh. Hủy xác nhận giữ hai mục. Sau khi xác nhận, mỗi engine chạy đúng lượt gửi lại với mã mới rồi chạy mục chờ với mã ảnh gốc.
- Sau khi đóng và mở lại bản đóng gói, Codex vẫn hiển thị hai trạng thái và mở được ảnh. Gửi prompt mới từ GUI ghi nhận mục chờ trước khi log nhận tin của Codex.
- Contract test dừng tiến trình Codex fixture sau khi nhận yêu cầu bắt đầu lượt và trước khi trả lời. Restart giữ mục chưa xác minh. Gửi lại cùng mã không chạy lượt. Xác nhận gửi lại mới tạo lượt mới.
- Bộ kiểm thử đạt 407 frontend, 76 sidecar gồm smoke Claude thật và 89 Rust với 4 bài đo hiệu năng được cấu hình bỏ qua. Typecheck, build frontend và build macOS đều thành công.
