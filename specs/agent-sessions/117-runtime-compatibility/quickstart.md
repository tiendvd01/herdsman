# Kiểm chứng P1

1. Chạy `pnpm install --frozen-lockfile`, `pnpm typecheck`, `pnpm test`, `pnpm --dir sidecar test`, `cargo test --manifest-path src-tauri/Cargo.toml`.
2. Trên bản đóng gói, kiểm tra kết nối v1, đóng và mở lại app khi agent đang stream, và tiếp tục duyệt yêu cầu đang chờ.
3. Đối chiếu fixture hợp đồng xuyên Node, Rust, TypeScript. Kiểm tra event tùy chọn mới, dữ liệu lỗi và phiên bản ngoài phạm vi.
4. Mở lượt có nhiều tool call, xem text, hình ảnh, dữ liệu có cấu trúc, mở nội dung lớn, và thử tham chiếu thuộc phiên khác.
5. Gây lỗi ghi, reconnect, backlog và recovery. Xuất báo cáo với dữ liệu đánh dấu và kiểm tra việc lọc, quyền đọc và hành vi hủy.
6. Xác nhận model/effort, usage lỗi và thiếu, interrupt, resume, fork, câu hỏi nhiều lựa chọn và slash command trên engine phù hợp. Chạy smoke riêng nếu cần tách tải build.
7. Đối chiếu cùng prompt trên bản trước và bản mới cho một lượt thường và một lần reconnect. Các thay đổi P1 phải tạo thêm 0 lời gọi engine và 0 token do Herdsman thêm vào prompt.

## Kết quả trên macOS arm64

- Cài dependency từ lockfile và thử triển khai sidecar hai lần. Nội dung package khớp nhau, metadata cài đặt ghi đường dẫn staging riêng.
- Frontend đạt 433 bài, Rust đạt 92 unit test và 5 integration test, 4 bài opt-in được bỏ qua theo cấu hình. TypeScript và build macOS đạt.
- 7 bài chạy Claude thật đạt, gồm streaming, permission, interrupt, fork và discovery. Trên bản đóng gói, Claude và Codex thật hoàn tất lượt trong lúc GUI đóng, rồi hiển thị câu trả lời từ cùng runtime sau khi mở lại.
- GUI bản đóng gói hiển thị lịch sử cũ, văn bản, hình ảnh, JSON, nội dung dự phòng và kết quả UTF-8 tải theo yêu cầu. Hủy hộp thoại xuất không tạo file. Thử lưu bản xuất với dữ liệu đánh dấu, file chứa sự cố được phép và không chứa chuỗi bí mật.
- Cùng prompt ngắn và bản engine đã khóa, số token đầu vào/đầu ra của Codex là 18.114/9 ở cả hai bản. Claude báo 21.307/147 ở mốc so sánh và 21.332/58 trên bản P1. Đây là một lượt mỗi bản, có biến động từ engine và ngữ cảnh cài đặt. Cả hai bản nhận một prompt và thực hiện một lượt mỗi provider. Reconnect đọc event đã lưu và không gửi thêm prompt vào engine.
- Sidecar đạt 80 bài trong bộ kiểm thử tuần tự. Sáu ca phụ thuộc Claude được chạy riêng với tài khoản thật. Ca reconnect Codex chờ tín hiệu kết thúc lượt trước khi gửi lượt kế tiếp và đạt ba lần chạy riêng liên tiếp.
