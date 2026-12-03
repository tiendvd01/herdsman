# Quickstart · Kiểm chứng AI Elements

Chạy từ repository root sau khi triển khai. Chuẩn bị môi trường Tauri macOS, tài khoản Claude và Codex đã hoạt động và một project thử nghiệm. Dùng cùng project và dữ liệu khi so sánh bản trước và sau.

```sh
pnpm install
pnpm typecheck
pnpm test
pnpm build
pnpm tauri dev
```

## Kiểm tra desktop

1. Với cả Claude và Codex, mở session cũ và một session mới trong theme sáng rồi tối. Đối chiếu bề mặt đang dùng với [UI contract](contracts/chat-ui.md) và xác nhận từng mục dùng đúng tổ hợp dự kiến ở các trạng thái có dữ liệu.
2. Trong một phản hồi dài, cuộn lên, mở ghim bằng bàn phím rồi dùng nút về cuối. Với lịch sử trên 5.000 tin, xác nhận ghim dẫn được tới hàng ngoài viewport và stream giữ đúng vị trí. Kiểm tra bảng, code copy, ảnh, file link, Mermaid, chart và fallback khi dữ liệu lỗi.
3. Tạo bản nháp kèm ảnh, mở rộng, kéo resize, thu gọn và kiểm tra caret và focus. Kiểm tra slash menu, Shift+Enter, Enter, lựa chọn model/effort và lỗi gửi.
4. Khi lượt đang chạy, xếp hai tin, thu gọn Queue, mở và hủy một tin. Bấm Stop, kiểm tra số tin và trạng thái tạm dừng, sau đó tiếp tục khi sẵn sàng. Xác nhận mỗi lần gửi chỉ tạo một lượt. Kiểm tra Tool và Reasoning nằm đúng thứ tự, mục hoàn tất thu gọn và lệnh đầy đủ đọc được.
5. Mở yêu cầu chạy lệnh hoặc chỉnh sửa, xem lệnh/diff trước khi Allow hoặc Deny. Với bộ câu hỏi, đi tới rồi quay lại sửa, thử chọn một/chọn nhiều, nhập riêng, xác nhận trường bí mật bị che, gửi một lần hoặc Skip. Đổi phiên khi đang chờ để kiểm tra đúng request.
6. Đóng app 10 phút khi một phiên đang chạy và một phiên đang chờ phản hồi. Mở lại, kiểm tra lịch sử, tiến độ, thứ tự hàng chờ và trạng thái thực tế. Xác nhận 0 lượt gửi trùng.
7. Đo mỗi bản 5 lần trên cùng máy và cùng lịch sử, từ khi mở phiên tới khi đọc và cuộn được. So sánh trung vị theo SC-003. Cho 5 người quen Herdsman thử tìm tin chờ, mở chi tiết lệnh và hoàn tất một yêu cầu. Ghi kết quả lần đầu theo SC-004.

## Kết quả kiểm tra frontend

- Chromium headless trên macOS arm64, fixture 5.100 tin từ sự kiện mô phỏng. Đo từ click mở hội thoại đến frame đầu có hàng hiển thị và vùng cuộn hoạt động, sau một lượt làm nóng mỗi bản.
- Mốc so sánh `44b3535` · 17,4 / 17,2 / 19,1 / 19,1 / 19,1 ms. Trung vị 19,1 ms.
- Sau thay đổi · 23,0 / 20,1 / 19,7 / 19,0 / 19,1 ms. Trung vị 19,7 ms, tăng khoảng 3,1%.
- Fixture Claude và Codex chạy ở cả theme sáng và tối, mỗi lần gắn 16 hàng vào DOM tại điểm kiểm tra. Xác nhận có ghim và nút về cuối, cuộn được về cuối, chuyển câu hỏi giữ đáp án và che trường bí mật.
- Kiểm chứng desktop bằng engine thật, trường hợp đóng app 10 phút và thử nghiệm với 5 người dùng còn mở ở T022.
