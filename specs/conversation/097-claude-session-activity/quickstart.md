# Quickstart — Kiểm tra hoạt động phiên Claude

1. Chạy `pnpm --dir sidecar test`, `pnpm test`, `pnpm build` và `cargo test --manifest-path src-tauri/Cargo.toml`.
2. Mở phiên Claude trong Herdsman. Gửi tác vụ nhiều bước có lệnh chậm, yêu cầu theo dõi việc và hai subagent nếu model có hỗ trợ.
3. So sánh tiến độ công cụ, danh sách việc và trạng thái subagent với phiên CLI có cùng model và cấu hình. Kiểm tra xem được phần suy nghĩ khi Claude cung cấp, mở kế hoạch và xem chi tiết bằng bàn phím.
4. Trong lúc có hoạt động, đóng giao diện và mở lại cùng phiên. Kiểm tra trạng thái đã ghi và việc nền tiếp tục cập nhật đúng mục. Đổi theme sáng/tối để kiểm tra nhãn, dấu focus và độ tương phản.
5. Dùng fixture trong kiểm thử tự động cho compaction, retry, hạn mức và lỗi để tái hiện có kiểm soát.

## Kết quả kiểm tra

- Kiểm tra trực tiếp với Claude Sonnet 4.6 đã tạo việc, xác nhận quyền, kết nối lại qua socket và nhận checklist hoàn tất.
- Chrome với backend giả lập đã hiển thị tiến độ, kết quả lỗi và số liệu lượt. Phím Enter mở chi tiết công việc. Nhãn trạng thái hiển thị ở cả chế độ sáng và tối.
