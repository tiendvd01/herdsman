# Implementation Plan: Hiển thị lượt chạy subagent

**Branch**: `master` | **Date**: 2026-12-04 | **Spec**: [spec.md](spec.md)

## Summary

Hiển thị dòng Trace có thể mở ở vị trí giao việc trong Chat. Dùng chung phần chi tiết giữa Chat và Agents. Dùng sự kiện native đã ghi nhận và cây terminal hc cho quan hệ cha–con.

## Technical Context

- React, TypeScript, Zustand, TanStack Query và primitive Trace của repo.
- Sidecar Node.js nhận sự kiện Claude SDK và Codex App Server. Rust/Tauri đọc snapshot hc.
- Replay từ NDJSON hiện có. Phần output terminal phụ thuộc vào thời gian lưu của hc.
- Kiểm thử bằng Vitest, Node contract tests và Rust tests. Mục tiêu cập nhật trong 5 giây khi dữ liệu sẵn sàng.

## Constitution Check

- Giữ cấu trúc Project → Workspace → Session và dùng nhãn tiếng Anh, token theme và điều khiển bàn phím hiện có.
- Kịch bản đại diện là một lượt giao việc native và một lần xem agent được giao qua hc. Token phát sinh từ prompt cha, prompt con, hoạt động công cụ và kết quả của hai agent như hiện tại. Phần hiển thị phát sinh thêm 0 token đầu vào và 0 token đầu ra vì chỉ đọc sự kiện, snapshot và lịch sử đã có. Thao tác gửi tin có sẵn vẫn do người dùng kích hoạt.
- Đối chiếu sau thiết kế. Không thêm dependency, mô hình tổ chức, lượt gọi model hoặc thay đổi quyền điều khiển agent.

## Project Structure

- `src/components/conversation/`: vị trí và Trace của lượt chạy.
- `src/components/panels/`: danh sách Agents và chi tiết dùng chung.
- `src/stores/useSessionStore.ts`: replay trạng thái theo định danh.
- `sidecar/src/engines/`: sự kiện native và đọc output.
- `src-tauri/src/commands/agent_output.rs`: cây agent của hc.
- `tests/unit/` và `sidecar/test/`: ca hồi quy.
