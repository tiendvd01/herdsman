# Quickstart — RT-04

Chạy `pnpm test`, `pnpm typecheck`, `cargo test --manifest-path src-tauri/Cargo.toml` và `pnpm --dir sidecar test`.

Với Claude và Codex, ngắt luồng khi đang đọc lịch sử, đang chuyển sang live và đang nhận trực tiếp. Đối chiếu nội dung, số mục và trạng thái tại cùng một mốc với client theo dõi liên tục. Thử đóng GUI trong lúc lượt đang stream rồi mở lại sau khi lượt hoàn tất.

Dùng lịch sử tổng hợp 10.000 và 100.000 sự kiện. Đo thời gian từ kết nối lại đến mốc live ở socket và đến khi GUI bắt kịp trong app đóng gói. Dùng kết quả baseline trên máy mục tiêu để xác định ngưỡng GUI.

## Kết quả tự động

- Frontend đạt 406 bài kiểm thử và typecheck đạt.
- Rust đạt 84 unit tests và 5 integration tests. Bốn bài kiểm thử có điều kiện được bỏ qua theo cấu hình repo.
- Sidecar đạt 72 bài kiểm thử sau khi chạy lại. Lượt chạy đồng thời với build có ba bài hết thời gian chờ. Cả ba đều đạt ở lượt tiếp theo.

## Số đo trên macOS 26.7.1 arm64

Dùng bản macOS đóng gói với dữ liệu riêng và lịch sử tổng hợp khoảng 1 KiB mỗi sự kiện. Ngắt kết nối sau khi áp dụng nửa đầu. Đo từ lần subscribe lại đến khi sự kiện cuối đã ghi nhận ở bridge. Với RT-04, mốc này đi sau xác nhận của GUI. Đối chiếu cây trợ năng để xác nhận nội dung hoàn tất xuất hiện đúng một lần.

| Sự kiện | Baseline | RT-04 khi ngắt | RT-04 khi thiếu sự kiện | Ngưỡng |
| ---: | ---: | ---: | ---: | ---: |
| 10.000 | 305 ms | 163 ms | 176 ms | 1.000 ms |
| 100.000 | 1.730 ms | 601 ms | 665 ms | 5.000 ms |

Kiểm thử socket riêng đo từ lần subscribe lại đến mốc live. Kết quả ở lượt chạy cuối là 51 ms với 10.000 sự kiện và 449 ms với 100.000 sự kiện.

## Kiểm tra Claude và Codex

Với mỗi engine thật, mở bản macOS đóng gói và chạy một lượt ngắn từ sidecar đi kèm. Sau khi sidecar xác nhận tin nhắn người dùng, đóng GUI và giữ kết nối đối chiếu đến khi agent trả lời xong. Mở lại đúng phiên và xác nhận nội dung hoàn tất xuất hiện một lần, khớp với nội dung trên kết nối đối chiếu. Cả Claude và Codex đều đạt.
