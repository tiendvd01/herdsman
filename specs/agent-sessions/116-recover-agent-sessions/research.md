# Research

## Xác minh tiến trình

Dùng snapshot hc lọc theo nhãn phiên, workspace và engine. Địa chỉ đã lưu có thể thiếu nếu app thoát giữa lúc hc tạo terminal và lúc ghi cơ sở dữ liệu. Dùng khóa theo phiên giữa các tiến trình app và kiểm tra snapshot trước khi tạo terminal. Đã cân nhắc dựa riêng vào địa chỉ đã lưu hoặc thử kết nối socket, cả hai đều thiếu thông tin trong thời gian sidecar khởi động.

## Hiệu lực của yêu cầu

Dùng danh sách chờ trong sidecar làm nguồn quyết định, với event yêu cầu và kết quả để phục hồi giao diện. Hủy hoặc dừng loại yêu cầu trước khi chờ engine. Đã cân nhắc tạo thời hạn chung. Giữ nguyên thời hạn do engine quy định và giữ yêu cầu còn hiệu lực qua ngắt GUI.
