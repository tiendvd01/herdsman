# Flow-control contract

- NDJSON version 1 giữ nguyên định dạng. Giới hạn frame tính trên byte UTF-8 trước LF, 32 MiB phía nhận lệnh và 16 MiB phía nhận phản hồi hoặc sự kiện. Dữ liệu chờ ghi của một socket giới hạn 16 MiB + 1 byte. Socket đang chịu áp lực ghi được đóng nếu quá 5 giây không drain. Nếu có hơn tám lệnh đang xử lý trên cùng socket, server đóng socket đó.
- `session:events` mang trường `delivery_id` cho lô cần xác nhận. GUI gọi `session_ack_events` với ID phiên và mã giao sau khi áp dụng lô. Mã cũ hoặc sai phiên không giải phóng lô mới.
- EOF kết thúc kết nối hiện tại. Nếu runtime còn chạy, bridge mở kết nối mới và subscribe từ số thứ tự đã xác nhận.
