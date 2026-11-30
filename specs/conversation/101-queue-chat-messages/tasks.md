# Tasks — Hàng chờ tin nhắn

## Setup and Foundation

- [X] T001 Inspect existing submit, recovery and event replay paths in sidecar/src/index.mjs and src/stores/useSessionStore.ts.
- [X] T002 Define typed queue actions and snapshots in src-tauri/src/commands/sessions.rs, src/lib/api.ts and src/lib/types.ts.

## User Story 1 — Queue messages (P1)

- [X] T003 [US1] Cover FIFO and no overlap in sidecar/test/prompt-queue.contract.test.mjs.
- [X] T004 [US1] Persist UUID, nonempty text, images and reasoning and dispatch one item per successful user turn in sidecar/src/index.mjs and sidecar/src/engines/claude.mjs (FR-001–003, FR-008; SC-001–002).
- [X] T005 [US1] Submit from the composer while retaining Stop in src/components/composer/Composer.tsx (FR-001).

## User Story 2 — See and cancel (P2)

- [X] T006 [US2] Project per-session queue and cancel waiting entries in src/stores/useSessionStore.ts and src/components/composer/Composer.tsx (FR-002, FR-004; SC-004).

## User Story 3 — Pause and recover (P2)

- [X] T007 [US3] Cover Stop, failure, uncertain delivery and reconnect in sidecar/test/prompt-queue.contract.test.mjs.
- [X] T008 [US3] Wire pause, resume and restart recovery in sidecar/src/index.mjs and src/components/composer/Composer.tsx (FR-005–007; SC-003).

## Validation

- [X] T009 Run the automated checks and verify the available scenarios in specs/conversation/101-queue-chat-messages/quickstart.md.

## Dependencies

Foundation precedes US1. US2 and US3 extend the same queue and are tested independently after US1. The frontend projection and sidecar contract tests can be prepared independently after the contract is established. Deliver the FIFO path first, then cancellation and recovery.

## Verification

- Sidecar contract suite passed, including Claude SDK and Codex fixture coverage. The focused restart contract also passed with an unconfirmed dispatch.
- A live Codex App Server test completed two turns in queue order.
- Rust unit and integration suites passed. Targeted composer, session store and image tests passed.
- The complete frontend suite reports one failure in the pre-existing terminal color edit in `src/components/terminal/WorkspaceTerminal.tsx`.
- Desktop walkthrough in both themes and the user timing study remain unmeasured.
