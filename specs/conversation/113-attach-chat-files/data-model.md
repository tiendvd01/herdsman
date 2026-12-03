# Data Model

- Tệp nháp có tên, loại, nội dung và trạng thái xem trước nếu là ảnh.
- Tệp đã lưu thuộc một phiên, có ID ngẫu nhiên, tên hiển thị và nội dung trong thư mục phiên; ảnh giữ định dạng lưu trữ hiện có.
- Mục hàng chờ giữ metadata của mỗi tệp. Hủy mục chưa từng chuyển giao dọn bản sao. Mục chuyển giao thành công giữ bản sao cho lịch sử và agent.
- Event lịch sử giữ ảnh và tệp thường theo metadata. Event cũ vắng danh sách tệp vẫn hợp lệ.
