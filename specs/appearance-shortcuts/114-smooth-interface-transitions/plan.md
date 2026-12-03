# Implementation Plan: Chuyển động giao diện Herdsman

## Summary

Dùng Motion cho sidebar, side panel, navigation rail, danh sách project và dấu hiệu tab session. Dùng CSS keyframe trên Command Palette để Radix quản lý vòng đời dialog và focus.

## Technical Context

React, TypeScript, Vite và Tauri WebView trên macOS. Dùng Motion React, Zustand hiện có và Vitest. Hiệu ứng dùng một khoảng thời gian tối đa 220 ms, với chuyển động rút ngắn khi đóng. Không thêm dữ liệu lưu, lệnh Tauri hoặc giao thức.

## Constitution Check

Giữ primitive Button, Tooltip và Radix Dialog cùng các token theme hiện có. Điểm nhấn tab dùng nền muted, viền và trạng thái aria-selected. Kiểm tra theme sáng/tối, bàn phím, giảm chuyển động và giới hạn kích thước. Thay đổi chỉ chạy ở frontend và không tạo lượt gọi agent.

## Project Structure

- `src/components/layout/` cho sidebar, navigation rail và tab workspace.
- `src/components/panels/RightPanel.tsx` cho panel phải.
- `src/components/command/CommandDialog.tsx` và `src/styles/globals.css` cho Command Palette.
- `tests/unit/` cho kiểm thử tương tác và hồi quy.
