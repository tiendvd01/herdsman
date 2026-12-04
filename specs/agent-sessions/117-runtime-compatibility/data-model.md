# Data Model

- **Runtime hello** có phiên bản và danh tính engine. Cập nhật bền có số thứ tự tăng dần. Payload lỗi không được áp dụng như cập nhật hợp lệ.
- **Tool result** gắn với tool call. Chuỗi lịch sử vẫn đọc được. Kết quả có các phần theo thứ tự hoặc tham chiếu dưới thư mục riêng của phiên.
- **Diagnostic entry** gồm mã sự cố, thời gian, phạm vi phiên hoặc lượt và số đo phù hợp. Phiên và quyền do phía ứng dụng xác thực.
- **Usage availability** theo provider. Sau phản hồi thiếu hoặc lỗi, trạng thái không khả dụng cho đến khi có mẫu hợp lệ. Hội thoại dùng luồng độc lập.
- **Capability** được phân theo provider và điều kiện của phiên, gồm trạng thái của lệnh thực sự được app hỗ trợ.
