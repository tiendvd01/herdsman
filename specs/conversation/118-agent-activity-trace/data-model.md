# Data Model — Tóm tắt hoạt động agent

| Thực thể UI | Trường và quan hệ |
| --- | --- |
| Lượt | Phạm vi có thứ tự giữa các dấu mốc user/turn_end, có thể có tiền tố lịch sử thiếu user. Chứa lời nhắn, dấu mốc yêu cầu thao tác và nhóm hoạt động. Kết thúc có thể kèm cờ interrupted hoặc failed. |
| Dấu mốc yêu cầu | Khóa xuất phát từ sự kiện permission_request, vị trí theo thứ tự replay. Có thể tham chiếu request hoặc tool ID khi dữ liệu cung cấp. Dùng để ngắt đoạn, hàng tương tác vẫn do SessionView quản lý. |
| Nhóm | Khóa của bước hợp lệ đầu tiên, danh sách bước có thứ tự, số bước, dấu hiệu đang chạy/lỗi/dừng và cờ có lời đáp sau nhóm. |
| Bước | Khóa item, cộng vị trí block nếu item được tách. Loại, nhãn, trạng thái khả dụng, tham chiếu item/block và chi tiết hiện có. Bước tìm kiếm có thể tham chiếu các URL nguồn hợp lệ. |
| Trạng thái mở | Hai tập lựa chọn theo khóa nhóm và bước tại MessageList của phiên đang xem. Mục chưa có lựa chọn dùng mặc định theo trạng thái. |

## Ràng buộc và chuyển trạng thái

- Mỗi bước hợp lệ thuộc một nhóm. Nhóm không rỗng và không vượt qua lời nhắn, dấu mốc yêu cầu, thông báo hoặc kết thúc lượt. Delta cập nhật dữ liệu dưới khóa cũ.
- Trạng thái bước lấy từ tín hiệu riêng của bước. Một bước running hoặc pending thiếu kết quả ở lượt đã kết thúc được hiển thị là unknown, trừ khi có bằng chứng nó bị dừng. Kết quả đến muộn cập nhật bước tại vị trí cũ.
- Nhóm tự mở khi có bước đang chạy và chưa có phản hồi sau nhóm. Sau phản hồi hoặc kết thúc lượt, nhóm mặc định đóng. Lựa chọn thủ công ghi đè mặc định cho cả lần xem. Đóng nhóm giữ lựa chọn của từng bước.
- Các cấu trúc trên được dẫn xuất từ trạng thái hội thoại đã có. Session replay dựng lại nhóm và trạng thái thực thi. Trạng thái disclosure được khởi tạo lại khi rời phiên.
