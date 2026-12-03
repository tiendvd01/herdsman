# Prompt queue contract — RT-05

- `queue_prompt` nhận UUID `id`, `text`, `images` và mức suy luận tùy chọn. Sau khi hàng đợi xác nhận một mã, gửi lại cùng mã trả thành công mà không tạo mục mới.
- `retry_queued_prompt` nhận `id` của mục chưa xác minh ở đầu hàng đợi. Chỉ chấp nhận khi agent sẵn sàng. Lệnh chuyển mục sang lần gửi mới tại cùng vị trí.
- `resume_prompt_queue` chỉ tiếp tục mục đầu đang chờ. `prompt_queue` phản ánh trạng thái và ảnh. Lỗi lưu trả lỗi rõ ràng và mục đã ghi nhận được đối chiếu khi mở lại.
- GUI hiển thị `Delivery unconfirmed` và cảnh báo tác động của công cụ có thể lặp trước khi gọi retry.
