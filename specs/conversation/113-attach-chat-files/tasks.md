# Tasks · Đính kèm tệp vào chat

## Foundation

- [x] T001 Mở rộng contract TypeScript, Rust và lệnh sidecar trong `src/lib/api.ts`, `src-tauri/src/commands/sessions.rs` và `sidecar/src/index.mjs`.

## User Story 1

- [x] T002 [US1] Mở chọn tệp, kéo thả, kiểm tra giới hạn, tên, biểu tượng và gỡ tệp trong `src/components/composer/Composer.tsx`.
- [x] T003 [US1] Lưu bản sao và chuyển tham chiếu cho agent trong `sidecar/src/index.mjs`.

## User Story 2

- [x] T004 [US2] Giữ tệp qua hàng chờ, hiển thị tệp và trạng thái khả dụng trong `src/components/conversation/MessageList.tsx`, `src/stores/useSessionStore.ts` và `sidecar/src/index.mjs`.

## Verification

- [x] T005 Kiểm thử đính kèm và phục hồi bằng `tests/unit/composerExpand.test.tsx` và `sidecar/test/prompt-queue.contract.test.mjs`.
- [x] T006 Chạy các bộ kiểm thử và ghi kết quả trong `specs/conversation/113-attach-chat-files/quickstart.md`.
