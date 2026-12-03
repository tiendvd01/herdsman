# Tasks — Đồng bộ hội thoại khi kết nối lại

## Phase 1 — Setup

- [X] T001 Xác nhận hợp đồng hiện tại và thiết kế trong plan.md, research.md và contracts/reconnect.md.

## Phase 2 — Foundational

- [X] T002 Kiểm thử cursor xác nhận và prefix bị thiếu trong src-tauri/src/agent.rs và tests/unit/sessionStore.test.ts.

## Phase 3 — US1 (P1)

**Independent test** — Nối lại qua mốc live và kiểm tra trạng thái cùng nội dung hội thoại.

- [X] T003 [US1] Dùng cursor GUI đã áp dụng trong src-tauri/src/agent.rs, src-tauri/src/state.rs, src-tauri/src/commands/sessions.rs, src/lib/api.ts, src/lib/events.ts và src/stores/useSessionStore.ts.

## Phase 4 — US2 (P2)

**Independent test** — Bỏ một sự kiện và đối chiếu prefix, cursor, trạng thái đọc bù.

- [X] T004 [US2] Phát hiện khoảng trống, đọc bù và báo trạng thái trong src-tauri/src/agent.rs và src/components/conversation/SessionView.tsx.

## Final Phase — Validation

- [X] T005 Chạy kiểm thử frontend, bridge và sidecar rồi lưu kết quả trong quickstart.md.
- [X] T006 Đo GUI trên bản macOS đóng gói và xác minh luồng Claude/Codex theo quickstart.md.

## Dependencies & execution

T001 → T002 → T003 → T004 → T005 → T006. Sau khi chốt hợp đồng, có thể chạy kiểm thử store và socket độc lập. US1 là luồng đầu tiên, US2 thêm phục hồi khoảng trống.
