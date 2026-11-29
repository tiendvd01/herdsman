# Tasks — Hoạt động phiên Claude

**Input** [Spec](spec.md), [plan](plan.md), [contract](contracts/conversation-activity.md) và [quickstart](quickstart.md).

## Phase 1 — Setup

- [x] T001 Kiểm tra phạm vi SDK đã khóa, luồng relay và ignore hiện tại trong `pnpm-lock.yaml`, `src-tauri/src/agent.rs` và `.gitignore`.

## Phase 2 — Foundational

- [x] T002 Bổ sung hợp đồng và replay cho sự kiện hoạt động và thông báo trong `src/lib/types.ts` và `src/stores/useSessionStore.ts` (FR-007, FR-008).

## Phase 3 — User Story 1 (P1)

Kiểm tra độc lập bằng suy nghĩ phân đoạn, công cụ chạy lâu và hai công việc nền đan xen.

- [x] T003 [P] [US1] Kiểm tra chuỗi message và đóng/mở phiên qua `sidecar/test/claude-model.contract.test.mjs` và `tests/unit/sessionStore.test.ts` (SC-001, SC-002, SC-004).
- [x] T004 [US1] Theo dõi thinking, thời gian tool và vòng đời task trong `sidecar/src/engines/claude.mjs` và `sidecar/src/engines/claude-activity.mjs` (FR-001, FR-002, FR-003).
- [x] T005 [US1] Render tiến độ và kết quả theo theme, có nhãn và mở bằng bàn phím trong `src/components/conversation/MessageList.tsx` và `src/components/conversation/ToolCard.tsx` (FR-002, FR-003, FR-008).

## Phase 4 — User Story 2 (P2)

Kiểm tra độc lập bằng thao tác checklist có thành công, lỗi và kế hoạch chờ phê duyệt.

- [x] T006 [P] [US2] Kiểm tra việc tạo, cập nhật, xóa, thất bại và kế hoạch trong `sidecar/test/claude-model.contract.test.mjs` (SC-002).
- [x] T007 [US2] Ghi checklist từ kết quả thành công và hiển thị nội dung kế hoạch trong `sidecar/src/engines/claude-activity.mjs` và `src/components/conversation/ToolCard.tsx` (FR-004).

## Phase 5 — User Story 3 (P3)

Kiểm tra độc lập bằng fixture compaction, thử lại, giới hạn và ba loại kết quả.

- [x] T008 [P] [US3] Kiểm tra thông báo và kết quả qua `sidecar/test/claude-model.contract.test.mjs` và `tests/unit/sessionStore.test.ts` (SC-003, SC-004).
- [x] T009 [US3] Hiện thông báo, thời lượng và số liệu trong `sidecar/src/engines/claude.mjs` và `src/components/conversation/MessageList.tsx` (FR-005, FR-006).

## Final Phase — Polish & Cross-Cutting Concerns

- [x] T010 Kiểm tra hồi quy, đối chiếu đặc tả với kết quả và cập nhật `specs/README.md` cùng `quickstart.md`.

## Dependencies & Execution Order

Setup → hợp đồng → US1 → US2 → US3 → kiểm tra. Sau hợp đồng, phần chuẩn bị fixture phía Node và giao diện có thể chạy song song vì ở các tệp khác nhau. US1 cung cấp phần hiển thị hoạt động cơ bản. US2 và US3 bổ sung các kịch bản độc lập trên cùng hội thoại.
