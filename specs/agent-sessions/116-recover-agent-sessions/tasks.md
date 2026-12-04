# Tasks: Khôi phục phiên và yêu cầu duyệt quyền

## Setup và nền tảng

- [X] T001 Đối chiếu vòng đời, trạng thái và permission, ghi quyết định trong research.md.

## US1 — Nối lại phiên

- [X] T002 [US1] Xác minh snapshot hc, khóa và nhận diện runtime khi Resume trong src-tauri/src/commands/sessions.rs và src-tauri/src/hc.rs.
- [X] T003 [US1] Giữ phiên đã kết thúc trong lịch sử và tiếp tục kết nối khi chưa xác minh được trong src-tauri/src/agent.rs và src-tauri/src/commands/sessions.rs.

## US2 — Dừng và Resume

- [X] T004 [US2] Xác nhận dừng và hiển thị trạng thái trong src-tauri/src/commands/sessions.rs và src/components/conversation/SessionView.tsx.

## US3 — Duyệt quyền

- [X] T005 [US3] Kiểm tra hủy, dừng, phản hồi trùng, restart và lỗi ghi trong sidecar/test/permission.contract.test.mjs.
- [X] T006 [US3] Hủy yêu cầu tại sidecar và đồng bộ giao diện trong sidecar/src/index.mjs, sidecar/src/socket.mjs và src/stores/useSessionStore.ts.

## Nghiệm thu

- [X] T007 Chạy bộ test tự động trong quickstart.md. Ba nhóm test Vitest có 5 lỗi lặp lại khi hoàn nguyên SessionView trong bản sao kiểm thử.
- [X] T008 Xác minh hai engine trên bản macOS đóng gói theo quickstart.md.

## Dependencies

T002 trước T003 và T004. T005 có thể chuẩn bị song song với US1. T006 sau T005. T007 và T008 sau ba story. MVP là US1 với thử cạnh tranh và reconnect. US2 được kiểm riêng qua dừng và Resume. US3 được kiểm riêng bằng lượt chờ duyệt, reconnect và phản hồi cũ.
