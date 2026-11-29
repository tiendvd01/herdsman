# Implementation Plan: Hiển thị bảng Markdown dễ đọc trong hội thoại

**Branch** — `master` | **Date** — 2026-11-28 | **Spec** — [spec.md](spec.md)

## Summary

Dùng điểm ngắt từ tự nhiên để tính chiều rộng tối thiểu của cột Markdown. Tái sử dụng vùng cuộn ngang đang bao quanh bảng để đọc các cột khi khung hẹp.

## Technical Context

- **Language** — CSS trong frontend React/TypeScript của Herdsman.
- **Primary Dependencies** — Markdown dùng chung, bảng GFM và trình duyệt nhúng Tauri.
- **Storage** — Nội dung lấy từ tin nhắn hiện tại hoặc lịch sử như trước.
- **Testing** — Kiểm tra bố cục bằng trình duyệt và chạy Vitest, TypeScript.
- **Target Platform** — Desktop, ưu tiên macOS.
- **Performance Goals** — Dùng bố cục gốc của trình duyệt trong lúc phản hồi trực tiếp.
- **Scope** — Quy tắc ngắt dòng bên trong bảng Markdown. Trình hiển thị dùng chung cũng áp dụng quy tắc này cho bảng trong History và xem trước tệp.

## Constitution Check

- I và II — Chỉ thay đổi cách trình bày. Khi đóng app, agent tiếp tục chạy và tin nhắn được hiển thị từ nhật ký khi mở lại.
- III và V — Sử dụng luồng hiển thị hiện có, giữ nguyên quyền và giao tiếp với agent.
- IV — Giữ việc xử lý Markdown an toàn, dữ liệu đang stream và danh sách ảo. Trình duyệt tự tính lại bố cục khi khung đổi kích thước.
- VI — Giữ các lớp hiện có. Kiểm tra quy ước khoảng cách, màu chữ và viền theo token ở giao diện sáng và tối.
- Sau thiết kế, sáu nguyên tắc đều đạt. Bảng không có hành động chính hay trạng thái chọn riêng.

## Project Structure

- `src/styles/globals.css` chứa quy tắc bố cục Markdown và là nơi sửa lỗi.
- `src/components/conversation/Markdown.tsx` cung cấp bảng GFM và vùng cuộn.
- `tests/unit/render.test.tsx` kiểm tra đường hiển thị Markdown hiện có.
- [Nghiên cứu](research.md), [mô hình dữ liệu](data-model.md), [hợp đồng UI](contracts/markdown-table.md) và [hướng dẫn nghiệm thu](quickstart.md) mô tả thay đổi và cách kiểm tra.
