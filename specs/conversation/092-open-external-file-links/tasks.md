# Tasks — Mở tệp ngoài project từ Rich Conversation

## Phase 1 — Setup

- [X] T001 Verify the repository setup and the acceptance fixture in `specs/conversation/092-open-external-file-links/quickstart.md`.

## Phase 2 — Foundational

- [X] T002 Verify the existing file-tab activation and error paths in `src/stores/useFileStore.ts` and `src/components/conversation/MessageList.tsx`.

## Phase 3 — User Story 1 (P1)

Mở đúng tệp ngoài workspace từ một tin nhắn. Kiểm tra với bản nháp có khoảng trắng và liên kết có dòng hoặc cột.

- [X] T003 [P] [US1] Cover external absolute paths, read-only access and existing workspace resolution in `src-tauri/src/project_files.rs` (FR-001–FR-003, SC-001).
- [X] T004 [P] [US1] Cover inline, plain and Markdown links, tab selection and repeat open in `tests/unit/conversationFileLinks.test.tsx` (FR-001–FR-003, FR-005, FR-006, SC-001).
- [X] T005 [US1] Resolve opt-in absolute references for both metadata and reads in `src-tauri/src/project_files.rs` and `src-tauri/src/commands/files.rs` (FR-001–FR-003).
- [X] T006 [US1] Wire message links, wrapping and the existing tab behavior through `src/components/conversation/Markdown.tsx`, `src/components/conversation/fileLinks.tsx`, `src/components/conversation/MessageList.tsx`, `src/stores/useFileStore.ts`, `src/lib/api.ts` and `src/lib/devMock.ts` (FR-001–FR-003, FR-005, FR-006).

## Phase 4 — User Story 2 (P2)

Tiếp tục đọc nếu tệp không mở được. Kiểm tra đích thư mục, đích không tồn tại và tệp biến mất sau khi liên kết xuất hiện.

- [X] T007 [US2] Verify the existing no-link and failed-activation behavior for external files in `src-tauri/src/project_files.rs` and `tests/unit/conversationFileLinks.test.tsx` (FR-004, SC-003).

## Phase 5 — Validation

- [X] T008 Run frontend and Rust checks and validate the desktop scenarios where available using `specs/conversation/092-open-external-file-links/quickstart.md` (SC-001–SC-004).

## Dependencies & Execution Order

T001–T002 precede both stories. T003 and T004 can be written independently before T005 and T006. T007 exercises the completed open path. T008 checks the combined behavior.

## Implementation Strategy

Deliver US1 through the existing Files tabs, then check US2 against the same resolution rules. Use the quickstart to measure timing and first-attempt success in desktop acceptance.
