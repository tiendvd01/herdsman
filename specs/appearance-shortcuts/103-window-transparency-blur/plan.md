# Implementation Plan: Độ trong suốt và độ mờ cửa sổ

> Tài liệu lịch sử. Tính năng đã được gỡ. Xem [trạng thái hiện tại](spec.md).

**Branch**: `master` | **Date**: 2026-11-30 | **Spec**: [Đặc tả](spec.md)

## Summary

Thêm hai thanh trượt Appearance, lưu vào UI store và áp dụng tại AppShell. Dùng lớp nền của theme có alpha cho độ trong suốt và AppKit để điều chỉnh độ hòa trộn nền mờ phía sau cửa sổ.

## Technical Context

- **Stack**: React, TypeScript, Zustand, Tauri 2 và AppKit qua objc2 có sẵn.
- **Storage**: UI store hiện có trên từng máy.
- **Target**: Cửa sổ chính macOS. Nền đặc cho web preview và môi trường không hỗ trợ.
- **Testing**: Vitest cho control và rehydration, Cargo cho phần native, thao tác trên máy macOS theo quickstart.

## Constitution Check

Đạt trước nghiên cứu và sau thiết kế. I–III: cấu hình giao diện không chạm lifecycle, event hoặc quyền agent. IV: hội thoại và nội dung vẫn render như hiện tại. V: không chạm engine và giao thức hc. VI: dùng store sẵn có, không đổi tổ chức workspace. Giữ token theme, nhãn tiếng Anh, focus rõ ràng và kiểm tra cả theme sáng lẫn tối. Mức phần trăm bổ sung thông tin độc lập với màu. Kiểm tra lưu và khôi phục cài đặt.

## Project Structure

- `src/stores/useUiStore.ts`, `src/components/settings/SettingsView.tsx`: lưu và chỉnh lựa chọn.
- `src/components/layout/AppShell.tsx`, `src/styles/globals.css`: áp dụng hiệu ứng trên nền cửa sổ.
- `src-tauri/src/commands/settings.rs`, `src-tauri/tauri.conf.json`: cửa sổ trong suốt và nền AppKit.
- `tests/unit/settingsView.test.tsx`: kiểm tra luồng Appearance và khôi phục.
