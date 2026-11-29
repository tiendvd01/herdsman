# File Link Contract

- Tin nhắn Rich Conversation kích hoạt đường dẫn tuyệt đối qua cùng luồng mở tệp hiện có. Mã nội dòng và đích liên kết Markdown giữ khoảng trắng. Một liên kết xuống dòng vẫn là một điều khiển nhận tiêu điểm.
- Hai lệnh Tauri `session_file_exists` và `session_file_read` nhận `sessionId`, `path` và boolean tùy chọn `allowExternal` mặc định false. Đường dẫn tương đối vẫn bị giới hạn trong thư mục làm việc của phiên. Thẻ công cụ dùng mặc định.
- Lệnh kiểm tra trả boolean theo đích tệp thường. Lệnh đọc trả `{ projectId, path, document }`. Tệp ngoài workspace trả đường dẫn tuyệt đối đã phân giải và `document.writable: false`.
- Lỗi đọc dùng kiểu lỗi đã có. Hội thoại thông báo lỗi bằng tiếng Anh và giữ tab hiện tại. URL web và khối mã nhiều dòng giữ hành vi hiện có.
