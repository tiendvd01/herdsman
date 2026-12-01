# Quickstart

1. Khởi động Herdsman với `pnpm tauri dev`. Mở phiên Claude và Codex mới.
2. Trong Claude, yêu cầu dùng AskUserQuestion để hỏi hai câu, một câu chọn nhiều. Chọn đáp án rồi gửi. Yêu cầu Claude nhắc lại đáp án đã nhận.
3. Trong Codex, yêu cầu dùng request_user_input để hỏi một câu có lựa chọn và một câu nhập tự do. Khi thẻ đang chờ, đóng rồi mở lại Herdsman. Gửi đáp án và kiểm tra Codex nhận đủ.
4. Kiểm tra bỏ qua câu hỏi, Stop và một yêu cầu duyệt lệnh hoặc sửa tệp.
5. Chạy `pnpm test`, `pnpm typecheck` và `pnpm --dir sidecar test`.
