# Phase 1 Data Model

| Thực thể | Dữ liệu hiện có | Quy tắc |
| --- | --- | --- |
| Thông báo | Repository, khóa sự kiện, số và tiêu đề PR, loại sự kiện, trạng thái đọc, thời điểm, project khả dụng | Loại hiển thị được suy ra từ sự kiện. Sự kiện chưa nhận biết dùng `Info`. Trạng thái đọc độc lập với màu loại. |
| Đích chi tiết | Tài khoản, project, repository, số PR và tiêu đề dự phòng | Một đích phải thuộc tài khoản và repository hiện tại. PR ngoài danh sách theo dõi vẫn có thể dùng tiêu đề thông báo trong lúc tải chi tiết. |

Khi có nhiều project phù hợp mà chưa có ưu tiên, hàng chuyển sang trạng thái chọn project. Sau khi xác định được đích, màn chi tiết xuất hiện và cơ chế đánh dấu đã đọc hiện có được gọi. Nếu tải lỗi, màn chi tiết hiển thị lỗi và vẫn cho quay lại. Thiết kế dùng các trường và trạng thái hiện có.
