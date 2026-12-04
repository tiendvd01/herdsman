# Kiểm tra subagent

1. Chạy `pnpm typecheck`, `pnpm test`, `pnpm --dir sidecar test` và `cargo test --manifest-path src-tauri/Cargo.toml`.
2. Chạy app qua `pnpm tauri dev`. Tạo một subagent native trong phiên Codex, rồi lặp lại với Claude. Mở dòng subagent bằng bàn phím trong Chat và bảng Agents. Xác nhận trạng thái và output trong lúc chạy và sau khi chạy.
3. Trong phiên có hc, giao một việc qua `hc run --bg` cho agent tương tác. Xác nhận agent có mặt dưới đúng phiên cha. Chạy Bash `sleep 300` để kiểm tra lệnh shell thông thường vẫn là hoạt động Bash.
4. Chuyển phiên, ngắt kết nối và mở lại. Đối chiếu kết quả và trạng thái đã ghi nhận trong cả hai theme.
