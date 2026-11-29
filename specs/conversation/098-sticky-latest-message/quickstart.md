# Quickstart: Kiểm thử tin nhắn gần nhất

## Kiểm tra tự động

Chạy `pnpm test` và `pnpm typecheck` từ repo root.

## Kiểm tra trong app

1. Chạy `pnpm tauri dev` và mở một phiên Codex và một phiên Claude.
2. Gửi một yêu cầu đủ dài trong mỗi phiên. Yêu cầu agent trả lời nhiều đoạn để có thể cuộn qua toàn bộ yêu cầu.
3. Xác nhận bản xem trước xuất hiện khi yêu cầu ra hẳn khỏi mép trên và vẫn hiện khi tiếp tục đọc. Cuộn lên lại để kiểm tra mép hiển thị, sau đó dùng chuột ở một phiên và Enter hoặc Space ở phiên kia để quay về tin gốc.
4. Đổi phiên khi bản xem trước đang hiện. Gửi tin mới, đổi chiều cao cửa sổ và kiểm tra chế độ tự theo dõi phần trả lời so với trạng thái đã cuộn lên xem lịch sử.
5. Thử phiên trống, tin chỉ có ảnh và tin nhiều dòng. Quan sát bản xem trước và vòng focus trong cả theme sáng lẫn tối.

Xem [hợp đồng giao diện](contracts/sticky-message.md) để đối chiếu từng trạng thái.
