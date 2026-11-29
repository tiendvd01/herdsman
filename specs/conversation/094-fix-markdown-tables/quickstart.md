# Kiểm tra bảng Markdown

1. Chạy `pnpm tauri dev` và mở Rich Conversation.
2. Dùng bảng hai cột có tiêu đề trái trống, nhãn Board, Malme, Solution, Code, Hồ sơ trong vault và mô tả phải dài có mã nội dòng, chữ đậm và liên kết. Kiểm tra các nhãn một từ trên một dòng, nhãn nhiều từ ngắt ở khoảng trắng và mô tả dài xuống dòng.
3. Thu hẹp khung với bảng trên và với bảng bốn cột có tên nhánh dài. Cuộn đến ô cuối, rồi mở rộng khung tới khi bảng vừa. Kiểm tra đoạn văn xung quanh và các liên kết.
4. Kiểm tra trong theme sáng và tối, khi agent đang trả lời và khi mở lại tin nhắn đã lưu. Đối chiếu [hợp đồng hiển thị](contracts/markdown-table.md).
5. Chạy `pnpm test` và `pnpm typecheck`.

## Kết quả kiểm tra

- Chromium và WKWebView trên macOS đạt với bảng hai cột có tiêu đề trống và bảng bốn cột có mã dài. Dùng HTML do chính thành phần Markdown tạo ở chế độ đang stream và đã hoàn tất, với bảng ở khung 720 px và 190 px, theme sáng và tối. Kiểm tra số dòng của nhãn, định dạng nội dòng, độ rộng, vị trí cuộn đến ô cuối và trạng thái sau khi mở rộng.
- `pnpm test` đạt 363 bài kiểm tra trong 54 tệp. `pnpm typecheck` đạt.
- Phép đo bố cục chạy trên bản mẫu trong trình duyệt. Luồng mở lại một phiên trong cửa sổ Herdsman được mô tả ở phần nghiệm thu trên.
