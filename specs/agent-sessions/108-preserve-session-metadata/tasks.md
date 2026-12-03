# Tasks — Bảo toàn metadata phiên agent

**Input** — [Đặc tả](spec.md), [kế hoạch](plan.md), [nghiên cứu](research.md), [mô hình dữ liệu](data-model.md), [contract](contracts/session-metadata.md) và [nghiệm thu](quickstart.md).

## Format

`[ID] [P?] [Story] Mô tả kèm đường dẫn`. Các đường dẫn mã nguồn tính từ root của repo.

## Phase 1 — Setup

- [X] T001 Tạo fixture snapshot legacy dùng chung cho Node và Rust tại `sidecar/test/fixtures/session-metadata/`, gồm bản chỉ có ID, bản trước lượt đầu, `model: null`, trường chưa biết, JSON bị cắt và giá trị sai kiểu.

## Phase 2 — Foundational

- [X] T002 [P] Tách đọc metadata khỏi xử lý lỗi chung trong `sidecar/src/eventlog.mjs`. Trả trạng thái hợp lệ, thiếu, hỏng hoặc lỗi I/O. Áp dụng quy tắc “ID engine phải là chuỗi có nội dung” và kiểm tra kiểu trường đã biết nếu có. Ghi snapshot qua tệp tạm riêng cùng thư mục, đóng tệp và đổi tên làm bước commit cuối.
- [X] T003 [P] Thêm reader/writer metadata tương ứng ở `src-tauri/src/session_metadata.rs` và đăng ký module trong `src-tauri/src/lib.rs`. Tái sử dụng cơ chế `tempfile` hiện có và kiểm tra cùng fixture để thống nhất các trạng thái đọc với Node.

## Phase 3 — User Story 1 · Mở lại đúng phiên sau gián đoạn (P1, MVP)

**Nghiệm thu độc lập** — Dừng sidecar tại từng giai đoạn lưu. Mở lại phiên Claude hoặc Codex từ bản trước hoặc sau cập nhật. Kiểm tra cả phiên legacy và phiên mới.

### Tests

- [X] T004 [P] [US1] Thêm test tiến trình con dừng trước, trong và sau commit vào `sidecar/test/session-metadata.contract.test.mjs`. So sánh toàn bộ snapshot và kiểm tra tệp tạm còn sót không được đọc làm bản chính.
- [X] T005 [P] [US1] Kiểm tra History Claude và retry trong `src-tauri/src/commands/history.rs`. Kiểm tra thread Codex legacy chỉ có ID trong `sidecar/test/codex.contract.test.mjs`.

### Implementation

- [X] T006 [US1] Dùng snapshot mới trong `sidecar/src/index.mjs` cho khởi động, nhận ID, đổi quyền, đổi model và fallback. Chỉ cập nhật snapshot trong bộ nhớ sau commit. Giữ trường chưa thuộc patch và ý nghĩa `model: null`.
- [X] T007 [US1] Dùng ghi nguyên tử cho import Claude và mở Codex trong `src-tauri/src/commands/history.rs`. Rà thứ tự cập nhật metadata, session row và lịch sử để retry không tạo phiên trùng hoặc đè nhận diện còn dùng được.
- [X] T008 [US1] Nối luồng launch và Resume trong `src-tauri/src/agent.rs` và `src-tauri/src/commands/sessions.rs` với metadata hợp lệ, phiên thực sự mới và phiên đã khởi tạo nhưng chưa nhận ID. Đọc snapshot đã commit làm nguồn chính, kiểm tra agent khớp phiên và cho phép workspace đổi đường dẫn theo luồng hiện có.

## Phase 4 — User Story 2 · Nhận biết lỗi và thử phục hồi (P1)

**Nghiệm thu độc lập** — Thử mở phiên thiếu metadata, metadata hỏng, và phiên gặp lỗi đọc hoặc ghi. Với dữ liệu đủ tin cậy, Resume phải tiếp tục đúng phiên. Khi bằng chứng thiếu hoặc mâu thuẫn, giữ dữ liệu và cho phép thử lại sau khi khắc phục.

### Tests

- [X] T009 [P] [US2] Bổ sung ma trận lỗi Node tại `sidecar/test/session-metadata.contract.test.mjs`. Bao phủ hết dung lượng, từ chối quyền, lỗi đổi tên, lỗi lần lưu đầu, và việc lệnh hay callback báo thất bại khi metadata chưa commit.
- [X] T010 [P] [US2] Bổ sung test preflight và Resume trong `src-tauri/src/session_metadata.rs` và `src-tauri/tests/flow.rs`. Bao phủ ID từ row và event, bằng chứng xung đột, lỗi đọc, startup thất bại và việc không spawn engine mới khi lỗi.
- [X] T011 [P] [US2] Kiểm thử giao diện trong `tests/unit/session-metadata-recovery.test.tsx` cho lỗi mở, lỗi lưu, thông báo phục hồi và Resume cùng session ID.

### Implementation

- [X] T012 [US2] Triển khai phân loại phiên mới và phiên đã có bằng intent launch, dấu vết khởi tạo đã lưu và bằng chứng phiên trong `src-tauri/src/agent.rs` và `src-tauri/src/session_metadata.rs`. Kiểm tra snapshot đã commit, session row và record nhận diện cùng phiên. Chỉ phục hồi khi có ID nhất quán và chế độ quyền xác định được. Giữ bản hỏng trước khi thay thế.
- [X] T013 [US2] Nối luồng phục hồi và lỗi startup với `src-tauri/src/commands/sessions.rs`, `src-tauri/src/agent.rs` và `sidecar/src/index.mjs`. Dừng sớm khi không xác minh được danh tính. Truyền nguyên nhân kể cả lỗi xảy ra sau preflight và trước khi socket sẵn sàng.
- [X] T014 [US2] Giữ bằng chứng ID engine qua record nhận diện hiện có nếu lần ghi snapshot lỗi mà log còn ghi được, chặn việc mới khi trạng thái engine lệch snapshot và giữ Interrupt/Kill trong `sidecar/src/index.mjs`. Chỉ gửi xác nhận lệnh thay đổi sau khi lưu thành công.
- [X] T015 [US2] Vô hiệu hóa fallback tạo thread mới đối với ID phục hồi tại `sidecar/src/index.mjs` và `sidecar/src/engines/codex.mjs`. Giữ fallback hiện hành khi bản metadata khỏe mạnh và có bằng chứng thread chưa được dùng.
- [X] T016 [US2] Hiển thị lỗi lưu/đọc và kết quả phục hồi bằng tiếng Anh trên luồng sẵn có tại `src/components/conversation/SessionView.tsx`. Giữ Resume cùng phiên và kiểm tra nhãn dễ đọc ở hai theme.

## Phase 5 — Nghiệm thu và tích hợp

- [X] T017 Chạy bộ test Node, Rust, frontend và typecheck theo `specs/agent-sessions/108-preserve-session-metadata/quickstart.md`. Kiểm tra provider nhận đúng ID và chỉ phát sinh lượt từ prompt chủ động của người dùng.
- [X] T018 Chạy ma trận SC-001 đến SC-004 và ca GUI đóng rồi mở lại trong `specs/agent-sessions/108-preserve-session-metadata/quickstart.md`. Ghi nhận kết quả trên bản macOS đóng gói và số đo mở/lưu trước và sau thay đổi.

## Dependencies & Execution Order

- T001 → T002 và T003 → các story.
- US1 có thể nghiệm thu trước US2. T006 đến T008 thiết lập đường lưu và mở phiên mà T012 đến T015 mở rộng.
- T009 đến T011 có thể viết song song sau các thay đổi US1 liên quan. T016 nối vào kết quả từ T013. Nghiệm thu tích hợp sau cả hai story.

### Parallel Opportunities

- US1 có thể chạy song song T004 và T005 trên test Node và Rust.
- US2 có thể chạy song song T009, T010 và T011 trên ba bộ test độc lập.

## Implementation Strategy

### MVP First

Hoàn tất và nghiệm thu US1 để xác nhận quá trình lưu nguyên tử và tương thích phiên cũ.

### Incremental Delivery

Thêm US2 trước khi chốt RT-01, sau đó chạy ma trận crash, lỗi I/O và Resume ở cả hai engine.
