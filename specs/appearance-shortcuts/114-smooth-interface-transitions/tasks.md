# Tasks: Chuyển động giao diện Herdsman

## Setup

- [x] T001 Thêm Motion vào package.json và pnpm-lock.yaml.

## Foundational

- [x] T002 Định nghĩa thời gian và tùy chọn giảm chuyển động tại src/lib/interfaceMotion.ts.

## User Story 1

- [x] T003 [US1] Gắn hiệu ứng và xử lý tương tác khi đóng tại src/components/layout/Sidebar.tsx và src/components/panels/RightPanel.tsx.
- [x] T004 [US1] Kiểm tra đảo lệnh nhanh, focus và kéo splitter theo quickstart.md.

## User Story 2

- [x] T005 [US2] Animate toolbar điều hướng tại src/components/layout/NavigationRail.tsx và kiểm tra nút toggle bằng bàn phím.

## User Story 3

- [x] T006 [US3] Animate nhóm sidebar và chỉ báo tab tại src/components/layout/Sidebar.tsx và src/components/layout/WorkspaceView.tsx.
- [x] T007 [P] [US3] Animate Command Palette và kiểm tra focus tại src/components/command/CommandDialog.tsx và src/styles/globals.css.

## Polish

- [x] T008 Chạy bài kiểm tra hồi quy và build theo quickstart.md.
- [x] T009 Kiểm tra trực quan theme, giảm chuyển động và thời gian theo quickstart.md.

## Dependencies and implementation strategy

T001 → T002 → các story. US1 và US2 là phạm vi ưu tiên. T003 và T006 cùng sửa Sidebar nên làm tuần tự. T007 có thể chạy song song với thay đổi workspace. T008 và T009 xác minh cả ba story.

## Verification

- WebKit trên macOS với dữ liệu mẫu, cửa sổ 1440 × 960. Cả 120 lượt mở/đóng sidebar, side panel và toolbar đạt mốc phản hồi 100 ms và hoàn tất 300 ms trong hai theme. Thời gian phản hồi quan sát được là 12–50 ms và thời gian hoàn tất là 160–249 ms.
- Cả 30 chuỗi toggle nhanh kết thúc ở trạng thái cuối. Đã kiểm tra kéo splitter, cửa sổ 650 px, focus, Command Palette và Reduce Motion trong bản preview trên trình duyệt.
- Bundle Vite tạo thành công bằng `pnpm exec vite build`. Suite đầy đủ có 408 test đạt và 4 test lỗi nền.

- Bốn test về reasoning và usage tái hiện trên HEAD. Lệnh build đầy đủ bị chặn ở bước TypeScript bởi biến chưa dùng trong `tests/unit/usageIndicators.test.tsx`, cũng tái hiện trên HEAD.
- Kiểm tra trực quan thực hiện bằng WebKit và Chrome với dữ liệu mẫu. Chưa chạy kịch bản trên app Tauri đóng gói.
