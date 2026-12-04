# Implementation Plan — /btw và /fork

## Summary

Dùng yêu cầu hỏi phụ native của Claude và API fork transcript độc lập. Herdsman định tuyến hai lệnh trong composer.

## Technical Context

Claude Agent SDK ghim 0.3.335 trong sidecar Node, Rust/Tauri lưu và khôi phục phiên, React hiển thị kết quả tạm thời và mở phiên đã fork.

## Constitution Check

- Agent tiếp tục trong terminal hiện tại khi đóng app. Fork nhập transcript bằng giao dịch lưu phiên và dùng luồng resume hiện có.
- Hỏi phụ không thêm event hội thoại và không yêu cầu quyền công cụ. Fork giữ thiết lập quyền gốc.
- Vùng hỏi phụ dùng Button và màu ngữ nghĩa của theme. Trạng thái chờ và lỗi có nhãn đọc được.
- Fork dùng 0 token đầu vào và đầu ra cho thao tác sao chép. Một lần hỏi phụ dự kiến bằng một lượt suy luận gồm ngữ cảnh hiện có và câu hỏi ngắn, với đầu ra ngắn. Mốc so sánh là hỏi cùng câu trong chat chính với ngữ cảnh tương đương, cộng lượng token từ tool call và lịch sử phát sinh nếu có. Dùng cơ chế native để hưởng cache ngữ cảnh. So sánh bằng cùng một transcript và dùng số liệu engine nếu có, hoặc ước tính kích thước ngữ cảnh và kết quả nếu engine không công bố usage.

## Project Structure

Adapter và socket ở sidecar/src. Lệnh Tauri và nhập transcript ở src-tauri/src. Composer và binding ở src. Kiểm tra hợp đồng trong sidecar/test và hành vi người dùng trong tests/unit.
