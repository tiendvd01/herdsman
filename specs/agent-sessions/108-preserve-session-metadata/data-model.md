# Data Model — Metadata phiên

| Dữ liệu | Trường và quan hệ | Quy tắc |
| --- | --- | --- |
| Phiên Herdsman | `sessions.id`, `workspace_id`, `engine`, `engine_session_id` | Một phiên thuộc một workspace và một engine. ID engine có thể chưa được lưu vào row khi GUI đóng. |
| Snapshot `sessions/<id>/meta.json` | `engine_session_id`, `engine`, `cwd`, `permission_mode`, `model`, `inherited_model` | JSON object. Kiểm tra kiểu và giá trị các trường đã biết khi có mặt. Chấp nhận bản legacy chỉ có ID và bản trước lượt đầu thiếu ID. Giữ ý nghĩa `model: null` và các trường ngoài phần patch. |
| Bằng chứng nhận diện | Snapshot đã commit, session row, event `engine_session` hợp lệ của đúng thư mục phiên | ID engine phải là chuỗi có nội dung, đúng agent và nhất quán với bằng chứng đáng tin cậy. Chỉ dùng event log để đọc bằng chứng, giữ nguyên log và cursor. |
| Dấu vết đã khởi tạo | Ghi nhận Herdsman từng bắt đầu khởi tạo phiên trước khi engine có thể tạo ID | Phân biệt lần khởi tạo dang dở với phiên mới. Kiểm tra các dấu vết sẵn có cho phiên legacy. |
| Snapshot đang ghi | Tệp tạm riêng nằm cùng thư mục với snapshot | Trở thành bản chính khi đổi tên thành công. Tệp tạm còn sót là dấu vết lần ghi dang dở, không dùng làm snapshot. |

## Chuyển trạng thái

- **Mới** → khởi tạo snapshot trước khi engine nhận công việc.
- **Hợp lệ** → cập nhật thành snapshot đầy đủ mới sau commit. Khi ghi lỗi, snapshot đã commit vẫn là bản đọc được.
- **Thiếu hoặc hỏng, có ID đã xác minh** → chuẩn bị snapshot phục hồi từ nguồn đáng tin cậy. Giữ lại bản hỏng trước khi thay thế. Resume khi commit thành công.
- **Thiếu hoặc hỏng, chưa xác minh được** → cần phục hồi, giữ dữ liệu và chờ retry cùng phiên.
- **Lỗi đọc hoặc lỗi ghi khi phục hồi** → báo lỗi lưu trữ và giữ dữ liệu cho lần retry.
