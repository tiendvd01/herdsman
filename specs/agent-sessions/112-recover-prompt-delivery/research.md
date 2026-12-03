# Research — RT-05

- **Một đường ghi cho prompt Composer.** Hàng đợi hiện có sẵn ảnh riêng, mã đã ghi nhận và cơ chế replay. Giữ đường gửi trực tiếp cho lệnh compact.
- **Bằng chứng theo lượt.** Codex xác nhận từ App Server. Claude dùng mã tin nhắn xuất hiện trong phản hồi từ engine. Nếu runtime bị dừng hoặc engine kết thúc trước bằng chứng, chuyển sang chưa xác minh.
- **Gửi lại có xác nhận.** Mỗi lần gửi lại có mã mới, để phản hồi cũ không được tính cho lần mới. Lệnh nhắm vào đúng mục chưa xác minh ở đầu hàng đợi và chỉ có thể chuyển trạng thái một lần.
