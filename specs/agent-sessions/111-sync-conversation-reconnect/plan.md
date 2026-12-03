# Implementation Plan — Đồng bộ hội thoại khi kết nối lại

**Date** — 2026-12-03
**Spec** — [RT-04](spec.md)

## Summary

Tiếp tục luồng cùng phiên từ vị trí GUI đã áp dụng. Kiểm tra chuỗi sự kiện ở bridge trước khi ghi trạng thái hoặc gửi lô, rồi đối chiếu cursor GUI trả về.

## Technical Context

- Dùng Node NDJSON, Tokio, Tauri và Zustand hiện có. Danh tính sự kiện là cặp session và seq.
- Tái sử dụng giao thức socket và giới hạn lô của RT-03. Kiểm tra mốc lịch sử ở thông điệp live.
- Đo 10.000 và 100.000 sự kiện trên macOS arm64. Từ baseline 305 ms và 1.730 ms, chọn ngưỡng nghiệm thu lần lượt 1 giây và 5 giây kể từ lần subscribe lại đến khi GUI xác nhận sự kiện cuối. Ngưỡng có khoảng dự phòng cho đọc bù khi phát hiện khoảng trống. Phép đo socket và kiểm tra hiển thị được ghi riêng trong quickstart.

## Constitution Check

- Nối lại luồng đọc cùng phiên, giữ vòng đời agent hiện có. Chi phí token bổ sung cho replay và đọc bù là 0 vì luồng này chỉ đọc lịch sử, không gửi prompt cho engine.
- Giữ cách xử lý quyền hiện có. Lịch sử offline chỉ truyền vị trí của yêu cầu quyền đã ẩn.
- Dùng thông báo tiếng Anh và thành phần giao diện hiện có. Kiểm thử contract, bridge và GUI.

## Project Structure

- `src-tauri/src/agent.rs` xác định chuỗi liên tục, đọc bù và phục hồi kết nối.
- `src/lib/events.ts`, `src/stores/useSessionStore.ts` và IPC xác nhận cursor đã áp dụng.
- `src/components/conversation/SessionView.tsx` hiển thị trạng thái đồng bộ.

## Design Artifacts

[Research](research.md) · [Data model](data-model.md) · [Contract](contracts/reconnect.md) · [Quickstart](quickstart.md)
