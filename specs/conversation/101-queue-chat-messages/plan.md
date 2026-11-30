# Implementation Plan — Hàng chờ tin nhắn

## Technical Context

React composer, Zustand event projection, Tauri command bridge and Node sidecar. Claude uses streaming input, Codex uses App Server. Keep current engine versions.

## Constitution Check

1. The queue runs in the existing hc sidecar and survives GUI disconnect.
2. Store queued input in the session directory. Replay queue snapshots through the append-only event stream. Never edit engine transcripts.
3. Gate dispatch on a successful user turn. Stop pauses before interrupt. Keep existing approval handling.
4. Use the composer and theme tokens for the list and controls in both themes. Use English labels and keyboard-accessible buttons.
5. Keep both existing adapters and use normalized session events.
6. Keep one queue per existing session, with no additional dependency or organization level.

## Project Structure and Design

Implement queue lifecycle at the sidecar dispatch boundary, expose a restricted Tauri command and render the latest queue snapshot in the composer. See the data model and contract. Distinguish completed, interrupted, failed and uncertain delivery. Preserve compatibility with older event logs and immediate send.

## Complexity Tracking

A private durable queue is necessary for attachment recovery and to distinguish pending input from the transcript. The event projection carries text and attachment references. Image bytes stay in the existing attachment directory.
