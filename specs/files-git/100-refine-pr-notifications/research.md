# Phase 0 Research

## Điều hướng thông báo

- **Quyết định** — Tái sử dụng `showNotification` cho mọi điều khiển mở của hàng. Xác minh hành vi hiện tại trước khi sửa mã điều hướng.
- **Lý do** — Hàng hiện là một nút dùng chung giữa hai tab và đã gọi `showNotification`. Hàm này chọn project, đặt đích bằng repository và số PR, rồi đánh dấu đã đọc. `Open on GitHub` trong chi tiết gọi đường dẫn ra trình duyệt.
- **Phương án đã cân nhắc** — Thêm một luồng điều hướng riêng cho nút mở sẽ lặp lại xử lý chọn project, tài khoản và PR ngoài danh sách theo dõi.

## Trình bày loại thông báo

- **Quyết định** — Lấy loại từ bộ phân loại hiện có, áp dụng màu nền và viền có sẵn theo vai trò lên khung hàng, dùng biểu tượng và chữ dành cho trình đọc màn hình. Giữ chip dùng trong toast.
- **Lý do** — Mỗi loại đã có vai trò và biểu tượng. Kiểu nút bên trong cần để lộ nền hàng ở cả hai trạng thái đọc. Chấm và nhãn chưa đọc cho trình đọc màn hình tiếp tục thể hiện trạng thái đọc.
- **Phương án đã cân nhắc** — Chỉ tô biểu tượng hoặc một dải nhỏ sẽ không phủ toàn khung như yêu cầu. Chỉ dùng màu sẽ mất khả năng phân biệt ở thang xám.
