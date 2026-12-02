# Implementation Plan: Chuẩn hóa cấu trúc theme theo shadcn/ui

**Branch**: `master` | **Date**: 2026-12-02 | **Spec**: [spec.md](spec.md)

## Summary

Ánh xạ palette hiện tại sang bộ token shadcn. Dùng CSS mặc định sáng và tối được sinh từ hai palette tích hợp, cùng thang bo góc và các primitive sẵn có.

## Technical Context

- TypeScript, React, Tailwind CSS 4, Radix và Tauri 2 trên macOS.
- Giữ định dạng theme JSON, định danh palette, lưu thiết lập và luồng áp dụng theme hiện có.
- Kiểm thử bằng Vitest, TypeScript và Vite build. Đổi theme cập nhật trong lượt render hiện tại.
- Phạm vi gồm registry, CSS toàn cục, primitive dùng chung, sidebar, thẻ và biểu đồ hiện có.

## Constitution Check

- I–III. Thay đổi chỉ ở hiển thị. Luồng agent, quyền và khôi phục session giữ nguyên.
- IV. Duy trì render biểu đồ theo nhu cầu và fallback source.
- V–VI. Giữ giao diện engine và mô hình Project → Workspace → Session. Dùng registry và primitive shadcn/Radix hiện có.
- Kiểm tra sau thiết kế. Các vai trò nhấn, lựa chọn, lỗi và tiêu điểm được kiểm tra ở hai theme mặc định. Dùng nhãn, biểu tượng, gạch dưới hoặc viền để hỗ trợ nhận biết trạng thái. Giữ nhãn tiếng Anh.
- Complexity Tracking. Các giá trị mặc định CSS dùng generator hiện tại để tránh duy trì hai bảng màu.

## Project Structure

- `src/theme/`, `scripts/gen-theme-css.mjs` và `src/styles/` quản lý vai trò, mặc định và tiện ích.
- `src/components/ui/`, `src/components/layout/` và `src/components/conversation/Chart.tsx` dùng các vai trò tương ứng.
- `tests/unit/theme*.test.*` kiểm tra palette, CSS sinh tự động và tương thích.
- [Research](research.md), [Data model](data-model.md), [Theme contract](contracts/theme.md), [Quickstart](quickstart.md).
