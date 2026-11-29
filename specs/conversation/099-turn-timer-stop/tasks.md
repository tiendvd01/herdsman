# Tasks — Turn timer and Stop

## Phase 1 · Setup

- [x] T001 Verify replay, status transitions and the interrupt path against `src-tauri/src/agent.rs`, `src/lib/events.ts` and `src/components/composer/Composer.tsx`.

## Phase 2 · Foundational

- [x] T002 Derive the active timestamp from session events in `src/stores/useSessionStore.ts`.

## Phase 3 · User Story 1 - Xem thời gian chạy

Independent test · Replay a working session, advance the clock and verify duration until the turn ends.

- [x] T003 [US1] Cover live ticks, replay, permission waits, session isolation, and turn completion in `tests/unit/turnTiming.test.tsx`.
- [x] T004 [US1] Render the elapsed indicator and connect working and blocked states in `src/components/conversation/MessageList.tsx` and `src/components/conversation/SessionView.tsx`.

## Phase 4 · User Story 2 - Dừng lượt từ vị trí Send

Independent test · Activate Stop during work and approval waits. Check draft retention and restoration of Send.

- [x] T005 [US2] Cover Stop, request errors, and Send restoration in `tests/unit/composerExpand.test.tsx`.
- [x] T006 [US2] Switch the shared primary action and remove the old interrupt button in `src/components/composer/Composer.tsx`.

## Phase 5 · Validation

- [x] T007 Add feature 099 to `specs/README.md` and verify the feature against its UI contract.
- [x] T008 Run frontend regression checks and production build per `specs/conversation/099-turn-timer-stop/quickstart.md`.

## Dependencies & Execution Order

T001 precedes both stories. T003 and T005 can run independently. T004 follows T002 and T003. T006 follows T005. T007 and T008 follow both stories.

## Implementation Strategy

Deliver the timer and Stop as independent user journeys. Run the combined checks after integrating them.
