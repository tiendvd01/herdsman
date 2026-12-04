# Implementation Plan — Tóm tắt hoạt động agent trong hội thoại

**Branch** · `master` | **Feature** · `118-agent-activity-trace` | **Date** · 2026-12-04 | **Spec** · [spec.md](spec.md)

## Summary

Thêm dòng tóm tắt mở rộng cho từng đoạn hoạt động Claude và Codex trong hội thoại Herdsman. Dùng bố cục Chain of Thought của shadcn với Trace hiện có, chiếu các nhóm từ dữ liệu hội thoại đã chuẩn hoá và tái sử dụng phần chi tiết theo từng bước. [Mẫu tham chiếu](https://ui.shadcn.com/docs/ai-elements/base/chain-of-thought)

## Technical Context

| Hạng mục | Quyết định |
| --- | --- |
| Language/Version | React và TypeScript theo phiên bản đã khoá của repo |
| Primary Dependencies | Zustand/Immer, TanStack Virtual, Trace và Badge của app, Lucide |
| Storage | Event log hiện có, store là bản dựng lại. Lựa chọn mở giữ trong MessageList khi đang xem phiên |
| Testing | Vitest, React Testing Library và kiểm tra Tauri với Claude/Codex |
| Target Platform | Tauri desktop, macOS trước |
| Project Type | Cải tiến frontend hội thoại desktop |
| Performance Goals | Giữ virtual scrolling trên 5.000 tin nhắn. Delta không dựng lại nội dung lịch sử đã ổn định. Đo lại chiều cao khi mở hoặc đóng |
| Constraints | Thứ tự từ replay, nội dung an toàn theo renderer hiện tại, theme sáng/tối, điều khiển dùng được bằng bàn phím |
| Scale/Scope | MessageList, renderer bước và dữ liệu UI trong session reducer. Dùng giao thức và kho dữ liệu hiện có |

## Constitution Check

| Nguyên tắc | Kiểm tra trước thiết kế | Đánh giá sau thiết kế |
| --- | --- | --- |
| I · Agent độc lập | Tính năng chạy tại frontend | Đạt. Khi app đóng, agent tiếp tục trong hc. Sau khi mở, replay dựng nhóm từ hoạt động khả dụng. |
| II · Dữ liệu hội thoại | Dùng thứ tự và khóa đã chuẩn hoá | Đạt. Dấu mốc yêu cầu và trạng thái hoàn tất tận dụng sự kiện sẵn có. Replay giữ nguyên lịch sử nguồn. |
| III · Quyền kiểm soát | Giữ thao tác tại SessionView | Đạt. Thẻ quyền, câu hỏi, Stop và nội dung duyệt tiếp tục dùng luồng hiện tại. Quickstart bao phủ mở lại khi chờ duyệt và kiểm tra diff. |
| IV · Hiển thị và hiệu năng | Giữ virtualizer và renderer hiện tại | Đạt ở thiết kế. Dùng key ổn định, đo lại chiều cao, cô lập delta và dùng đường mở file/web hiện tại. Kiểm tra transcript dài khi triển khai. |
| V · Tương thích engine | Dùng Item từ AgentEvent chuẩn hoá | Đạt. UI dùng chung giữa Claude và Codex. |
| VI · Giữ đơn giản | Tận dụng message list và session reducer | Đạt. Cấu trúc nhóm là dữ liệu dẫn xuất của view. |
| VII · Token | So sánh cùng prompt đọc tệp, chạy lệnh và trả lời trên mỗi engine | Đạt. Ước tính chênh lệch 0 token vào và 0 token ra. Cùng prompt, context và tool result đi qua cùng engine. Tóm tắt dựa trên số bước và trạng thái tại client. Khi review, đối chiếu số đường gọi engine và kiểm tra usage nếu thay đổi luồng yêu cầu. |
| Theme và tiếp cận | Tái sử dụng shadcn Trace, Badge và disclosure của Herdsman | Đạt ở thiết kế. Trạng thái lỗi dùng destructive, thông tin thường dùng muted foreground, focus dùng token ring. Dùng chữ và biểu tượng trạng thái, chevron thể hiện mở/đóng. Kiểm tra sáng, tối và thang xám. |

## Project Structure

### Documentation (this feature)

- [research.md](research.md) — quyết định thiết kế và phương án đã xem xét
- [data-model.md](data-model.md) — khóa, ranh giới, trạng thái và quy tắc replay
- [contracts/conversation-activity.md](contracts/conversation-activity.md) — hành vi quan sát được
- [quickstart.md](quickstart.md) — kiểm thử tự động và desktop

### Source Code (repository root)

- `src/stores/useSessionStore.ts` — Giữ dấu mốc từ permission_request và cờ hoàn tất activity đã có trong sự kiện. Thực thi cùng reducer cho live và replay.
- `src/components/conversation/MessageList.tsx` — Tạo hàng dẫn xuất với khóa ổn định, dùng chúng cho virtualizer và chỉ mục nút nhảy. Tính mặc định nhóm đang chạy từ trạng thái bước, stream top-level có văn bản và ranh giới lượt. Quản lý lựa chọn người dùng theo phiên.
- `src/components/conversation/ToolCard.tsx`, `Reasoning.tsx` và renderer hoạt động — Cho phép điều khiển disclosure từ nhóm khi cần và giữ render chi tiết, tệp, diff và output hiện có. Với nguồn tìm kiếm có định dạng xác định, dùng Badge và WebLink.
- `src/components/ui/trace.tsx` và `badge.tsx` — Dùng các primitive, token và slots hiện có để dựng phần tóm tắt.
- `tests/unit/` — Mở rộng kiểm thử session reducer, render, sticky message, file links, permission và question theo phần bị ảnh hưởng. Thêm coverage riêng cho grouping và replay khi test hiện có chưa bao phủ.

**Structure Decision** · Giữ phép chiếu nhóm cùng frontend hội thoại. Tái sử dụng các kiểu chuẩn hoá của reducer và phân tách bố cục theo thay đổi cấu trúc, để streaming delta tiếp tục cập nhật gần nơi render.
