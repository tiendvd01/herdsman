# Data Model — RT-04

- **Sự kiện** — Cặp session và seq dương, liên tục. Giá trị seq rỗng là cập nhật tạm thời.
- **Cursor** — Số thứ tự cuối GUI đã áp dụng trên trạng thái hiện tại. Bắt đầu ở 0 khi dựng lại.
- **Lô** — Một lô chưa xác nhận trên mỗi phiên, đối chiếu bằng delivery ID. GUI xác nhận cursor sau khi áp dụng.
- **Đồng bộ** — Khoảng trống giữ lại prefix đã áp dụng. Thông báo được xóa khi đọc đến mốc live, hoặc khi hoàn tất đọc lịch sử offline.
