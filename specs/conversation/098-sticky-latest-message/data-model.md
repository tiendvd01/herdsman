# Data Model: Tin nhắn gần nhất ở đầu hội thoại

- **Tin nhắn gốc** — Phần tử cuối có loại `user` trong danh sách của phiên đang mở. Xuất phát từ lịch sử hoặc tin mới đã thêm vào hội thoại. Thuộc tính dùng để xem trước gồm nội dung văn bản và số lượng ảnh.
- **Vị trí đọc** — Chỉ số hàng giao với mép trên, lấy từ phép đo và độ lệch cuộn của danh sách ảo. Hàng đứng trước chỉ số này đã cuộn lên trên vùng đọc.
- **Bản xem trước** — Hiển thị khi hàng gốc đứng trước hàng ở mép trên. Bấm nút sẽ đưa hàng gốc trở vào khung chat. Trạng thái được tính lại từ phiên đang mở, nội dung và phép đo hiện tại.
