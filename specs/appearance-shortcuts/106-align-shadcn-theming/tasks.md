---
description: "Tasks for feature 106"
---

# Tasks: Chuẩn hóa cấu trúc theme theo shadcn/ui

## Phase 1: Setup

- [x] T001 Đối chiếu vai trò và định dạng hiện tại trong `src/theme/roles.ts` với `contracts/theme.md`.

## Phase 2: Foundational

- [x] T002 Bổ sung vai trò và sinh bộ mặc định sáng/tối trong `src/theme/roles.ts`, `scripts/gen-theme-css.mjs` và `src/styles/theme-roles.css`.

## Phase 3: US1 — Giao diện nhất quán

Kiểm tra các bề mặt, chế độ và portal theo quickstart.

- [x] T003 [P] [US1] Dùng thang bo góc chung trong `src/styles/globals.css`.
- [x] T004 [P] [US1] Dùng các cặp vai trò trên primitive, sidebar và biểu đồ trong `src/components/ui/`, `src/components/layout/SidebarLayout.tsx`, `src/components/layout/Sidebar.tsx` và `src/components/conversation/Chart.tsx`.

## Phase 4: US2 — Tương thích palette đã lưu

Kiểm tra giá trị được khai báo, giá trị dự phòng, lựa chọn tại Settings và theme không khả dụng.

- [x] T005 [US2] Kiểm tra theme cũ cùng màu mới và giá trị dự phòng trong `tests/unit/themeRoles.test.ts` và `tests/unit/themeSelection.test.tsx`.

## Final Phase: Verification

- [x] T006 Chạy test, build và xác minh CSS sinh tự động theo `quickstart.md`. Ghi nhận kết quả còn thiếu.

## Dependencies & Execution Order

T001 → T002 → T003 và T004 → T005 → T006. T003 và T004 có thể thực hiện song song. MVP là US1, sau đó kiểm chứng tương thích của US2.
