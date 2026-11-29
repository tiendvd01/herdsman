# Tasks: Tinh chỉnh thông báo PR

## Phase 1: Setup

- [X] T001 Xác nhận luồng hiện tại và dữ liệu kiểm thử trong `src/components/layout/PullRequests.tsx` và `tests/unit/pullRequests.test.tsx`.

## Phase 2: User Story 1 - Mở chi tiết PR

- [X] T002 [US1] Kiểm thử mở chi tiết từ cả hai tab, quay về tab xuất phát và chỉ mở GitHub khi chọn hành động riêng trong `tests/unit/pullRequests.test.tsx`.

## Phase 3: User Story 2 - Màu toàn hàng

- [X] T003 [US2] Kiểm thử màu khung, tên loại, trạng thái đọc và chip trên toast trong `tests/unit/pullRequests.test.tsx`.
- [X] T004 [US2] Tái sử dụng phân loại sự kiện để tô toàn khung hàng, giữ biểu tượng và tên loại hỗ trợ trình đọc màn hình trong `src/components/layout/PullRequests.tsx`.

## Phase 4: Xác minh

- [X] T005 Chạy bộ kiểm thử React và TypeScript sau khi hoàn thành T002–T004.
- [ ] T006 Kiểm tra thủ công trên desktop theo `specs/files-git/100-refine-pr-notifications/quickstart.md`.

## Dependencies & Execution Order

T001 trước T002 và T003. T003 trước T004. T005 và T006 xác minh kết quả của hai user story.

## Validation Results

- `pnpm test` — 385 kiểm thử đạt trong 57 tệp.
- `pnpm typecheck` — đạt.
- T006 còn mở. Màu thực tế trong theme sáng/tối và VoiceOver cần được kiểm tra trong ứng dụng desktop với dữ liệu thông báo phù hợp.
