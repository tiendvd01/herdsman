---
description: "Đầu việc triển khai tóm tắt hoạt động agent trong hội thoại"
---

# Tasks — Tóm tắt hoạt động agent trong hội thoại

**Input** · `specs/conversation/118-agent-activity-trace/`

**Prerequisites** · [Đặc tả](spec.md), [kế hoạch](plan.md), [nghiên cứu](research.md), [mô hình dữ liệu](data-model.md), [hợp đồng UI](contracts/conversation-activity.md) và [quickstart](quickstart.md).

**Format** · `[ID] [P?] [Story?] Description`. `[P]` đánh dấu các việc có thể làm song song sau khi đủ phụ thuộc. Đường dẫn bên dưới tính từ repo root.

## Phase 1 — Setup

- [X] T001 Xác nhận dependencies đã cài theo `package.json` và mốc kiểm tra bằng `pnpm typecheck` cùng các bài kiểm tra hiện có trong `tests/unit/sessionStore.test.ts`, `tests/unit/stickyLatestMessage.test.tsx` và `tests/unit/conversationFileLinks.test.tsx`.

## Phase 2 — Foundational

- [X] T002 Giữ cờ `complete` từ `activity_text` và dấu mốc từ `permission_request` trong `src/stores/useSessionStore.ts`. Dùng cùng thứ tự apply cho live và replay, giữ khóa theo sự kiện, bao gồm câu hỏi và yêu cầu đã xử lý. Tiếp tục dùng khu vực thao tác hiện có trong `src/components/conversation/SessionView.tsx`.
- [X] T003 Tạo phép chiếu hàng theo khóa trong `src/components/conversation/conversationRows.ts` sau T002. Dùng ranh giới user/turn_end để xác định lượt, kể cả lịch sử thiếu user ở đầu. Tách block suy luận đã hiển thị khỏi văn bản trong assistant item hỗn hợp theo thứ tự block. Áp dụng quy tắc “Mỗi bước hợp lệ thuộc một nhóm. Nhóm không rỗng và không vượt qua lời nhắn, dấu mốc yêu cầu, thông báo hoặc kết thúc lượt. Delta cập nhật dữ liệu dưới khóa cũ.” Dùng khóa bước đầu làm khóa nhóm và không tạo hàng trống cho dấu mốc.
- [X] T004 Nối phép chiếu vào `src/components/conversation/MessageList.tsx` sau T003. Dùng cùng chỉ mục hàng cho virtualizer, preview cố định và nút nhảy tới tin nhắn người dùng. Dùng khóa ổn định, đo lại chiều cao và giữ hành vi theo cuối hội thoại. Giữ subscription delta ở hàng hoặc bước liên quan để văn bản stream và output không làm dựng lại nội dung lịch sử đã ổn định.

## Phase 3 — User Story 1 — Theo dõi tiến độ trong lượt đang chạy (P1, MVP)

**Goal** · Người dùng Claude và Codex nhận ra agent đang làm gì, có bước nào lỗi và lượt đã dừng hay chưa.

**Independent Test** · Chạy một lượt có hai bước, một thành công và một thất bại. Kiểm tra số bước, thứ tự, trạng thái, thời điểm thu gọn và lựa chọn mở/đóng thủ công ở cả hai engine. FR-001 đến FR-003 và SC-001.

- [X] T005 [US1] Tạo phần tóm tắt trong `src/components/conversation/ActivityTrace.tsx` bằng primitive từ `src/components/ui/trace.tsx`. Hiển thị số bước, danh sách theo thứ tự và nhãn tiếng Anh cho trạng thái khả dụng. Tính trạng thái từ tín hiệu riêng của công cụ, shell, activity và kết quả. Áp dụng quy tắc “Một bước running hoặc pending thiếu kết quả ở lượt đã kết thúc được hiển thị là unknown, trừ khi có bằng chứng nó bị dừng. Kết quả đến muộn cập nhật bước tại vị trí cũ.” Cho biết lỗi hoặc lượt bị dừng trên dòng tóm tắt, kể cả khi nhóm đóng. Thêm nhãn và biểu tượng, dùng token theme và focus nhìn thấy được.
- [X] T006 [US1] Nối tóm tắt và các renderer bước đang có vào `src/components/conversation/MessageList.tsx` sau T005. Tự mở khi có bước chạy và chưa có lời đáp sau nhóm. Dùng văn bản stream top-level, lời đáp đã lưu và kết thúc lượt để thu gọn mặc định. Giữ lựa chọn thủ công theo khóa nhóm ở MessageList qua các lần cập nhật và cuộn. Xóa lựa chọn khi rời phiên. Giữ nút nhóm dùng được bằng Tab, Enter và Space.
- [ ] T007 [US1] Chạy kịch bản tiến độ trong `specs/conversation/118-agent-activity-trace/quickstart.md` sau T006. Kiểm tra lỗi, dừng, kết quả đến muộn và bước chưa xác định, rồi đối chiếu với `specs/conversation/118-agent-activity-trace/contracts/conversation-activity.md`.

## Phase 4 — User Story 2 — Xem lại bước và chi tiết trong hội thoại (P2)

**Goal** · Người dùng đọc lại phiên có nhóm thu gọn và mở đúng chi tiết mà vẫn truy cập được các thao tác của phiên.

**Independent Test** · Mở phiên đã lưu có ít nhất 10 bước và lời nhắn xen kẽ. So sánh thứ tự khi kết nối lại. Dùng bàn phím mở một bước, đóng và mở lại nhóm, rồi kiểm tra chi tiết và trạng thái mở. FR-001 và FR-004 đến FR-006, SC-002 đến SC-004.

- [X] T008 [P] [US2] Cho phép điều khiển mở/đóng bước từ bên ngoài trong `src/components/conversation/ToolCard.tsx` và `src/components/conversation/Reasoning.tsx` theo giao diện renderer hiện có. Giữ toàn bộ đường truy cập lệnh, đầu ra, diff, liên kết tệp và View in Agents. Với URL được cung cấp rõ ràng là nguồn tìm kiếm, chỉ hiển thị HTTP(S) qua `src/components/conversation/WebLink.tsx` và dùng hostname trong badge từ `src/components/ui/badge.tsx`.
- [X] T009 [US2] Nối lựa chọn disclosure của từng bước từ `src/components/conversation/ActivityTrace.tsx` vào `src/components/conversation/MessageList.tsx` sau T008 và T006. Giữ theo khóa bước khi đóng nhóm hoặc khi hàng rời viewport. Chỉ hiện điều khiển mở bước khi có chi tiết. Đảm bảo người dùng xem được chi tiết trong tối đa hai thao tác mở từ nhóm đã đóng.
- [ ] T010 [P] [US2] Dùng kịch bản replay và điều khiển trong `specs/conversation/118-agent-activity-trace/quickstart.md` sau T006. Kiểm tra phiên cũ chỉ có tin nhắn, ranh giới sau khi xử lý yêu cầu, đóng app lúc đang chạy hoặc chờ duyệt và mở lại. Với nhóm đóng, kiểm tra phê duyệt có diff, trả lời câu hỏi và nút Stop vẫn truy cập được trong `src/components/conversation/SessionView.tsx`.
- [X] T011 [US2] Chạy kịch bản chi tiết và bàn phím trong `specs/conversation/118-agent-activity-trace/quickstart.md` sau T009. Kiểm tra lệnh, output, liên kết và giữ trạng thái qua đóng/mở, cuộn, reload và đổi phiên theo vòng đời trong `specs/conversation/118-agent-activity-trace/data-model.md`.

## Phase 5 — Polish & Cross-Cutting Concerns

- [X] T012 [P] Chạy `pnpm typecheck`, `pnpm test` và `pnpm build` theo `package.json`. Xác nhận hồi quy về sticky message, file links, Mermaid/chart, permission và question từ các bài kiểm tra hiện có và quickstart.
- [X] T013 [P] Chạy kiểm tra transcript trên 5.000 tin nhắn, kích thước hàng, focus, theme sáng/tối và trạng thái ở thang xám theo `specs/conversation/118-agent-activity-trace/quickstart.md`. Đối chiếu số đường gọi engine với mốc 0 token bổ sung trong `specs/conversation/118-agent-activity-trace/plan.md` và ghi kết quả xác minh.

## Dependencies & Execution Order

- **Setup → Foundation** · T001 → T002 → T003 → T004.
- **US1** · T004 → T005 → T006 → T007. T007 xác nhận MVP với các thao tác phiên hiện có.
- **US2** · Sau T006, T008 → T009 → T011. T010 cũng bắt đầu sau T006 và độc lập với T008/T009. US2 dùng phần tóm tắt và cơ chế replay chung. Kịch bản lịch sử kiểm tra độc lập với lượt chạy trực tiếp của US1.
- **Polish** · Sau T007, T010 và T011, T012 và T013 có thể chạy đồng thời trong môi trường kiểm tra riêng.

## Parallel Execution Examples

- **US1** · Sau T006 có thể chạy kịch bản T007 trên hai phiên riêng, một Claude và một Codex. Hai thay đổi UI T005 và T006 được nối theo thứ tự.
- **US2** · Chạy xác minh replay và quyền ở T010 trong lúc triển khai disclosure chi tiết ở T008. T010 chỉ cần bản đã hoàn tất T006.

## Implementation Strategy

1. Hoàn tất nền tảng và US1. Demo tiến độ, lỗi, tự thu gọn và lựa chọn thủ công trên cả Claude lẫn Codex.
2. Thêm US2 để xem lại phiên, khôi phục trạng thái khi cuộn và vào chi tiết bằng bàn phím. Đối chiếu hành vi replay và các điều khiển của phiên.
3. Chạy kiểm tra chung và ghi lại bằng chứng về transcript dài, theme và mức dùng token.

## Kết quả xác minh

- TypeScript, 436 bài kiểm tra Vitest và build frontend đạt. Kiểm tra riêng 30 bài liên quan sau thay đổi hiển thị toàn bộ shell output cũng đạt.

- Fixture frontend xác nhận tiến độ, lỗi, dừng, trạng thái chưa xác định, kết quả đến muộn, thứ tự và ranh giới sau replay. Bộ hồi quy quyền và câu hỏi dùng các bài kiểm tra hiện có.
- Chrome xác nhận Enter/Space, focus, nhãn ở theme sáng/tối và thang xám, lệnh đầy đủ và trạng thái mở còn giữ khi cuộn qua transcript có 5.005 phản hồi. Danh sách ảo chỉ render các hàng gần viewport.
- Thay đổi nằm trong reducer và renderer frontend. Cấu trúc tóm tắt không có đường gọi engine mới.
- T007 và T010 còn phần kiểm tra trên phiên Claude/Codex thật, gồm đóng và mở lại desktop giữa lượt hoặc lúc đang chờ phê duyệt.
