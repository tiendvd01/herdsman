# Tasks: Khôi phục luồng dùng chung giữa dev và production

## Format

`[ID] [P?] [Story] Description`. Đường dẫn tính từ gốc repository.

## Phase 1: Setup

- [x] T001 Kiểm tra reverse patch của `b0626b2` và phạm vi thay đổi hiện có trước khi sửa `src-tauri/src/lib.rs` và `src-tauri/src/commands/sessions.rs`.

## Phase 2: Foundational

- [x] T002 Rà `package.json`, các cấu hình Tauri và `.gitignore`; xác nhận CLI chuẩn và cấu hình chung có đủ dữ liệu để khôi phục.

## Phase 3: User Story 1 - Mở Herdsman với dữ liệu quen thuộc (Priority: P1)

**Independent Test**: CLI desktop dùng cấu hình chung. Test nối lại phiên qua cùng DB và yêu cầu duyệt chạy trên dữ liệu thử.

- [x] T003 [US1] Khôi phục CLI trực tiếp trong `package.json` và bỏ wrapper trong `scripts/tauri*.mjs` cùng `src-tauri/tauri.dev.conf.json` (FR-001).
- [x] T004 [US1] Khôi phục danh tính, dữ liệu, Keychain và app info trong `src-tauri/src/lib.rs`, `secrets.rs`, `state.rs`, `commands/settings.rs`; bỏ module `environment.rs` (FR-002, FR-003, FR-007).
- [x] T005 [US1] Kiểm tra nối lại phiên và xét duyệt trong `src-tauri/tests/flow.rs` (FR-004, SC-002).

## Phase 4: User Story 2 - Dùng lại terminal, tác vụ và worktree (Priority: P2)

**Independent Test**: Tìm lại terminal, worktree liên kết, thông báo và trạng thái sau khi khôi phục quy tắc chung.

- [x] T006 [US2] Khôi phục nhãn và luồng terminal trong `src-tauri/src/agent.rs`, `hc.rs`, `hc_output.rs`, `commands/{agent_output,sessions}.rs`, `workspace_terminal.rs` và `project_codegraph.rs` (FR-004, FR-006).
- [x] T007 [US2] Khôi phục và kiểm thử quy tắc worktree dùng chung trong `src-tauri/src/commands/workspaces.rs` (FR-005, FR-007).
- [x] T008 [P] [US2] Khôi phục tên và thông báo chung trong `src/lib/{events,types,devMock}.ts`, `src/components/layout/StatusBar.tsx` và các test `tests/unit/{completionNotification,statusBar}.test.tsx` (FR-006).

## Phase 5: Validation

- [x] T009 Cập nhật hướng dẫn chạy trong `README.md`, danh mục `specs/README.md` và trạng thái của đặc tả 089.
- [x] T010 Chạy test frontend, build, sidecar, Rust và kiểm tra CLI desktop theo `quickstart.md`; đối chiếu toàn bộ phạm vi diff.

## Dependencies & Execution Order

- T001 → T002 → T003–T004 → T005–T008 → T009–T010. Thực hiện thay đổi Rust và test liên quan cùng nhau để giữ bản build nhất quán.
- US1 đặt nền cho US2. Có thể kiểm tra khôi phục hiển thị/frontend song song với backend sau khi chốt app info.

## Implementation Strategy

Áp reverse patch theo phạm vi tính năng 089, điều chỉnh test hồi quy cần giữ, rồi kiểm tra các điểm chạy chuẩn. Luồng cài đặt và dev dùng chung là tiêu chí phát hành.
