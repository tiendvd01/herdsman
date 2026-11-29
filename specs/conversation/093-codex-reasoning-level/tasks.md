# Tasks: Chọn mức suy luận cho Codex

**Input** [Tài liệu thiết kế feature 093](plan.md)

## Phase 1: Setup

- [ ] T001 Xác minh cấu hình workspace, checklist và đường dẫn feature trong `.gitignore` và `specs/conversation/093-codex-reasoning-level/checklists/requirements.md`.

## Phase 2: Foundational

- [ ] T002 [P] Thêm `Session.reasoning_effort: string | null`, với null là Default và giá trị cụ thể chỉ có ở phiên Codex, trong `src-tauri/src/store.rs`, `src-tauri/migrations/0011_codex_reasoning_effort.sql`.
- [ ] T003 [P] Mở rộng kiểu dữ liệu session, catalog và giao thức frontend trong `src/lib/types.ts`, `src/lib/api.ts` và `src/lib/devMock.ts`.

## Phase 3: User Story 1 - Chọn mức trước khi gửi (P1)

**Kiểm tra độc lập** Chọn mức bằng bàn phím trước tin đầu tiên, đổi mức và gửi với Default. Menu chỉ xuất hiện trên Codex.

- [ ] T004 [US1] Lấy catalog, xác nhận mức theo model và gửi `turn/start.effort`, gồm reset Default, trong `sidecar/src/engines/codex.mjs` và `sidecar/src/index.mjs`.
- [ ] T005 [US1] Nối thao tác chọn và gửi qua `src-tauri/src/commands/sessions.rs` và `src-tauri/src/lib.rs`.
- [ ] T006 [US1] Thêm bộ chọn dùng chung catalog cạnh Model trong `src/components/composer/ReasoningSwitcher.tsx`, `src/components/composer/ModelSwitcher.tsx` và `src/components/composer/Composer.tsx`.

## Phase 4: User Story 2 - Giữ lựa chọn theo phiên (P2)

**Kiểm tra độc lập** Chọn hai mức ở hai phiên, đổi tab, mở lại Herdsman và tạo hội thoại bằng /clear. Xác nhận dữ liệu cũ dùng Default.

- [ ] T007 [US2] Kiểm thử persistence tách phiên, dữ liệu cũ, mở lại và hội thoại mới trong `src-tauri/src/store.rs` và `tests/unit/reasoningSwitcher.test.tsx`.

## Phase 5: User Story 3 - Model thay đổi và khôi phục sau lỗi (P2)

**Kiểm tra độc lập** Đổi qua model tương thích và không tương thích. Mô phỏng lỗi catalog và từ chối bắt đầu để kiểm tra Retry và giữ ảnh/nội dung.

- [ ] T008 [US3] Tự reset có điều kiện, khóa đổi khi đang chạy, hiển thị nguyên nhân và hỗ trợ Retry trong `src/components/composer/ReasoningSwitcher.tsx`, `src-tauri/src/commands/sessions.rs` và `sidecar/src/index.mjs`.
- [ ] T009 [US3] Tương quan kết quả gửi với bản nháp và giữ lịch sử đúng khi Codex từ chối trong `sidecar/src/engines/codex.mjs`, `sidecar/src/index.mjs`, `src/stores/useSessionStore.ts` và `src/components/composer/Composer.tsx`.
- [ ] T010 [P] [US3] Kiểm thử App Server, socket và composer cho reset, lỗi tải, từ chối và giữ ảnh trong `sidecar/test/codex.contract.test.mjs` và `tests/unit/reasoningSwitcher.test.tsx`.

## Phase 6: Validation

- [ ] T011 Chạy các suite và kiểm tra theo `specs/conversation/093-codex-reasoning-level/quickstart.md`, gồm vòng đời và theme.

## Dependencies & Execution Order

Setup → Foundational → US1 → US2 và US3 → Validation. Trong US1, catalog và đường gửi đi trước UI. Có thể triển khai migration và kiểu dữ liệu song song. Có thể chuẩn bị fixture contract và test frontend độc lập trước khi hoàn tất US3.

## Implementation Strategy

Hoàn tất đường gửi và picker để kiểm tra US1 trước. Sau đó xác minh dữ liệu giữa các phiên và các tình huống từ chối. Chốt bằng kiểm thử qua các lớp và đối chiếu quickstart.
