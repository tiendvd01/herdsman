---
description: "Tasks for the sticky latest user message preview"
---

# Tasks: Tin nhắn gần nhất ở đầu hội thoại

**Input** [spec.md](spec.md), [plan.md](plan.md), [research.md](research.md), [data-model.md](data-model.md), [hợp đồng](contracts/sticky-message.md)

## Phase 1: Setup

- [X] T001 Kiểm tra dependency hiện có và các lệnh thử trong `package.json`.

## Phase 2: Foundational

- [X] T002 Xác nhận hai engine dùng `src/components/conversation/SessionView.tsx` và phép đo cuộn trong `src/components/conversation/MessageList.tsx` (FR-001).

## Phase 3: User Story 1 - Giữ ngữ cảnh khi đọc phản hồi dài (P1)

**Independent test** — Cuộn qua tin gần nhất trong từng phiên, kiểm tra bản xem trước, rồi kích hoạt để trở về tin gốc.

- [X] T003 [US1] Thêm kiểm thử vị trí phía trên, thấy một phần, phía dưới và kích hoạt nút trong `tests/unit/stickyLatestMessage.test.tsx` (FR-001–FR-004, SC-001–SC-002).
- [X] T004 [US1] Hiện một dòng xem trước hoặc số lượng ảnh và điều hướng bằng nút dùng chung trong `src/components/conversation/MessageList.tsx` (FR-001–FR-004, SC-001–SC-002).

## Phase 4: User Story 2 - Hiển thị đúng tin nhắn khi đổi ngữ cảnh (P2)

**Independent test** — Đổi phiên và thêm tin mới khi đang xem trước. Kiểm tra điều kiện hiển thị khi cuộn và stream.

- [X] T005 [US2] Kiểm tra tin mới, phiên mới và tin chỉ có ảnh trong `tests/unit/stickyLatestMessage.test.tsx` (FR-003, FR-005, SC-003).
- [X] T006 [US2] Đồng bộ dữ liệu và vị trí theo phiên, giữ trình đọc và tự cuộn cuối khi vùng hiển thị đổi trong `src/components/conversation/MessageList.tsx` (FR-005, SC-003).

## Final Phase: Validation

- [X] T007 [P] Cập nhật mục Hội thoại và soạn tin trong `specs/README.md`.
- [X] T008 Chạy Vitest, typecheck và kiểm tra tương tác hai theme với `specs/conversation/098-sticky-latest-message/quickstart.md` (SC-001–SC-003).

## Dependencies & Execution Order

T001 → T002 → T003 → T004 → T005 → T006 → T008. T007 có thể chạy song song với kiểm thử. US1 là MVP. US2 kiểm tra tính chính xác của cùng nút khi ngữ cảnh thay đổi.

## Verification

- `pnpm test` passed 375 tests, including 3 sticky preview regressions.
- `pnpm typecheck` passed.
- Chromium with the app's mock sessions verified the Claude and Codex views, click and Enter, viewport resizing, both themes, and streamed output while at the end and while reading earlier content.
