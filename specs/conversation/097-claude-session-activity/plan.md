# Implementation Plan — Hoạt động phiên Claude trong hội thoại

**Branch** `master` | **Date** 2026-11-29 | **Spec** [spec.md](spec.md)

## Summary

Chuẩn hóa thông tin phiên Claude trong sidecar và dùng lại thẻ công cụ, dòng suy nghĩ, checklist và thông báo của hội thoại. Chỉ bổ sung mục trạng thái cập nhật theo danh tính công việc khi các thẻ hiện có không đủ.

## Technical Context

- Runtime Node.js 20+, JavaScript ESM và Claude Agent SDK 0.3.329 từ lockfile.
- React, TypeScript, Zustand, danh sách ảo và token theme hiện tại.
- Event log NDJSON, Unix socket và relay JSON của Rust. Các trường mới có tính bổ sung.
- Kiểm thử bằng Node test runner, Vitest, kiểm tra kiểu, build và kiểm thử relay Rust.
- Kiểm tra hành vi trên macOS. Chỉ mục đang sửa cập nhật khi phát lại theo thứ tự số thứ tự sự kiện.

## Constitution Check

| Nguyên tắc | Kiểm tra trước và sau thiết kế |
|------------|-------------------------------|
| I. Agent độc lập | Sidecar ghi nhận hoạt động kể cả khi cửa sổ đóng. |
| II. Hội thoại bền vững | Event tuần tự và có thể phát lại. Transcript Claude và dữ liệu cũ tương thích. |
| III. Developer kiểm soát | Dùng đường phê duyệt, interrupt và tác vụ shell hiện có. |
| IV. Hiển thị giàu thông tin | Dùng danh sách ảo, token theme, văn bản an toàn, trạng thái có nhãn và mở bằng bàn phím trong hai theme. |
| V. Tương thích engine | UI đọc sự kiện chung, giữ SDK hiện tại và dữ liệu resume. |
| VI. Project, workspace, session | Gắn hoạt động vào phiên hiện tại. |

## Project Structure

- `sidecar/src/engines/claude.mjs` và `claude-activity.mjs` chuyển các thông điệp Claude thành sự kiện hội thoại.
- `src/lib/types.ts`, `src/stores/useSessionStore.ts`, `src/components/conversation/MessageList.tsx` và `ToolCard.tsx` xử lý dữ liệu bổ sung và hiển thị.
- `sidecar/test/claude-model.contract.test.mjs`, `tests/unit/sessionStore.test.ts` và `tests/unit/toolCard.test.tsx` kiểm tra hợp đồng và hành vi.
- [Nghiên cứu](research.md), [mô hình dữ liệu](data-model.md), [hợp đồng](contracts/conversation-activity.md) và [kiểm thử](quickstart.md).

## Complexity Tracking

Bộ theo dõi hoạt động nằm trong adapter Claude để gom các thông điệp theo danh tính. Dùng chung store, giao diện và cơ chế ghi/phát lại hiện có.
