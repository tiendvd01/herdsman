# Tasks — Hiển thị cây file của worktree

## Setup

- [x] T001 Xác nhận quy trình và ngữ cảnh kiểm thử trong quickstart.md.

## Foundation

- [x] T002 Giải quyết gốc worktree theo ID và kiểm tra project sở hữu trong src-tauri/src/commands/files.rs, đồng bộ src/lib/api.ts.

## User Story 1 (P1) — Duyệt checkout

Kiểm tra độc lập bằng cách chọn project và hai worktree có file nhận diện.

- [x] T003 [US1] Chọn ngữ cảnh, tải cây và xử lý chuyển checkout trong src/components/panels/RightPanel.tsx và src/components/files/FileTree.tsx.

## User Story 2 (P2) — Tìm và mở đúng file

Kiểm tra độc lập bằng hai file cùng đường dẫn và nội dung khác nhau.

- [x] T004 [US2] Gắn tìm kiếm, trạng thái Git và thao tác mở file vào ngữ cảnh trong src/components/files/FileTree.tsx.
- [x] T005 [P] [US2] Gắn đọc, lưu, tải Markdown và hover vào ngữ cảnh đã mở trong src/stores/useFileStore.ts và src/components/files/FileEditor.tsx.
- [x] T006 [P] [US2] Đồng bộ dữ liệu mẫu trong src/lib/devMock.ts.

## Validation

- [x] T007 Kiểm tra chuyển checkout, phản hồi muộn và an toàn khi lưu trong tests/unit/fileTreeSearch.test.tsx và src-tauri/src/commands/files.rs.
- [x] T008 Chạy kiểm tra frontend và Rust theo quickstart.md.

## Dependencies and Implementation Strategy

T001 → T002 → T003. T003 hoàn tất luồng duyệt độc lập của US1. Sau T003 có thể thực hiện T004, T005 và T006 song song theo các file khác nhau. T007 và T008 xác minh cả hai story.

## Verification

- TypeScript đạt. Vitest đạt 391 test. Rust đạt 77 test, 4 test được đánh dấu bỏ qua.
- Kịch bản thao tác trên cửa sổ desktop trong quickstart vẫn dành cho kiểm tra thủ công.
