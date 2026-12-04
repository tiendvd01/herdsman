# Research

- Ghim bản npm latest 0.3.335. Kiểm tra export và khởi tạo Query với Claude CLI.
- Gọi phương thức runtime askSideQuestion qua adapter. Giữ yêu cầu riêng khỏi prompt queue và các event của lượt chính. Phương án dựng lượt chat riêng sẽ phát sinh thao tác sao chép ngữ cảnh và quản lý vòng đời.
- Dùng forkSession với thư mục của phiên nguồn, sau đó dùng trình nhập transcript hiện có. Cách này giữ ID engine và hỗ trợ resume trực tiếp.
- Giữ phạm vi của spec. /fork tạo và mở tab mới cùng workspace, /btw tạm thời theo phiên.

## Kết quả smoke

SDK 0.3.335 và CLI 2.1.335 trả được đáp án từ lịch sử khi phiên chính đang stream và khi phiên fork đã resume. `askSideQuestion()` có ở runtime và chưa có trong khai báo kiểu công khai. Phản hồi của phương thức không cung cấp token usage riêng. Fork hoạt động ở cấp transcript và không gửi prompt.
