# Tasks — Giới hạn tài nguyên cho client chậm

## Phase 1 — Setup

- [X] T001 Rà giao thức, giới hạn lịch sử và cổng chất lượng trong plan.md.

## Phase 2 — Foundational

- [X] T002 Thêm kiểm thử ranh giới và bộ đọc theo byte trong sidecar/test/socket-limits.contract.test.mjs, sidecar/src/socket.mjs và src-tauri/src/agent.rs.

## Phase 3 — US1 (P1)

**Independent test** — Dừng đọc trên một kết nối. Client khỏe nhận sự kiện và client chậm đọc bù khi kết nối lại.

- [X] T003 [US1] Kiểm thử tải 10.000 đến 100.000 sự kiện và giới hạn ghi theo client trong sidecar/test/socket-limits.contract.test.mjs và sidecar/src/socket.mjs.
- [X] T004 [US1] Giới hạn lô chờ GUI, xác nhận và nối lại từ cursor trong src-tauri/src/agent.rs, src-tauri/src/state.rs, src-tauri/src/commands/sessions.rs, src-tauri/src/lib.rs, src/lib/events.ts và src/lib/api.ts.

## Phase 4 — US2 (P2)

**Independent test** — Gửi frame quá giới hạn trước LF rồi gửi lệnh hợp lệ qua kết nối mới.

- [X] T005 [US2] Trả lỗi frame quá lớn cho lệnh GUI trước khi ghi vào socket trong src-tauri/src/agent.rs.

## Final Phase — Validation

- [X] T006 Chạy kiểm tra sidecar, Rust và GUI, ghi kết quả trong quickstart.md.

T001 → T002 → T003/T004/T005 → T006. Sau khi có hợp đồng frame, kiểm tra socket và tích hợp GUI có thể chạy độc lập. MVP phục vụ luồng US1 với bộ đọc đã có giới hạn.
