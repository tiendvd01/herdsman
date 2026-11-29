# UI Contract — PR Notifications

| Bề mặt | Thao tác hoặc trạng thái | Kết quả |
| --- | --- | --- |
| `Overview`, `Notifications` | Kích hoạt hàng hoặc điều khiển mở trong hàng | Mở đúng chi tiết PR trong Herdsman. Nếu đích chưa rõ, yêu cầu chọn project trước khi mở và đánh dấu đã đọc. |
| Chi tiết PR | Đang tải hoặc tải lỗi | Hiển thị trạng thái tương ứng trong app. |
| Chi tiết PR | `Open on GitHub` | Mở đúng PR trong trình duyệt. |
| Chi tiết PR | `Back to list` | Trở về tab xuất phát. |
| Hàng thông báo | Render hoặc đổi trạng thái đọc | Toàn khung dùng màu theo loại, biểu tượng phân biệt được ở thang xám và tên loại có trong nội dung đọc. Chip phân loại được bỏ khỏi hàng. Dấu đọc theo trạng thái hiện tại. |
| Toast PR | `View` | Dùng luồng chọn đích và mở chi tiết hiện có. Toast tiếp tục hiển thị chip phân loại. |
