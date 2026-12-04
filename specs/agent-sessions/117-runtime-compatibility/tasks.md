# Tasks — Runtime Compatibility

## Setup

- [x] T001 Chốt thiết kế và cách kiểm thử trong specs/agent-sessions/117-runtime-compatibility/plan.md.

## US1 — Tương thích runtime và SDK

- [x] T002 [P] [US1] Kiểm tra phiên bản, schema và fixture xuyên sidecar/src/socket.mjs, src-tauri/src/agent.rs và src/lib/events.ts (FR-001, SC-001).
- [x] T003 [US1] Khóa dependency phát hành và chạy kiểm tra SDK với scripts/prepare-macos-sidecar.mjs và .github/workflows/release-macos.yml (FR-002, SC-002).
- [x] T004 [US1] Hiển thị usage thiếu/lỗi trong src/components/layout/AccountUsage.tsx và kiểm tra tests/unit/usageIndicators.test.tsx (FR-002, SC-002).

## US2 — Kết quả tool

- [x] T005 [P] [US2] Truyền kết quả có kiểu, lưu riêng payload lớn và hiển thị bằng ToolCard trong sidecar/src, src-tauri/src và src/components/conversation (FR-003, SC-003).

## US3 — Chẩn đoán và bảo vệ dữ liệu

- [x] T006 [P] [US3] Ghi chẩn đoán đã lọc theo phiên, kiểm tra quyền và vòng đời bí mật, thêm xuất chủ động trong sidecar/src, src-tauri/src và src/components/conversation (FR-004, SC-004).

## US4 — Capability

- [x] T007 [US4] Xác minh SDK Claude hiện tại và scope từng capability trong research.md. Giữ capability theo provider trong src/components/composer/Composer.tsx và chạy hồi quy Claude/Codex (FR-005, SC-005).

## Validation

- [x] T008 Chạy toàn bộ quickstart và ghi kết quả vào specs/agent-sessions/117-runtime-compatibility/quickstart.md.
