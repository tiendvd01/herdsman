# Tasks: Hiển thị lượt chạy subagent

## Phase 1: Setup

- [x] T001 Verify active spec and app primitives in .specify/feature.json and src/components/ui/trace.tsx

## Phase 2: Foundation

- [x] T002 Extend native subagent event projection and shared detail in src/stores/useSessionStore.ts and src/components/panels/SubagentDetail.tsx

## Phase 3: US1 — Chat

Independent test: real native delegation renders a row, while Bash remains a tool.

- [x] T003 [US1] Render a disclosure row at native delegation in src/components/conversation/MessageList.tsx and src/components/conversation/conversationRows.ts
- [x] T004 [US1] Normalize child lifecycle and metadata in sidecar/src/engines/codex.mjs and cover the notifications in sidecar/test/codex.contract.test.mjs

## Phase 4: US2 — Agents

Independent test: the selected session shows its native and hc agents with accurate empty/error states.

- [x] T005 [P] [US2] Classify hc child agents in src-tauri/src/commands/agent_output.rs and src-tauri/src/hc.rs
- [x] T006 [US2] Fix Agents list and reuse detail in src/components/panels/RightPanel.tsx

## Phase 5: US3 — Reopen

Independent test: replay and later updates preserve one row and final output.

- [x] T007 [US3] Restore Codex child identity from sidecar/src/index.mjs and verify replay in tests/unit/activityTrace.test.tsx

## Final phase

- [x] T008 Run automated checks for the scenarios in specs/conversation/119-display-subagent-runs/quickstart.md

## Dependencies and delivery

T001 → T002 → T003/T004 → T006/T007 → T008. The Rust task T005 can run alongside T003. Deliver the native Chat row first, followed by the Agents list and replay checks.

## Verification

- Frontend build and TypeScript checks passed. Vitest passed 438 tests.
- Sidecar passed 86 tests, including Codex child discovery, steering and output after sidecar restart.
- Rust passed 97 tests, including the hc parent/child flow. Four existing opt-in tests were ignored.
- Interactive desktop verification with real native Codex and Claude delegations in both themes remains unverified.
