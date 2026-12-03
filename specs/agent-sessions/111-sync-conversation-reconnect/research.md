# Research — RT-04

- RT-02 đánh số từ 1 theo từng phiên. Bridge hiện lấy số lớn nhất trong lô, do đó có thể nhảy qua khoảng trống. Chọn kiểm tra prefix liên tục và đối chiếu ACK từ GUI.
- Sidecar đã chuyển sang live đồng bộ với lần kiểm tra EOF trên cùng vòng lặp. Giữ đường truyền này và kiểm tra mốc live để phát hiện phần cuối bị thiếu.
- Trình đọc offline ẩn permission request. Gửi một sự kiện giữ vị trí đã lược bỏ nội dung để bảo toàn chuỗi và tránh dựng hộp duyệt quyền offline.
- Thay cho bộ đệm giữ sự kiện vượt khoảng trống, đóng kết nối và đọc lại từ lịch sử. Cách này dùng giới hạn chờ của RT-03.
