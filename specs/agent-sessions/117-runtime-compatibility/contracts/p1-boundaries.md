# Hợp đồng ranh giới P1

- Runtime cũ và app mới dùng v1. Lỗi phiên bản hoặc payload bắt buộc được báo rõ. Payload tùy chọn chưa biết không phá vị trí đọc bù.
- Kết quả tool giữ chuỗi tương thích, nội dung có kiểu và định danh tool. Payload lớn chỉ truy cập theo phiên và trong giới hạn từng lần đọc.
- Xuất chẩn đoán là thao tác chủ động. Đầu ra chỉ bao gồm các trường được phép, bỏ nội dung suy ra từ prompt, credential và cấu hình MCP.
- Usage lỗi hoặc thiếu hiển thị không khả dụng. Lỗi probe không truyền vào luồng gửi prompt.

## Chẩn đoán theo phiên

Nút **Export diagnostics** mở hộp thoại lưu, ghi JSON phiên bản 1 khi người dùng chọn tên tệp mới. Hủy hộp thoại không tạo tệp. Báo cáo gồm ID phiên đã được tra trong dữ liệu Herdsman và mẫu gần nhất của mỗi loại, sắp theo thời điểm. Mỗi mẫu chỉ có mã sự cố, thời điểm UTC tính bằng mili giây từ Unix epoch và một giá trị số.

| Loại mẫu | Ý nghĩa của giá trị |
| --- | --- |
| Kết nối, đọc bù, lỗi ghi và phục hồi lịch sử | Số thứ tự sự kiện làm mốc |
| Ngắt client có backlog | Số byte chờ tại thời điểm quyết định ngắt, gồm frame mới nếu vượt giới hạn |
| Phục hồi hàng đợi prompt | Số mục còn trong hàng đợi |
| Lỗi khởi động hoặc nạp MCP | 0 |

Socket thuộc tài khoản hệ điều hành đang chạy app. Thư mục socket có quyền `0700` và socket mới có quyền `0600`. Tệp chuyển cấu hình MCP dùng quyền `0600`, bị xóa trước khi nội dung được đọc lúc khởi động, và hết hạn sau 15 phút. Lần mở app sau dọn tệp chuyển và tệp ghi dở quá hạn. Bản xuất không đọc nhật ký hội thoại hoặc cấu hình MCP.

## Kết quả tool

Kết quả giữ trường văn bản tương thích với lịch sử cũ. Kết quả có kiểu được đính kèm trực tiếp trong ngân sách 32 KiB hoặc lưu theo phiên. Nội dung lưu riêng có giới hạn 8 MiB và được đọc theo yêu cầu theo khối tối đa 128 KiB. Kết quả vượt giới hạn hoặc không còn truy cập được vẫn giữ bản xem trước nếu có.
