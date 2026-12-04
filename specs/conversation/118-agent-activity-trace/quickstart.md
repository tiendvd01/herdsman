# Quickstart — Kiểm tra tóm tắt hoạt động agent

## Chuẩn bị

Cài dependencies bằng `pnpm install`. Dùng môi trường Tauri đã cấu hình `hc` và quyền truy cập Claude/Codex. Mở một workspace thử nghiệm có tệp văn bản có thể đọc và sửa, rồi chạy `pnpm tauri dev`.

## Kiểm tra tự động sau triển khai

Chạy `pnpm typecheck`, `pnpm test` và `pnpm build`. Dùng fixture sự kiện chuẩn hoá để kiểm tra các luồng deterministic như delta, lỗi, kết quả đến muộn, stream rồi commit, yêu cầu đã xử lý và replay. Các bài kiểm tra cần bao phủ cả nút nhảy về tin nhắn người dùng lẫn khôi phục lựa chọn khi hàng bị unmount.

## Kiểm tra trên desktop

1. **Tiến độ và ranh giới (SC-001)** — Với mỗi engine, yêu cầu agent đọc một tệp rồi thử đọc một đường dẫn không tồn tại, báo tiến độ và tiếp tục sau lời báo. Kiểm tra dòng tóm tắt và trạng thái qua lúc đang chạy, lỗi và bắt đầu trả lời. Nếu engine không tạo đúng thứ tự mong muốn, dùng fixture sự kiện của bài kiểm tra.
2. **Replay (SC-002)** — Theo dõi kịch bản có ít nhất 10 bước và lời nhắn xen giữa. So sánh số bước, thứ tự, ranh giới và trạng thái giữa lượt chạy liên tục, kết nối lại và mở lại phiên. Thử đóng app 10 phút giữa lượt, sau đó mở lại và đối chiếu tiến độ cùng terminal của agent.
3. **Chi tiết và bàn phím (SC-003)** — Từ nhóm đã đóng, dùng Tab và Enter hoặc Space để mở nhóm và một bước. Thử đóng rồi mở lại nhóm và cuộn ra khỏi viewport rồi trở về. Kiểm tra lệnh, output và liên kết, focus và nhãn trong theme sáng, tối và ở thang xám.
4. **Điều khiển (SC-004)** — Với nhóm đóng, duyệt một yêu cầu chỉnh sửa sau khi xem diff, trả lời câu hỏi agent và dừng một lượt khác. Thử đóng app khi có yêu cầu quyền rồi mở lại. Yêu cầu vẫn chờ quyết định. Kiểm tra Mermaid/chart ở một phản hồi riêng.
5. **Transcript dài** — Với fixture trên 5.000 tin nhắn, cuộn, mở nhóm, chạy stream ở cuối và dùng nút nhảy đến tin nhắn người dùng. Kiểm tra UI vẫn chỉ render các hàng cần thiết, nút nhảy đúng lời nhắn và cập nhật stream không render lại nội dung lịch sử đã ổn định.

Đối chiếu [hợp đồng UI](contracts/conversation-activity.md) và [quy tắc dữ liệu](data-model.md) khi ghi kết quả.
