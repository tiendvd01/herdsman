# Tasks: Khôi phục và đọc nhật ký sự kiện theo lô

## Phase 1 - Setup

- [x] T001 Đo baseline và chốt ngân sách đọc trong specs/agent-sessions/109-recover-event-log/research.md.

## Phase 2 - Foundational

- [x] T002 Thêm reader NDJSON tuần tự giới hạn kích thước trong sidecar/src/eventlog.mjs.

## Phase 3 - US1 phục hồi nhật ký

MVP độc lập. Cắt đuôi, khởi động lại, ghi tiếp và xác nhận toàn bộ sự kiện hợp lệ xuất hiện.

- [x] T003 [US1] Kiểm tra cắt đuôi, hỏng giữa nhật ký và lỗi I/O trong sidecar/test/eventlog.contract.test.mjs.
- [x] T004 [US1] Phục hồi khi mở để ghi, bảo toàn số thứ tự và báo lỗi trong sidecar/src/eventlog.mjs và sidecar/src/index.mjs.

## Phase 4 - US2 đọc theo lô

Đọc từ cursor giữa nhật ký, kiểm tra sự kiện sau cursor và ngân sách bộ nhớ trên hai kích thước mẫu.

- [x] T005 [US2] Kiểm tra replay dài theo cursor và báo lỗi qua socket trong sidecar/test/eventlog.contract.test.mjs.
- [x] T006 [US2] Stream replay và giới hạn gom lô trong sidecar/src/socket.mjs và src-tauri/src/agent.rs.

## Phase 5 - US3 tương thích

Mở, resume và đọc lại hai phiên engine từ dữ liệu cũ.

- [x] T007 [US3] Dùng reader tuần tự ở các bước phục hồi trong sidecar/src/index.mjs và chạy các ca resume trong sidecar/test/.
- [x] T008 [US3] Kiểm tra hai engine trên bản macOS đóng gói theo specs/agent-sessions/109-recover-event-log/quickstart.md.

## Final Phase - Validation

- [x] T009 Chạy test và đo lại heap theo specs/agent-sessions/109-recover-event-log/quickstart.md.

## Dependencies and Parallel Execution

T001 → T002 → T004 → T006 → T007. Có thể soạn T003 và T005 cùng bước thiết kế dữ liệu kiểm thử. Sau tích hợp, chạy kiểm thử sidecar, Rust và frontend độc lập. Bàn giao lần lượt phục hồi, đọc theo lô rồi tương thích.
