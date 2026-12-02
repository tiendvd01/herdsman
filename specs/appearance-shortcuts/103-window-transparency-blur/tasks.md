# Tasks: Độ trong suốt và độ mờ cửa sổ

> Tài liệu lịch sử. Tính năng đã được gỡ. Xem [trạng thái hiện tại](spec.md).

## Phase 1: Lưu tuỳ chọn

- [x] T001 Thêm windowTransparency (số nguyên 0–40, mặc định 0) và backgroundBlur (số nguyên 0–100, mặc định 0) với chuẩn hóa khi lưu và đọc trong `src/stores/useUiStore.ts`.

## Phase 2: User Story 1

- [x] T002 [US1] Thêm hai control có nhãn và giá trị đọc được, hỗ trợ bàn phím trong `src/components/settings/SettingsView.tsx`.
- [x] T003 [US1] Áp dụng alpha nền theo theme, hỗ trợ Reduce Transparency và fallback trong `src/components/layout/AppShell.tsx`, `src/styles/globals.css` và `src-tauri/tauri.conf.json`.

## Phase 3: User Story 2

- [x] T004 [US2] Áp dụng blur native và kết nối IPC trong `src-tauri/src/commands/settings.rs`, `src-tauri/src/lib.rs`, `src/lib/api.ts` và `src/components/layout/AppShell.tsx`.

## Phase 4: User Story 3

- [x] T005 [US3] Kiểm tra hai giá trị độc lập, trường hợp lưu và khôi phục, và hồ sơ cũ trong `tests/unit/settingsView.test.tsx`. Kiểm tra tín hiệu yêu cầu giảm transparency trong `tests/unit/fileQuit.test.tsx`.

## Phase 5: Xác minh

- [x] T006 Chạy kiểm tra tự động và ghi kết quả xác minh desktop theo `quickstart.md`.

T001 mở đường cho T002, T003 và T004. T004 dùng nền trong suốt của T003. T005 kiểm tra cả hai control và lớp lưu trữ. T006 chạy sau khi triển khai.
