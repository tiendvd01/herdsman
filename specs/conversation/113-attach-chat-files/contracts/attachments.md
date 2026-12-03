# Attachment Contract

- Lệnh `queue_prompt_with_files` nhận `files`, mỗi mục có `name` và `data_b64`. `images` giữ định dạng hiện có và hỗ trợ `name` tùy chọn.
- Mục hàng chờ dùng `attachments` theo thứ tự ảnh rồi tệp thường. Tệp thường có `kind: "file"`, `name` và `attachment_id`.
- Event `user_message` giữ `images`, thêm `files` khi có tệp thường. Nội dung tin trong lịch sử giữ nguyên.
- Lệnh kiểm tra tệp nhận ID phiên và ID đính kèm, trả về trạng thái khả dụng.
