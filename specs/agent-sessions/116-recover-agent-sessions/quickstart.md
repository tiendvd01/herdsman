# Validation Quickstart

1. Chạy `pnpm --dir sidecar test`, `cargo test --manifest-path src-tauri/Cargo.toml` và `pnpm test`.
2. Tạo app macOS bằng `pnpm build:bundle`. Chuẩn bị hc và tài khoản Claude/Codex cho app đóng gói.
3. Với từng engine, thoát Herdsman 10 phút khi có lượt đang chạy hoặc yêu cầu duyệt đang chờ. Mở lại và đối chiếu terminal, lịch sử và yêu cầu. Thử Allow và Deny trên các yêu cầu khác nhau.
4. Gửi hai yêu cầu Resume cho cùng phiên. Đối chiếu một terminal live bằng `hc events --json --label herdsman.session=<session-id>`.
5. Dừng phiên chủ động, rồi mô phỏng mất tiến trình ở một phiên khác. Mở lại hội thoại, kiểm tra trạng thái và chọn Resume. Xác nhận thông tin phiên và engine. Thử phản hồi quyền cũ sau khi hủy lượt, dừng và Resume.

## Kết quả nghiệm thu

- Bản macOS đóng gói kết nối lại đúng terminal Claude và Codex sau hơn 10 phút tắt app. Cả hai hiện yêu cầu đang chờ. Allow và Deny đã được xác minh qua giao diện trên từng engine. Phản hồi trùng bị từ chối.
- Giao diện xác nhận dừng Claude chủ động và mất Codex ngoài dự kiến. Resume tạo terminal mới và giữ ID hội thoại của engine. Ca Resume cạnh tranh đạt trong Rust integration test với hc thật.
- Sidecar đạt 82 test. Rust đạt 91 test và bỏ qua 4 test được đánh dấu sẵn. Vitest đạt 420 test và còn 5 lỗi về reasoning switcher, spacing và usage. Cùng 5 lỗi lặp lại trong bản sao kiểm thử dùng SessionView trước thay đổi.
