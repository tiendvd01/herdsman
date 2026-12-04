# Session Lifecycle and Permission Contract

- `session_open` mở lịch sử và nối tới sidecar hiện có. `session_resume` chỉ khởi động khi xác minh chưa có terminal live sở hữu phiên.
- `shutdown` yêu cầu dừng. App báo thành công sau khi terminal đã kết thúc hoặc vắng mặt trong snapshot hc hợp lệ.
- `permission_response` nhận một quyết định theo ID. ID hết hiệu lực trả `unknown_request`. Event `permission_resolved` gỡ yêu cầu khỏi giao diện. Hủy hoặc dừng làm mất hiệu lực trước khi tiếp tục xử lý bất đồng bộ.
- Sau replay, `permission_snapshot` mang danh sách ID còn hiệu lực ở thời điểm chuyển sang live. Event này không tăng cursor và loại yêu cầu đã bị hủy nếu không ghi được event kết thúc. Quyết định Allow chỉ được chuyển cho engine sau khi ghi kết quả thành công.
