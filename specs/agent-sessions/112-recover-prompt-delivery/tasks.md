# Tasks — Khôi phục prompt an toàn

## Phase 1 — Prompt đang chờ

- [x] T001 [US1] Dùng hàng đợi cho mọi prompt thường và giữ UUID khi mất phản hồi trong `src/components/composer/Composer.tsx`.
- [x] T002 [US1] Đối chiếu hàng đợi trước khi mở socket, báo lỗi lưu và cập nhật thông tin phiên ở `sidecar/src/index.mjs` và `src-tauri/src/commands/sessions.rs`.
- [x] T003 [US1] Kiểm tra gửi trùng, mất phản hồi và ảnh qua restart trong `sidecar/test/prompt-queue.contract.test.mjs`.

## Phase 2 — Lần gửi chưa xác minh

- [x] T004 [US2] Đặt dấu bàn giao sát thời điểm gửi và chỉ ghi nhận theo bằng chứng engine trong `sidecar/src/index.mjs` và `sidecar/src/engines/claude.mjs`.
- [x] T005 [US2] Thêm retry có UUID mới, tái dùng ảnh, và hộp thoại xác nhận trong `sidecar/src/index.mjs`, `src-tauri/src/commands/sessions.rs`, `src/lib/api.ts` và `src/components/composer/PromptQueue.tsx`.
- [x] T006 [US2] Kiểm tra khôi phục lần chưa xác minh, đối chiếu lịch sử và xác nhận retry trong `sidecar/test/prompt-queue.contract.test.mjs` và `tests/unit/composerExpand.test.tsx`.

## Phase 3 — Xác minh

- [x] T007 Chạy các bộ kiểm thử, typecheck và soát lại quickstart.
- [x] T008 Kiểm tra bản macOS đóng gói với Claude và Codex đã đăng nhập, dùng dữ liệu bàn giao mô phỏng và mở lại GUI.

## Dependencies

T001 và T002 triển khai FR-001, FR-002 và FR-005, với T003 kiểm chứng. T004 và T005 triển khai FR-003 và FR-004, với T006 kiểm chứng. T007 và T008 đi sau thay đổi code.
