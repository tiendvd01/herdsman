# Quickstart — Kiểm tra liên kết tệp ngoài project

Chạy các kiểm tra từ thư mục repo.

```sh
pnpm test tests/unit/conversationFileLinks.test.tsx
pnpm typecheck
cargo test --manifest-path src-tauri/Cargo.toml project_files::tests
```

Để kiểm tra desktop, dùng `pnpm tauri dev` và một phiên đang hoạt động. Tạo một tệp cục bộ ngoài project có đường dẫn chứa `issue 292/solution-v4-draft.md` và đưa đường dẫn tuyệt đối vào tin nhắn dưới dạng mã nội dòng.

1. Thu hẹp khung chat. Dùng chuột và bàn phím mở liên kết dù đường dẫn xuống dòng. Tab Files mới cần mở đúng nội dung và ở chế độ chỉ đọc. Lặp lại trong theme sáng và tối.
2. Quay lại phiên và mở lại cùng đích từ tin nhắn lịch sử. Kiểm tra tab được dùng lại. Thử thêm đường dẫn dạng văn bản, đích Markdown và vị trí dòng/cột.
3. Xóa hoặc đổi tên một tệp sau khi thấy liên kết. Bấm liên kết và kiểm tra thông báo lỗi, vị trí đọc và tab hiện tại.
4. Thử đường dẫn tương đối trong worktree và đường dẫn đến thư mục. Đường dẫn tương đối trong worktree mở đúng bản của phiên. Thư mục giữ dạng văn bản.
5. Đóng và mở lại ứng dụng khi agent đang chạy. Kiểm tra agent tiếp tục chạy và hội thoại vẫn hiện.
6. Đo 20 lần mở tệp dưới 100 KB và kiểm tra ngưỡng trong SC-002. Kiểm tra SC-004 với năm người dùng thử.

## Kết quả kiểm tra

- Frontend đạt 363 test. Rust đạt 74 test thư viện và 5 test tích hợp, gồm kịch bản agent tiếp tục sau khi khởi động lại. Bốn test Rust có đánh dấu bỏ qua từ trước.
- Bản xem trước dùng dữ liệu mẫu xác nhận đường dẫn có khoảng trắng xuống dòng trong theme sáng và tối. Enter mở một tab chỉ đọc. Lần bấm chuột tiếp theo chọn lại cùng tab.
- Bài đo 20 lần trên app desktop và thử nghiệm với năm người dùng thuộc bước nghiệm thu.
