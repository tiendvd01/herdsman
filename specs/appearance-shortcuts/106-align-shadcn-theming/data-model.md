# Data Model

- **Palette** có id, tên, độ sáng light hoặc dark, màu nền, màu chữ và các màu tùy chọn đã hỗ trợ. Màu ghi rõ được ưu tiên. Màu thiếu suy từ các vai trò tương ứng của palette.
- **Vai trò** có khóa trong tập màu, tên biến CSS, cờ xuất tiện ích và quy tắc lấy màu mặc định.
- **Thiết lập** giữ chế độ System, Light hoặc Dark và id palette riêng cho mỗi độ sáng. Id không khả dụng dùng palette tích hợp mặc định cùng độ sáng.
