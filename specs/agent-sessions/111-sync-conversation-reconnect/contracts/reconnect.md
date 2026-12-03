# Contract — RT-04

- Socket subscribe dùng `from_seq` từ cursor đã xác nhận. Mốc `live.last_seq` xác định điểm kết thúc replay.
- IPC `session_ack_events` mang session ID, delivery ID và `applied_seq`. Chỉ xác nhận lô khớp delivery ID.
- Bridge giữ prefix liên tục khi phát hiện khoảng trống. Sau khi GUI áp dụng prefix, bridge nối lại từ vị trí này.
- Bản ghi yêu cầu quyền trong lịch sử offline dùng loại `history_checkpoint`, với seq gốc và không có thông tin yêu cầu quyền.
