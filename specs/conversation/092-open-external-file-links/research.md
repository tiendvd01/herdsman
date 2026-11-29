# Research — Mở tệp ngoài project

- **Quyết định** — Bật khả năng mở tệp ngoài workspace cho đường dẫn tuyệt đối trong nội dung tin nhắn. Truyền tùy chọn qua cả kiểm tra đích lẫn thao tác mở.
- **Lý do** — Cả hai thao tác đang dùng quy tắc chỉ cho đích trong workspace. Bộ phân tích Markdown đã giữ nguyên đường dẫn có khoảng trắng trong mã nội dòng và giải mã đích liên kết Markdown.
- **Phương án đã xem xét** — Mở mọi đường dẫn ngoài workspace ở lớp dùng chung sẽ thay đổi cả thẻ công cụ. Mở ngay bằng trình đọc tuyệt đối sẽ mất cách phân giải và chọn tab hiện có cho đường dẫn tuyệt đối trong workspace.
- **Quyết định** — Dùng đích tuyệt đối đã phân giải cho tab ngoài workspace và giữ chế độ chỉ đọc hiện có. Việc kiểm tra sự tồn tại chỉ cần metadata. Việc đọc dùng kiểm tra loại tệp và giới hạn byte của Files.
