# Tương thích runtime IPC

## Phiên bản và kết nối

- Phiên bản dây hiện tại là 1. App gửi `hello` và chờ sidecar trả đúng phiên bản, ID yêu cầu và ID phiên trước khi gửi lệnh hoặc `subscribe`. Sidecar phiên bản 1 đã phát hành tiếp tục kết nối bằng cùng handshake.
- Sidecar từ chối phiên bản không hỗ trợ và đóng kết nối. App báo cách tiếp tục bằng runtime tương thích. Phiên đúng phiên bản nhưng sai ID bị từ chối.
- Các phản hồi lệnh phải khớp ID yêu cầu và loại phản hồi của lệnh. `error` là phản hồi hợp lệ cho mọi lệnh.

## Kiểm tra và tương thích event

- [Schema chung](../../../../sidecar/src/runtime-contract.json) định nghĩa trường bắt buộc và tùy chọn. Node kiểm tra lệnh nhận qua socket. Rust kiểm tra phản hồi, batch phát lại và sự kiện trực tiếp. Webview kiểm tra event trước khi áp dụng.
- Event chưa biết có envelope hợp lệ được xem là bổ sung tùy chọn theo mặc định. Webview ghi nhận vị trí của event mà không áp dụng nội dung. Payload gốc và trường riêng của provider được giữ nguyên trong nhật ký.
- Event chưa biết với `required: true` dừng đồng bộ và báo cần cập nhật Herdsman. JSON hỏng hoặc event đã biết sai cấu trúc dừng ở phần lịch sử đã xác nhận và báo lỗi nối lại. Cursor không vượt event hỏng.
- Thay đổi phá vỡ ý nghĩa của trường hoặc event đã công bố cần tăng phiên bản. Tính năng mở rộng giữ nguyên ý nghĩa của payload cũ mới dùng trường tùy chọn.

## Kiểm chứng

[Fixture dùng chung](../../../../sidecar/test/fixtures/runtime-contract.json) được chạy qua Node, Rust và TypeScript. Các ca tích hợp kiểm tra phiên bản sai, ID phiên sai, kết nối lại, event bổ sung tùy chọn và giữ cursor khi gặp event lỗi.
