# Quickstart

1. Trong app desktop, thả ảnh, PDF, ZIP và tệp không đuôi từ Finder vào bản nháp. Thử lại với nút đính kèm.
2. Gỡ một mục và gửi kèm câu hỏi. Lặp lại ở Claude và Codex, yêu cầu agent đọc một tệp văn bản và so sánh dữ liệu của một tệp nhị phân.
3. Gửi khi agent đang bận. Xóa tệp nguồn sau khi tin vào hàng chờ, đóng/mở app và kiểm tra nội dung khi tin đi tiếp.
4. Thử thư mục, tệp quá 15 MiB và nhóm năm tệp có tổng 10 MB. Kiểm tra thông báo, danh sách tệp và thời gian hiển thị.
5. Chạy `pnpm typecheck`, `pnpm test`, `pnpm --dir sidecar test` và `cargo test --manifest-path src-tauri/Cargo.toml`.

## Kết quả xác minh

- Frontend và Rust đã chạy các bộ kiểm thử đầy đủ. Kiểm thử frontend xác nhận chọn tệp, kéo thả, gỡ theo từng mục trùng tên, giữ bản nháp khi gửi lỗi, xem ảnh và trạng thái tệp thất lạc.
- Hợp đồng sidecar xác nhận dữ liệu nhị phân và tệp rỗng giữ nguyên qua khởi động lại, cùng đường dẫn bản sao được truyền cho Codex.
- Cả Claude và Codex thật đã đọc và trả lại đúng nội dung của một tệp văn bản mẫu qua hàng chờ.
- Kéo từ Finder vào cửa sổ desktop và phép đo 10 MB trên desktop còn cần kiểm thử trực tiếp.
