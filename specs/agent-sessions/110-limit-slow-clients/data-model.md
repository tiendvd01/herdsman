# Data Model — RT-03

- **Socket client** — Trạng thái hello, replay hoặc live, kích thước khung đầu vào, lượng byte chờ ghi và hạn chờ drain. Đóng và giải phóng từng client độc lập.
- **Lô GUI** — Mã xác nhận duy nhất cho lần giao, ID phiên và danh sách sự kiện. Mỗi phiên chờ xác nhận tối đa một lô.
- **Vị trí đọc** — Số thứ tự đã giao và được GUI xác nhận trong lần mở phiên hiện tại. Khởi tạo bằng 0. Sự kiện tạm thời không thay đổi vị trí.
