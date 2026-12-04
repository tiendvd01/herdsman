# Research

- Giữ nguồn trạng thái native hiện có. Chat đang trình bày activity_status như tác vụ nói chung, còn Agents có thể hiện thông báo trống dù đã có agent native.
- Dùng Trace hiện có của Herdsman cho dòng thu gọn và chi tiết của lượt chạy. [shadcn/ui Subagent](https://ui.shadcn.com/docs/ai-elements/base/subagent)
- Đọc quan hệ cha–con từ snapshot hc. Shell chạy sleep trong ảnh chỉ chứng minh có lệnh Bash. hc ghi nhận cả tiến trình không phải agent, nên quan hệ cha–con và bằng chứng nhận diện agent đều cần được kiểm tra. [hc manual](https://github.com/herdrdev/herdr-core/blob/master/crates/herdr-core/src/SKILL.md)
- Ưu tiên lịch sử và output đã có thay vì chạy thêm lượt model hay phân tích lời nhắn để đoán quan hệ giao việc.
