# Quickstart

1. Chạy pnpm install, pnpm tauri dev và mở một phiên Claude.
2. Cho Claude một chi tiết dễ nhận biết, rồi hỏi chi tiết đó bằng /btw khi phiên rảnh và đang chạy. Đối chiếu câu trả lời, lịch sử chính, hàng chờ và trạng thái agent. Chuyển tab trong lúc chờ và xác nhận kết quả thuộc tab nguồn.
3. Sau khi phiên rảnh và hàng chờ trống, chạy /fork. Kiểm tra workspace, transcript, model và quyền. Gửi prompt riêng vào mỗi phiên rồi mở lại ứng dụng.
4. Chạy pnpm test, pnpm --dir sidecar test và cargo test --manifest-path src-tauri/Cargo.toml.
