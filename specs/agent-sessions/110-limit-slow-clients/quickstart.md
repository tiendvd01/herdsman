# Quickstart — RT-03

Chạy `pnpm --dir sidecar test`, `cargo test --manifest-path src-tauri/Cargo.toml`, `pnpm test` và `pnpm typecheck`.

Trong bản macOS, mở một phiên Claude hoặc Codex có lịch sử dài và theo dõi phiên từ hai client. Tạm dừng việc đọc của một client trong lúc phát lại lịch sử rồi cho agent tạo thêm sự kiện. Client khỏe vẫn nhận sự kiện. Tiếp tục đọc và kiểm tra client chậm nhận bù lịch sử. Lặp lại khi đang stream và khi đóng/mở GUI. Giữ lại số đo thời gian phục hồi và bộ nhớ đỉnh, với 10.000 và 100.000 sự kiện tổng hợp.

## Kết quả trên macOS arm64

- Sidecar đạt 72/72 bài kiểm thử. Lượt chạy đầu có một timeout của Claude thật. Bài đó chạy riêng thành công và hai lượt sau của toàn bộ suite đều đạt.
- Rust đạt 84 unit tests và 5 integration tests. 4 bài có điều kiện chạy riêng vẫn được bỏ qua theo cấu hình repo. GUI đạt 405/405 unit tests và typecheck đạt.
- Build bằng `pnpm tauri build --bundles app`. Bốn contract tests RT-03 đạt khi chạy với source trong bundle. Dùng bản sao ký ad hoc có dữ liệu riêng để kiểm tra GUI bằng Echo qua `hc`. GUI đọc qua nhiều lô, rồi hiển thị cả sự kiện cũ và tin gửi trong lúc ứng dụng đóng khi mở lại cùng terminal.
- So sánh socket trước và sau thay đổi bằng 10.000 và 100.000 bản ghi tổng hợp cỡ 1 KiB. Bản trước vẫn giữ client ngừng đọc sau 5 giây và bài đo chủ động đóng nó. Bản mới tự đóng client chậm sau khoảng 5 giây, client khỏe nhận đủ lịch sử và sự kiện mới, rồi client đã ngắt đọc bù đủ khi nối lại.

| Sự kiện | RSS đỉnh trước | RSS đỉnh sau | Thời gian bài đo trước | Thời gian bài đo sau |
| ---: | ---: | ---: | ---: | ---: |
| 10.000 | 73,5 MiB | 73,1 MiB | 5,51 s | 5,24 s |
| 100.000 | 113,5 MiB | 114,0 MiB | 6,87 s | 6,01 s |

RSS đo toàn bộ tiến trình kiểm thử Node, gồm fixture và client nhận. Giới hạn hàng chờ ghi 16 MiB + 1 byte áp dụng riêng cho mỗi socket.
