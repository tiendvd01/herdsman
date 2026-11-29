# Research: Tin nhắn gần nhất ở đầu hội thoại

| Decision | Rationale | Alternatives considered |
|----------|-----------|-------------------------|
| Xử lý trong danh sách hội thoại dùng chung | Codex và Claude đã cấp cùng loại tin nhắn cho khung chat. | Hai đường riêng theo engine sẽ lặp lại hành vi. |
| Dùng thứ tự hàng từ vị trí cuộn và phép đo của danh sách ảo | Hàng có thể bị gỡ khỏi DOM khi cách xa vùng đọc. Bộ đo vẫn cho biết hàng nào đang ở mép trên. | Theo dõi riêng phần tử DOM chỉ có dữ liệu khi hàng còn được render. |
| Đặt dải xem trước ngay trên vùng cuộn | Giữ bản xem trước cố định, với một dòng độc lập với chiều cao tin gốc. | Lớp phủ cần xử lý phần transcript và mục focus bị che. |
| Cuộn về hàng gốc bằng chỉ số | Điều hướng được sau khi hàng đã rời DOM; dùng cơ chế căn và đo lại sẵn có. | Điều hướng theo phần tử DOM cần phần tử có sẵn. |
