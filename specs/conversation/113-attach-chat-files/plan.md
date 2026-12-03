# Implementation Plan · Đính kèm tệp vào chat

## Summary

Mở rộng ô soạn desktop, hàng chờ và lịch sử để giữ tên và nội dung tệp. Gửi ảnh PNG, JPEG, GIF, WebP theo đường hiện có. Chuyển định dạng còn lại cho Claude và Codex bằng tham chiếu tới bản sao cục bộ của phiên.

## Technical Context

React/Tauri nhận tệp từ trình chọn và WebView. Rust chuyển dữ liệu vào lệnh hàng chờ hiện có. Sidecar lưu tệp theo ID ngẫu nhiên trong thư mục riêng của phiên. Giới hạn 15 MiB mỗi tệp và 20 MiB tổng mỗi tin, tối đa 100 mục, phù hợp với giới hạn lệnh 32 MiB sau mã hóa.

## Constitution Check

- Agent vẫn chạy độc lập. Hàng chờ tham chiếu bản sao đã ghi trước khi xác nhận và tiếp tục phục hồi theo cơ chế hiện có.
- Event log chỉ thêm metadata tùy chọn. Lịch sử cũ tiếp tục đọc được. Không sửa transcript engine.
- Engine nhận đường dẫn cục bộ và áp dụng quyền đọc hiện có. Giao diện dùng thành phần Attachment hiện có, nhãn tiếng Anh và trạng thái lỗi có chữ.
- Tin chỉ có ảnh giữ nguyên đầu vào của engine và ngân sách token. Tin có tệp thường thêm ước tính khoảng 80 token cho phần hướng dẫn và đường dẫn của một tệp tên ngắn. Đọc tệp có chủ đích phát sinh token theo nội dung, ví dụ đọc 2 KiB mã nguồn khoảng 500 token đầu vào. Không thêm lượt gọi hay đầu ra bắt buộc. Kiểm tra lại theo kịch bản này trước merge nếu có số liệu engine.
- Dùng chung hàng chờ và các adapter, không thêm dependency hay lớp runtime.

## Project Structure

- `src/components/composer/` nhận và quản lý tệp nháp, `src/components/conversation/` hiển thị lịch sử.
- `src-tauri/src/commands/sessions.rs` chuyển lệnh và kiểm tra tệp lưu.
- `sidecar/src/index.mjs` lưu tệp, phục hồi, chuyển giao và phát metadata.
- Kiểm thử frontend và hợp đồng sidecar xác minh gửi, đọc, hàng chờ và phục hồi.

## Rà soát trước triển khai

Các task bao phủ FR-001 đến FR-008. T002 xử lý chọn/thả, gỡ và lỗi ở bản nháp. T001 và T003 chuyển giao tệp cho cả hai engine. T004 giữ metadata và bản sao qua hàng chờ, đồng thời giữ tương thích với lịch sử cũ. T005 và T006 xác minh các luồng và ghi rõ phần cần kiểm thử desktop.
