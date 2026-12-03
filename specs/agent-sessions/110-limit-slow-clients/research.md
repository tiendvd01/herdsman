# Research — RT-03

- **Đọc khung** — Kiểm tra byte trước khi giải mã. Đọc theo dòng không giới hạn có thể cấp phát theo toàn bộ dữ liệu đầu vào khi dấu xuống dòng chưa đến.
- **Ngân sách** — RT-02 cho phép mỗi bản ghi tới 8 MiB. Giới hạn phản hồi 16 MiB chừa chỗ cho sự kiện tạm thời và dữ liệu phiên. Lệnh dùng 32 MiB để chừa chỗ cho ảnh base64. Kiểm tra ranh giới theo kích thước đã mã hóa.
- **Áp lực ngược** — Node dùng số byte đang chờ ghi và tín hiệu drain. Rust giữ hàng đợi có sức chứa một phần tử. GUI xác nhận sau khi store áp dụng xong. Chỉ đo bộ đệm socket sẽ bỏ sót backlog giữa Rust và GUI.
- **Kết nối lại** — Phát lại bằng vị trí giao đã xác nhận trong cùng lần mở tab. Tab mới vẫn đọc từ đầu. Khi runtime không còn truy cập được, giữ đường đọc lịch sử đã có.
