# Research — Thông tin hoạt động Claude

- Agent SDK cung cấp công cụ, session và vòng lặp dùng chung với Claude Code. Chọn đối chiếu thông tin hoạt động do SDK công bố. CLI có các bề mặt riêng như recap tự động. [Agent SDK](https://code.claude.com/docs/en/agent-sdk/overview) · [Interactive mode](https://code.claude.com/docs/en/interactive-mode)
- Dùng luồng partial cho suy nghĩ công khai và dùng nội dung đầy đủ khi block kết thúc. Subagent được báo ở cấp thông điệp hoàn chỉnh hoặc thông tin tiến độ của công việc. [Streaming](https://code.claude.com/docs/en/agent-sdk/streaming-output)
- Theo dõi tiến độ công cụ qua `tool_progress`, vòng đời nền qua `task_*`, thông báo nén và thử lại qua `system`. Bash đã có thẻ và đường dẫn đọc output riêng. [TypeScript message types](https://code.claude.com/docs/en/agent-sdk/typescript)
- Cập nhật checklist từ các lời gọi thành công. `TaskCreate` cấp ID trong kết quả có cấu trúc. `TaskList` có thể khôi phục danh sách của Claude, kể cả khi ứng dụng chưa nhìn thấy lúc tạo. Mức khả dụng phụ thuộc model. [Track todos](https://code.claude.com/docs/en/agent-sdk/todo-tracking)
- SDK báo token của vòng lặp chính theo lượt và chi phí lũy kế trong truy vấn nhiều lượt. Ghi nhãn tiền là tổng ước tính khi Claude báo phạm vi lũy kế. [SDK result types](https://code.claude.com/docs/en/agent-sdk/typescript#sdkresultmessage)
