# Quickstart — Turn timer and Stop

Run `pnpm exec vitest run tests/unit/turnTiming.test.tsx tests/unit/composerExpand.test.tsx` for the focused regression checks. Run `pnpm test` and `pnpm build` for frontend verification.

For desktop validation, open Claude and Codex sessions in Herdsman and send prompts that run for several seconds. Watch the counter while text streams, switch sessions, then return and verify elapsed time. Reopen the app while a turn is active to check replay. Exercise the approval prompt and Stop, confirming the draft is still present when Send returns. Repeat in light and dark themes and use Tab followed by Space to activate Stop.
