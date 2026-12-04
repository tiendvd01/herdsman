# Implementation Plan: Khôi phục phiên và yêu cầu duyệt quyền

**Spec**: [spec.md](spec.md)  
**Date**: 2026-12-04

## Summary

Xác minh quyền sở hữu phiên qua hc trước khi Resume. Khi mở hội thoại, giữ nguyên vòng đời của phiên và phát lại lịch sử. Vô hiệu hóa yêu cầu duyệt quyền ngay tại ranh giới hủy hoặc dừng.

## Technical Context

Rust/Tauri quản lý tiến trình hc và bridge. Node sidecar lưu event và giữ quyết định đang chờ. React hiển thị trạng thái, lịch sử và Resume. Mục tiêu nghiệm thu là macOS đóng gói với Claude và Codex.

## Constitution Check

- Tiến trình vẫn chạy trong hc và sống qua đóng GUI. Event log và cursor hiện có phục vụ replay.
- Quyết định được kiểm tra tại sidecar. Lỗi ghi hoặc trạng thái chưa xác minh không được dùng làm căn cứ cấp quyền hoặc khởi động thêm tiến trình.
- Tái sử dụng nút Resume, permission card và token giao diện có sẵn.
- Kịch bản đại diện là reopen giữa lượt, phê duyệt sau reconnect, Stop và Resume. Mỗi thao tác vòng đời bổ sung 0 token đầu vào và 0 token đầu ra so với cùng lượt hiện tại. Reconnect và Stop chỉ xử lý trạng thái cục bộ, Resume chỉ khôi phục danh tính phiên. Phản hồi sau Resume chỉ phát sinh khi người dùng gửi công việc mới.

## Project Structure

- Rust: `src-tauri/src/agent.rs`, `src-tauri/src/commands/sessions.rs`, `src-tauri/src/hc.rs`.
- Sidecar: `sidecar/src/index.mjs`, `sidecar/src/socket.mjs`, `sidecar/test/permission.contract.test.mjs`.
- Frontend: `src/components/conversation/SessionView.tsx`, `src/stores/useSessionStore.ts`.

## Complexity Tracking

Dùng khóa file theo phiên và tên terminal duy nhất của hc để bảo vệ lúc khởi động. Khóa được hệ điều hành giải phóng khi app thoát. hc tiếp tục quản lý tiến trình đã khởi động. Snapshot yêu cầu ở ranh giới replay/live khôi phục trạng thái giao diện nếu ghi kết quả duyệt quyền thất bại.
