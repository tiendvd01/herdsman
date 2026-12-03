# Implementation Plan — Khôi phục prompt an toàn

**Date** — 2026-12-03\
**Spec** — [RT-05](spec.md)

## Summary

Đưa prompt từ Composer vào hàng đợi hiện có trước khi gửi Claude hoặc Codex. Khôi phục trạng thái trước khi mở socket và cho phép gửi lại mục chưa xác minh sau khi xác nhận.

## Technical Context

- React dùng mã UUID ổn định khi gửi lại cùng bản nháp sau lỗi transport. Rust chuyển lệnh vào sidecar và cập nhật lần sử dụng phiên.
- Node ghi ảnh trước khi thay thế file hàng đợi. Ghi dấu bàn giao ngay trước khi gọi engine, sau bước chuẩn bị. Dùng sự kiện lịch sử đã ghi để đối chiếu khi restart.
- Giữ lệnh và cấu trúc lưu trữ cũ để đọc dữ liệu hiện có. Bảo đảm cho process crash dựa trên ghi và đổi tên thành công, với việc mất điện ngoài phạm vi kiểm chứng của thay đổi này.

## Constitution Check

- Agent và hàng đợi sống trong sidecar do hc quản lý. Tắt GUI chỉ làm mất kết nối. Cơ chế phát lại sự kiện RT-04 tiếp tục dựng lại trạng thái.
- Gửi bình thường giữ nguyên nội dung, ảnh, mức suy luận và số lượt. Reconnect, đọc lại và yêu cầu lặp cùng mã dùng thêm 0 token đầu vào và 0 token đầu ra. Retry đã xác nhận có thể tốn lượng token của một lượt tương đương, gồm prompt, ảnh, ngữ cảnh và kết quả công cụ.
- Giữ nguyên quyền engine. Dùng Button và ConfirmDialog hiện có, giao diện tiếng Anh. Nhãn trạng thái có chữ, hành động xác nhận dùng màu chính của theme.
- Không thêm tầng lưu trữ hay dependency. Kiểm tra bằng contract test mất kết nối và dừng tiến trình với fixture cục bộ.

## Project Structure

- `sidecar/src/index.mjs` và `sidecar/src/engines/claude.mjs` xử lý trạng thái, ghi nhận bàn giao và phục hồi.
- `src-tauri/src/commands/sessions.rs`, `src/lib/api.ts` và `src/components/composer/` chuyển lệnh và hiển thị thao tác.
- `sidecar/test/prompt-queue.contract.test.mjs` và `tests/unit/composerExpand.test.tsx` kiểm tra đường đi chính.

## Design Artifacts

[Research](research.md) · [Data model](data-model.md) · [Contract](contracts/prompt-queue.md) · [Quickstart](quickstart.md)

## Review

Các nguyên tắc trên được áp dụng sau thiết kế. Phương án dùng hàng đợi sẵn có bao phủ các trạng thái với một nguồn dữ liệu theo phiên.
