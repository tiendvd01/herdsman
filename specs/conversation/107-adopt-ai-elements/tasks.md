---
description: "Triển khai và kiểm chứng thay thế component AI chat"
---

# Tasks: Thay component AI chat bằng shadcn/ui AI Elements

**Input** · [Spec](spec.md), [plan](plan.md), [research](research.md), [data model](data-model.md), [UI contract](contracts/chat-ui.md), [quickstart](quickstart.md).

**Format** · `Tnnn [P?] [USn?] mô tả và đường dẫn`. `[P]` đánh dấu các việc độc lập trong cùng đợt được nêu bên dưới. Đường dẫn mã nguồn tính từ repository root.

## Phase 1 · Setup

- [X] T001 Đo mốc SC-003 trên bản hiện tại bằng dữ liệu và phương pháp trong `specs/conversation/107-adopt-ai-elements/quickstart.md`. Ghi cấu hình, số tin và 5 kết quả thời gian mở.
- [X] T002 Đối chiếu các mẫu Radix và peer dependencies với `components.json` và `package.json`. Chọn revision upstream, xác định phần cần port cho React 18 và ghi nguồn cùng giấy phép tại các file lấy mã.

## Phase 2 · Foundation

- [X] T003 Chuẩn bị primitive shadcn còn thiếu được các tổ hợp dùng chung trong `src/components/ui/`. Tái dùng primitive Radix và token hiện có theo `src/styles/globals.css`. Giữ primitive chỉ được một luồng dùng cạnh luồng đó.

## Phase 3 · US1 — Đọc hội thoại và theo dõi lượt chạy (P1, MVP)

**Kiểm tra độc lập** · Mở lịch sử và lượt đang stream trên Claude và Codex. Thử giữ vị trí đọc, nhảy từ ghim đến tin gốc, quay về cuối và mở chi tiết lệnh.

- [X] T004 [P] [US1] Bổ sung hoặc cập nhật kiểm tra ghim, nhảy tới hàng ngoài viewport và giữ vị trí khi stream trong `tests/unit/stickyLatestMessage.test.tsx`.
- [X] T005 [P] [US1] Kiểm tra thứ tự hoạt động, thu gọn mục hoàn tất và truy cập toàn bộ lệnh, đầu ra và liên kết tệp trong `tests/unit/toolCard.test.tsx` và `tests/unit/conversationFileLinks.test.tsx`.
- [X] T006 [P] [US1] Port phần Message Scroller cần dùng vào `src/components/conversation/MessageScroller.tsx` cho React 18. Cung cấp một viewport và điều khiển theo dõi stream, anchoring và quay về cuối cho virtualizer.
- [X] T007 [P] [US1] Dùng Tool trên Trace tại `src/components/conversation/ToolCard.tsx`. Giữ trạng thái, lệnh đầy đủ, đầu ra, diff và đích mở tệp khi có. Mặc định thu gọn chi tiết đã hoàn tất.
- [X] T008 [US1] Tích hợp Chat tại `src/components/conversation/SessionView.tsx` và Message Scroller, Message, Reasoning tại `src/components/conversation/MessageList.tsx` sau T006–T007. Giữ virtualizer, cập nhật stream theo hàng, thứ tự sự kiện, ghim có phím kích hoạt và renderer nội dung hiện có. Kiểm tra trạng thái phiên trống, lịch sử cũ và dữ liệu hoạt động thiếu.

## Phase 4 · US2 — Soạn, gửi và quản lý tin chờ (P1)

**Kiểm tra độc lập** · Gửi tin có ảnh, giữ nháp/caret khi resize, xếp hai tin, thu gọn Queue, hủy một tin, Stop và tiếp tục theo trạng thái phiên.

- [X] T009 [P] [US2] Cập nhật kiểm tra resize, caret, focus và lệnh slash trong `tests/unit/composerExpand.test.tsx`, `tests/unit/composerResize.test.tsx` và `tests/unit/composerSlash.test.tsx`.
- [X] T010 [US2] Kiểm tra số tin, hiển thị tạm dừng khi thu gọn và callback đúng ID tin trong `tests/unit/composerExpand.test.tsx`.
- [X] T011 [P] [US2] Áp dụng Model Selector trong `src/components/composer/ModelSwitcher.tsx` và `src/components/composer/ReasoningSwitcher.tsx`. Giữ khả năng hỗ trợ của engine/model, thao tác bàn phím và callback. Chạy `tests/unit/modelSwitcher.test.tsx` và `tests/unit/reasoningSwitcher.test.tsx`.
- [X] T012 [P] [US2] Tạo tổ hợp Queue trong `src/components/composer/PromptQueue.tsx`. Hiện số tin và trạng thái tạm dừng ở tiêu đề, với thứ tự, lý do, hủy, tiếp tục ở phần mở. Dùng giá trị của phiên cho từng tin, gồm ID, văn bản, ảnh và mức suy luận tại lần gửi nếu có.
- [X] T013 [US2] Thay giao diện nhập bằng Prompt Input và Attachment trong `src/components/composer/Composer.tsx`. Giữ bản nháp và ảnh khi gửi lỗi, slash menu, Enter/Shift+Enter, Expand/Collapse, chiều cao, focus và caret.
- [X] T014 [US2] Gắn Queue từ T012 vào `src/components/composer/Composer.tsx` sau T013. Giữ khóa gửi, Stop và điều kiện tiếp tục, xác nhận một lần mỗi thao tác và dùng đúng phiên khi chuyển tab.

## Phase 5 · US3 — Phản hồi yêu cầu của agent (P1)

**Kiểm tra độc lập** · Duyệt hoặc từ chối một yêu cầu sau khi xem lệnh/diff. Trả lời từng câu, quay lại sửa, thử lỗi gửi và kiểm tra yêu cầu sau reconnect.

- [X] T015 [P] [US3] Kiểm tra Questionnaire Back/Next, lựa chọn đơn/đa, câu tự nhập, trường bí mật, Submit, Skip và lỗi giữ nháp trong `tests/unit/questionCard.test.tsx`.
- [X] T016 [P] [US3] Kiểm tra lệnh/diff trước khi duyệt và callback đúng ID phiên/request trong `tests/unit/permissionCard.test.tsx`.
- [X] T017 [P] [US3] Áp dụng Confirmation ở `src/components/permission/PermissionCard.tsx`. Giữ chi tiết trước Allow/Deny, báo lỗi, chống gửi lặp và đường phản hồi hiện có.
- [X] T018 [P] [US3] Port phần Questionnaire cần dùng và tích hợp trong `src/components/permission/QuestionCard.tsx`. Hiện một câu mỗi lần, giữ đáp án theo request/câu và che trường bí mật. Chỉ gửi cả bộ hợp lệ một lần, phân biệt Skip và gửi thất bại.
- [X] T019 [US3] Kiểm tra các điểm gọi ở `src/components/conversation/SessionView.tsx` sau T017–T018. Giữ trạng thái đúng qua đổi phiên và reconnect. Reset nháp khi request kết thúc hoặc view tháo.

## Phase 6 · Polish và kiểm chứng

- [X] T020 Rà luồng render thực tế tại `src/components/conversation/SessionView.tsx`, `src/components/conversation/MessageList.tsx`, `src/components/composer/Composer.tsx` và `src/components/permission/`. Kiểm chứng đủ component theo SC-005, dọn phần giao diện cũ đã hết nơi dùng và kiểm tra token theme, focus, tương phản, thang xám và nhãn tiếng Anh.
- [X] T021 Chạy `pnpm typecheck`, `pnpm test` và `pnpm build` từ cấu hình trong `package.json`. Đối chiếu payload và số lần gọi giữa hai bản cho prompt kèm ảnh, tin chờ và phản hồi yêu cầu theo `specs/conversation/107-adopt-ai-elements/plan.md`.
- [ ] T022 Chạy kiểm chứng desktop trên cả Claude và Codex theo `specs/conversation/107-adopt-ai-elements/quickstart.md`. Ghi kết quả theme sáng/tối, phiên cũ, đóng app 10 phút, lịch sử trên 5.000 tin, mốc SC-003 và kiểm tra 5 người dùng cho SC-004.

> Kiểm chứng còn mở ở T022 gồm desktop với engine thật, đóng/mở lại sau 10 phút và thử nghiệm với 5 người dùng. Kết quả Chromium mô phỏng nằm trong [quickstart](quickstart.md).

## Dependencies & Execution Order

- Phase 1 → Phase 2 → các luồng US1, US2 và US3 → Phase 6. Cả ba luồng P1 có thể nghiệm thu riêng. Nếu thực hiện song song ba luồng, làm T019 sau T008 vì cùng kiểm tra điểm tích hợp ở `SessionView.tsx`.
- Trong mỗi luồng, viết và chạy các trường hợp kiểm tra hồi quy trước phần triển khai liên quan. Xử lý lỗi kiểm tra trước khi chuyển sang nghiệm thu desktop.
- **Ví dụ song song US1** · T004 và T005 sửa các nhóm test khác nhau. Sau đó T006 và T007 sửa hai component độc lập.
- **Ví dụ song song US2** · T009 và T010 chạy nối tiếp vì cùng chạm test composer. Sau khi có kiểm tra liên quan, T011 và T012 sửa các component riêng. Gắn Queue vào Composer sau T013.
- **Ví dụ song song US3** · T015 và T016 dùng các file test riêng. Sau đó T017 và T018 sửa hai thẻ riêng trước khi kiểm tra tích hợp.

## Implementation Strategy

Hoàn thành US1 trước để có lát cắt đọc hội thoại và theo dõi agent chạy được trên cả hai engine. Tiếp tục US2 và US3 trên cùng entry point trước khi đối chiếu toàn bộ hợp đồng và chạy quickstart.
