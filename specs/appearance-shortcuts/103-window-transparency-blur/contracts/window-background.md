# Window Background

> Tài liệu lịch sử. Tính năng đã được gỡ. Xem [trạng thái hiện tại](../spec.md).

`set_window_background_blur` nhận `strength` là phần trăm nguyên 0–100. Bên gọi gửi 0 khi không có transparency. macOS áp dụng vật liệu vào cửa sổ gọi lệnh trên luồng chính. Mức 0 hoặc Reduce Transparency gỡ vật liệu. Giá trị trả về cho biết trạng thái Reduce Transparency hiện tại.

`reduce-transparency-changed` phát giá trị boolean từ macOS khi tùy chọn trợ năng thay đổi.
