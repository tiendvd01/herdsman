# Kiểm chứng RT-02

Cần Node >=20, pnpm và Rust. Kiểm tra bản đóng gói cần macOS, hc và phiên thử Claude/Codex đã tạo từ bản trước.

1. Chạy `pnpm --dir sidecar test` để kiểm tra cắt đuôi, ghi tiếp, cursor, lỗi giữa log và resume qua fixture.
2. Chạy `cargo test --manifest-path src-tauri/Cargo.toml` và `pnpm test` để kiểm tra đường hiển thị và trạng thái lỗi.
3. Với bản đóng gói, mở và resume một phiên cũ của mỗi engine, tạo sự kiện mới, đóng rồi mở lại. Xác nhận đúng phiên, lịch sử cũ và sự kiện mới.

## Kết quả kiểm chứng

- Máy phát triển macOS, Node 24.11.0. Đo heap với `--expose-gc`, chạy GC trước mỗi lượt, đọc tuần tự và lấy mẫu sau mỗi 100 sự kiện. Nhật ký 10.000 sự kiện mất 10 ms và tăng heap đỉnh 1,1 MiB. Nhật ký 100.000 sự kiện mất 71 ms và tăng heap đỉnh 2,0 MiB. Cả hai chuỗi số thứ tự khớp mẫu đầu vào.
- `pnpm tauri build --bundles app` tạo `src-tauri/target/release/bundle/macos/Herdsman.app`. Kiểm chứng qua socket dùng sidecar bắt đầu phiên trên mã nguồn commit trước, dừng tiến trình, thêm bản ghi cuối bị cắt, rồi chạy sidecar từ bundle. Claude và Codex thật đều giữ đúng danh tính phiên, đọc lại toàn bộ tiền tố hợp lệ, hoàn tất lượt mới và phát lại lượt đó từ cursor cũ.
- Đường GUI của bản đóng gói còn cần kiểm tra thao tác thủ công. Đường đọc từ đĩa và tích hợp hc đã qua Rust tests.
