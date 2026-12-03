# Implementation Plan: Khôi phục và đọc nhật ký sự kiện theo lô

**Branch** `master` · **Date** 2026-12-03 · **Spec** [spec.md](spec.md)

## Summary

Phục hồi phần cuối bị cắt trước khi sidecar ghi tiếp. Đọc tuần tự bằng bộ đệm cố định, chuyển lịch sử qua socket theo từng đợt và giới hạn bộ nhớ gom lô trên đường vào GUI. Đường đọc lịch sử khi runtime đã dừng áp dụng cùng quy tắc lỗi.

## Technical Context

- **Stack** Node.js, Unix socket NDJSON, Rust/Tokio và Tauri trên macOS. Dùng thư viện có sẵn.
- **Storage** Giữ định dạng và thư mục nhật ký hiện có, cùng số thứ tự qua restart.
- **Limits** Khối đọc 64 KiB, mỗi bản ghi tối đa 8 MiB. Cầu nối gom tối đa 100 sự kiện hoặc 8 MiB mỗi lần phát. Mẫu hiệu năng 256 byte nội dung có ngân sách tăng heap 32 MiB cho riêng reader tại 10.000 và 100.000 sự kiện, đo trên máy phát triển macOS.
- **Testing** Contract tests Node, Rust tests, Vitest và kiểm tra app đóng gói khi có môi trường.

## Constitution Check

- Runtime vẫn do hc quản lý. Đóng app làm ngắt reader của client. Event đã ghi vẫn đọc được ở lần mở sau.
- Giữ định danh, thứ tự, dữ liệu gốc của engine và giao thức hiện có. Ca cắt đuôi và khởi động lại có regression test.
- Giữ mô hình quyền, lifecycle, cây tổ chức và hiển thị hiện hành. Lỗi đọc phát qua kênh lỗi phiên hiện có.
- Luồng đại diện là mở lại và đọc một phiên đang chạy; trước và sau thay đổi đều dùng dữ liệu địa phương, phát sinh 0 token đầu vào và 0 token đầu ra cho thao tác replay.
- Rà lại sau thiết kế: dùng các thành phần hiện có và không thêm dependency, không cần giải trình ngoại lệ.

## Project Structure

- `sidecar/src/eventlog.mjs` quản lý đọc, sửa phần cuối và ghi tiếp.
- `sidecar/src/socket.mjs` phát lịch sử từ cursor và chuyển sang live.
- `sidecar/src/index.mjs` đọc tuần tự dữ liệu phục vụ resume và khôi phục hàng chờ hiện có.
- `src-tauri/src/agent.rs` chuyển lô và lỗi tới GUI, cùng đường lịch sử lưu trên đĩa.
- `sidecar/test/` và Rust tests kiểm chứng hợp đồng.

## Design Artifacts

[Research](research.md) · [Data model](data-model.md) · [Socket contract](contracts/replay.md) · [Quickstart](quickstart.md)
