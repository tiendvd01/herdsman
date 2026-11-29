# Research: Độ rộng tối thiểu của cột Markdown

- **Decision** — Đặt `overflow-wrap: normal` cho bảng Markdown và dùng vùng `.hs-table` hiện có để cuộn khi bảng tràn.
- **Rationale** — Bảng có chiều rộng 100% và dùng bố cục cột tự động. `overflow-wrap: anywhere` từ vùng Markdown cho phép chiều rộng tối thiểu của một ô co đến mức vừa một ký tự. Cho phép trình duyệt dùng điểm ngắt tự nhiên giúp nhãn giữ nguyên từ và mô tả dài vẫn xuống dòng.
- **Alternatives considered** — Đặt độ rộng cố định cho cột đầu dễ lệch với nội dung và cỡ chữ. Buộc toàn bộ ô nằm trên một dòng làm bảng nhiều mô tả dài phải cuộn cả khi khung đủ rộng.
