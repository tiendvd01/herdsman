# Implementation Plan — Giới hạn tài nguyên cho client chậm

**Feature** · [110 / RT-03](spec.md)
**Date** · 2026-12-03

## Summary

Giới hạn thông điệp và dữ liệu chờ trên kết nối riêng của client. Dùng xác nhận lô từ GUI để tạo áp lực ngược xuyên suốt đường truyền và tự nối lại sau khi socket đóng.

## Technical Context

- Node sidecar dùng Unix socket và NDJSON. Rust dùng Tokio để đọc, gom lô và phát sự kiện Tauri. GUI áp dụng lô qua Zustand.
- Chọn giới hạn 32 MiB cho nội dung lệnh, 16 MiB cho nội dung khung phản hồi, 16 MiB + 1 cho hàng chờ ghi ở sidecar và tối đa 5 giây chờ socket thoát nghẽn. Kích thước tính theo byte UTF-8. Mỗi kết nối xử lý tối đa tám lệnh đồng thời.
- Bridge giữ một lô đang gửi, một phần tử trong kênh và một khung đang đọc. Lô mặc định tối đa 100 sự kiện hoặc 8 MiB. Một khung hợp lệ lớn hơn 8 MiB được gửi riêng.
- Dùng nhật ký RT-02 và vị trí đọc theo kết nối. Chạy kiểm tra tải với 10.000 và 100.000 sự kiện tổng hợp. Số đo trên máy phát triển được ghi trong quickstart.

## Constitution Check

- Đóng tab hoặc mất kết nối chỉ hủy việc chuyển dữ liệu. Runtime bên ngoài GUI tiếp tục chạy.
- Lịch sử đọc bù từ nhật ký hiện có. Giữ schema dữ liệu và giao thức version 1.
- Luồng theo dõi phiên Claude/Codex và đọc bù đều chỉ đọc sự kiện đã có. Token đầu vào và đầu ra tăng thêm 0 vì cả hai luồng đều không gọi engine.
- Xác nhận xác định lô theo mã riêng. Kiểm thử hợp đồng cùng đường lỗi đóng và nối lại. Lỗi giới hạn không chứa nội dung thông điệp.
- Không cần dependency, migration hay thay đổi UI.

## Project Structure

- `sidecar/src/socket.mjs` quản lý giới hạn socket theo client.
- `src-tauri/src/agent.rs` đọc khung theo giới hạn, gửi lô và nối lại.
- `src-tauri/src/commands/sessions.rs` và `src/lib/events.ts` nối xác nhận lô vào IPC.

## Design Artifacts

[Research](research.md) · [Data model](data-model.md) · [Contract](contracts/flow-control.md) · [Quickstart](quickstart.md)
