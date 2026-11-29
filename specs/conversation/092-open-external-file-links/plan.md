# Implementation Plan: Mở tệp ngoài project từ Rich Conversation

**Branch** — `master` | **Date** — 2026-11-28 | **Spec** — [Spec 092](spec.md)

## Summary

Cho phép đường dẫn tuyệt đối trong tin nhắn Rich Conversation mở tệp cục bộ ngoài workspace. Dùng lại trình nhận diện đường dẫn, cơ chế mở tab Files và chế độ chỉ đọc của tệp tuyệt đối. Việc kiểm tra đích và đọc tệp dùng cùng quy tắc phân giải.

## Technical Context

- React, TypeScript, TanStack Query và Rust/Tauri hiện có.
- Tệp UTF-8 cục bộ trong giới hạn của tab Files. Không có dữ liệu mới cần lưu.
- Kiểm tra bằng Vitest, TypeScript, Cargo và kịch bản desktop macOS trong [quickstart](quickstart.md).
- Kiểm tra đích khi hiển thị chỉ dùng thông tin hệ thống tệp. Nội dung được đọc sau thao tác mở. Mục tiêu là dưới 2 giây ở ít nhất 19 trong 20 lần thử với tệp nhỏ.

## Constitution Check

| Nguyên tắc | Áp dụng |
|------------|---------|
| I. Agent độc lập | Việc đọc tệp phục vụ UI. Tiến trình agent tiếp tục chạy khi người dùng đóng app. |
| II. Dữ liệu hội thoại | Tin nhắn cũ được hiển thị từ dữ liệu hiện có. Việc mở tệp không ghi vào transcript hay event log. |
| III. Người dùng kiểm soát | Chỉ đọc nội dung sau thao tác mở trong UI. Luồng duyệt tool của agent giữ nguyên. |
| IV. Hiển thị | Giữ Markdown đã lọc an toàn, cache kiểm tra đích và danh sách ảo. Liên kết dùng token màu và tiêu điểm hiện có, đường gạch chân làm dấu hiệu bổ sung trong theme sáng và tối. |
| V. Tương thích engine | Áp dụng trong lớp hiển thị dùng chung cho Claude và Codex. |
| VI. Cấu trúc project | Dùng tab Files của project chứa phiên. Đường dẫn tương đối dùng thư mục của phiên. |

Thiết kế và hợp đồng đã được đối chiếu lại với sáu nguyên tắc.

## Project Structure

- `src/components/conversation/` nhận diện đường dẫn trong tin nhắn, cho phép mở tệp tuyệt đối ngoài workspace và báo lỗi.
- `src/stores/useFileStore.ts` và `src/lib/api.ts` chuyển tùy chọn qua đường mở tệp hiện có. `src/lib/devMock.ts` mô phỏng đích mẫu.
- `src-tauri/src/commands/files.rs` và `src-tauri/src/project_files.rs` kiểm tra và phân giải đích.
- `tests/unit/conversationFileLinks.test.tsx` và các test trong `src-tauri/src/project_files.rs` kiểm tra hai phía.
- [Nghiên cứu](research.md), [mô hình dữ liệu](data-model.md), [hợp đồng](contracts/file-links.md) và [kiểm tra](quickstart.md) mô tả các bước thực hiện.
