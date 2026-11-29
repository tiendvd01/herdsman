# Implementation Plan: Hoạt động Codex trong hội thoại

## Technical Context

Herdsman nhận thông báo Codex App Server qua JSON-RPC. Đối chiếu [App Server](https://learn.chatgpt.com/docs/app-server#items) và schema đi kèm Codex CLI 0.172.0. Chuẩn hoá vòng đời hoạt động ở sidecar. Các thẻ hội thoại và store hiện tại dựng lại dữ liệu từ sự kiện theo sequence.

- Ghép cập nhật reasoning, kế hoạch và công cụ vào mục đã mở. Ưu tiên dữ liệu cuối, lưu delta để khôi phục sau khi ngắt kết nối và giới hạn output lệnh.
- Dùng diff và tool card hiện tại. Thẻ Bash hiện trạng thái bằng chữ và đoạn xem trước có thể mở bằng bàn phím. Dùng màu ngữ nghĩa hiện tại cho cả theme sáng và tối.
- Thêm kiểm thử contract cho sự kiện trực tiếp và phát lại, kiểm thử reducer cho trạng thái cuối và kiểm thử thẻ cho output, mã thoát và tương tác bàn phím.

## Constitution Check

1. Tiến trình sidecar trong terminal tiếp tục khi ứng dụng đóng. Ứng dụng đọc lại nhật ký khi kết nối.
2. Sự kiện bổ sung tương thích lịch sử cũ. Nhật ký phiên gốc của Codex vẫn do Codex quản lý.
3. Phân quyền giữ luồng phê duyệt hiện tại và cùng định danh cho yêu cầu và công cụ.
4. Cập nhật từng mục theo định danh và dùng danh sách ảo hiện tại. Văn bản công cụ được render dưới dạng text, kế hoạch qua Markdown của app.
5. Adapter chuẩn hoá App Server thành sự kiện chung của Herdsman.
6. Tính năng nằm trong phiên thuộc workspace hiện tại, dùng chung store và các thành phần hội thoại.
