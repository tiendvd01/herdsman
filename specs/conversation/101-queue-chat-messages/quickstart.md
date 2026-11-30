# Validation

Run `pnpm test`, `pnpm --dir sidecar test`, `pnpm typecheck` and `cargo test --manifest-path src-tauri/Cargo.toml`. In `pnpm tauri dev`, repeat on Claude and Codex: start a long turn, queue three messages including one with an image, cancel the middle one and verify the other two start separate turns in order. Repeat with Stop, approval and closing and reopening the app. Verify the queue pauses on Stop or error and continues when explicitly resumed. Check the controls in light and dark themes.
