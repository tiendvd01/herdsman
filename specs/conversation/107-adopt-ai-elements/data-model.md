# Data Model · Hội thoại AI Elements

| Thực thể | Dữ liệu và quan hệ | Trạng thái và quy tắc |
| --- | --- | --- |
| Phiên | ID phiên, engine, model/mức suy luận nếu có, lượt chat, hàng chờ và yêu cầu chờ | Tiếp tục đọc projection từ sự kiện chuẩn hóa. View đổi phiên phải dùng dữ liệu của phiên đích. |
| Lượt hội thoại | Lời nhắn, ảnh, phần phản hồi, hoạt động theo thứ tự và trạng thái của chính lượt | Phản hồi cập nhật khi stream. Hoạt động hoàn tất mặc định thu gọn, thao tác mở xem chi tiết chỉ đổi view. |
| Tin chờ | ID tin, phiên, thứ tự, văn bản, ảnh và mức suy luận tại lần gửi nếu có | Chờ → chuyển giao khi phiên đủ điều kiện, hoặc hủy trước chuyển giao. Stop/lỗi giữ quy tắc tạm dừng hiện có. Trạng thái thu gọn Queue thuộc view. |
| Yêu cầu phản hồi | ID phiên và request, chi tiết quyền hoặc danh sách câu hỏi theo thứ tự | Chờ → gửi quyết định → giải quyết. Lỗi gửi cho phép thử lại với nội dung đã nhập. |
| Nháp Questionnaire | Theo request và ID câu hỏi, đáp án chọn hoặc câu trả lời riêng và câu đang hiển thị | Quay lại để sửa. Chỉ gửi bộ hợp lệ. Giữ trường bí mật trong state ngắn hạn và che khi nhập. |

Dữ liệu phiên, lịch sử, yêu cầu và hàng chờ dùng định dạng hiện có. Trạng thái mới của view được đặt lại khi request kết thúc hoặc khi view của phiên bị tháo.
