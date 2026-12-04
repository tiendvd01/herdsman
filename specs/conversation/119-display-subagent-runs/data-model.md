# Data model

- Lượt native dùng activity_id ổn định trong phạm vi phiên. agent_id liên kết bản ghi với worker, agent_tool_use_id liên kết công cụ giao việc khi có. Cập nhật vòng đời sửa mục tại vị trí ban đầu.
- Lượt qua hc dùng địa chỉ terminal trong cây của phiên cha, kèm trạng thái runtime và output có thể đọc. Chỉ gắn vào lượt Chat nếu có liên kết đã xác nhận.
- Khi mất nguồn dữ liệu, hiển thị trạng thái chưa xác định cho lượt đang chạy chưa thể xác minh. Giữ trạng thái cuối đã ghi nhận.
