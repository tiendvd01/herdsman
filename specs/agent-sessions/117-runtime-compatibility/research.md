# Research

- **RT-08** — Duy trì v1 để app mới nối với runtime đang chạy. Cập nhật tùy chọn chưa biết có thể bỏ qua theo vị trí; cập nhật bắt buộc chưa hiểu báo lỗi.
- **RT-09** — SDK Claude được ghim trong workspace. Phát hành dùng khóa pnpm, gói Codex theo phiên bản và checksum. Dùng suite contract cho các nhánh lỗi và smoke thật khi có phiên đăng nhập.
- **RT-10** — Duy trì chuỗi kết quả của phiên cũ. Thêm các phần có kiểu và tham chiếu khi vượt ngân sách inline.
- **RT-11** — Ghi mã và số đo đã chọn trước, hạn chế mang chuỗi do engine sinh ra vào log. Xuất từ cấu trúc cho phép.
- **RT-12** — SDK 0.3.335 có hợp đồng Plan mode, forkSession, file checkpoint/rewind, reconnectMcpServer và hook callback. Chọn fork, discovery và câu hỏi cho đợt này. Plan mode cần luồng xác nhận chuyển sang thực thi, rewind cần quản lý checkpoint và xác nhận phục hồi file, MCP reconnect cần quyền kiểm soát vòng đời kết nối, và hooks cần phạm vi cấu hình rõ ràng. Các luồng sau nằm ngoài phạm vi phát hành đã chọn.

## Kiểm tra Claude Agent SDK 0.3.335 trên macOS arm64

| Capability | Quan sát trên SDK đã cài | Quyết định |
| --- | --- | --- |
| Plan mode | `setPermissionMode('plan')` trả mode `plan` trên phiên streaming. | Hoãn đến khi có thao tác duyệt chuyển từ lập kế hoạch sang chạy. |
| Session fork | Smoke test Claude tạo phiên fork với ID khác, giữ được nội dung nguồn và policy hỏi quyền. | Giữ `/fork` cho Claude, ẩn gợi ý khi đang chạy hoặc còn prompt chờ. |
| Checkpoint/rewind | Với checkpointing bật, dry-run cho ID chưa tồn tại trả `canRewind: false`. Chưa xác nhận phục hồi file thật. | Hoãn thao tác hoàn tác và thiết kế xác nhận riêng. |
| MCP reconnect | Sau reconnect, MCP stdio thử nghiệm báo `connected`. SDK từ chối reconnect với server in-process thử nghiệm. | Hoãn đến khi có phạm vi hỗ trợ và thông báo theo loại server. |
| Hooks | Hook `UserPromptSubmit` được gọi và chặn prompt thử nghiệm. | Hoãn UI cấu hình hooks đến khi xác định quyền và nguồn cấu hình. |

Plan mode, MCP reconnect và dry-run được gọi trên phiên rỗng. Hook chặn lượt chạy trước lần gọi model. Các kiểm tra này xác nhận hành vi SDK để chốt phạm vi, còn smoke fork dùng engine thật.
