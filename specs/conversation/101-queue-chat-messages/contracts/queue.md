# Queue Contract

The Tauri command `session_prompt_queue` accepts `{ id, action }`. Actions are `enqueue` with `message_id`, `text` and `images`, `cancel` with `message_id`, and `resume`. Enqueue uses the session's selected reasoning effort.

The sidecar accepts `queue_prompt`, `cancel_queued_prompt` and `resume_prompt_queue`. Enqueue and cancel use `id` for the message UUID. Enqueue takes `text`, optional `images` and optional `reasoning_effort`. A successful reply confirms the durable queue operation. Enqueue with a previously confirmed ID is idempotent.

The append-only `prompt_queue` event exposes `reason` and ordered `entries` with `id`, `state`, `text` and attachment references. Reconnect replays snapshots through the normal session stream. Existing events retain their shapes.
