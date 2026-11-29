# Implementation Plan — Turn timer and Stop

**Branch** · `master`  
**Date** · 2026-11-29  
**Spec** · [Turn timer and Stop](spec.md)

## Summary

Derive the active turn's start from existing session events. Display elapsed time in the live conversation row and switch the composer's primary action between Send and Stop.

## Technical Context

- React, TypeScript, Zustand and the existing virtualized conversation in the Tauri app.
- Replayable session status events already carry timestamps. Use the existing interrupt command for Stop.
- Restrict one-second updates to the live timer and calculate elapsed time from the original timestamp.
- Verify with Vitest, TypeScript and the frontend production build.

## Constitution Check

| Principle | Design check |
| --- | --- |
| I. Agent independence | Closing the app leaves the agent running. Reopening replays the start timestamp. |
| II. Conversation durability | Existing event history supplies the timestamp and completed-turn summary. |
| III. Developer control | Stop remains available while agent approval is pending. Existing permission decisions retain their behavior. |
| IV. Rich and responsive | The timer updates in its own component. Streaming and virtualization stay in place. |
| V. Engine compatibility | Common session events and the existing interrupt action serve Claude and Codex. |
| VI. Simple organization | The existing session view and composer cover the change. |

Use the shared button variants and theme tokens. Stop uses the destructive role, a filled square and the English label `Stop`. The timer uses secondary text and tabular numerals. Check both themes and ensure the arrow and square distinguish the actions without color.

## Project Structure

- `src/stores/useSessionStore.ts` tracks the active start timestamp during event replay.
- `src/components/conversation/MessageList.tsx` renders the timer alongside streaming content.
- `src/components/conversation/SessionView.tsx` passes the active state through permission waits.
- `src/components/composer/Composer.tsx` handles the primary action.
- `tests/unit/turnTiming.test.tsx` and `tests/unit/composerExpand.test.tsx` cover behavior.

## Design Artifacts

[Research](research.md) · [Data model](data-model.md) · [UI contract](contracts/turn-controls.md) · [Quickstart](quickstart.md)
