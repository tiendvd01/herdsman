# Research

- Claude SDK nhận câu trả lời qua `canUseTool` và `updatedInput.answers`, khóa theo nội dung câu hỏi. Nhiều lựa chọn ghép bằng dấu phẩy.
- Schema Codex App Server định nghĩa `item/tool/requestUserInput`, trả map theo ID với mảng `answers`. Bật tính năng Default mode trong tiến trình do Herdsman quản lý.
- Dùng luồng pending hiện tại để phát lại khi khởi động lại app và giữ giao thức tương thích.
