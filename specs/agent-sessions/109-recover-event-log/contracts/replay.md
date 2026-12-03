# Hợp đồng replay

- Sau `hello`, gửi `{"cmd":"subscribe","from_seq":0}` hoặc cursor của event cuối đã nhận. Mỗi event trả về là một frame NDJSON cũ.
- Frame `live` với `last_seq` báo đã đọc tới cuối hiện có. Sau đó nhận sự kiện trực tiếp trên cùng kết nối.
- Khi gặp lỗi, trả frame `error` có `replay: true`, mã, thông điệp và `last_seq` của phần đã gửi. Kết nối đó chưa vào live.
- Lịch sử mở từ đĩa phát các lô qua `session:events`. Nếu lỗi, phần đã đọc được phát trước thông báo lỗi.
