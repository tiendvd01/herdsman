# Conversation activity

- `activity_text` dùng cho thinking, plan và checklist. `activity_id` định danh mục. `delta` nối đoạn, `sections` chốt nội dung, `steps` cập nhật danh sách.
- `tool_update` gắn chuỗi tiến độ vào `tool_use_id`. `tool_result` và `shell_update` giữ luồng hiện có.
- `activity_status` cập nhật theo ID, với nhãn, trạng thái và chi tiết tùy dữ liệu. Một công việc có thể cập nhật sau `turn_end`.
- `session_notice` ghi thông báo hệ thống có nội dung hiển thị. `turn_end` thêm thời lượng và phạm vi chi phí khi có.
- Rust chuyển tiếp JSON. Frontend dùng số thứ tự hiện có để bỏ sự kiện đã phát lại. Lỗi hệ thống dùng thông điệp định sẵn khi dữ liệu SDK chỉ có mã hoặc chẩn đoán thô.
