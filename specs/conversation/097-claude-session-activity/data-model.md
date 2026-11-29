# Data Model — Hoạt động phiên

- Suy nghĩ công khai và kế hoạch là mục hoạt động văn bản có danh tính ổn định. Phần hoàn chỉnh thay nội dung đang stream.
- Checklist giữ ảnh chụp mới nhất của các mục đang chờ, đang tiến hành và đã hoàn tất. Lời gọi bị lỗi giữ ảnh chụp trước đó.
- Công việc nền nhận mô tả, tóm tắt, trạng thái, thời lượng, số lần dùng công cụ và token khi có. Mỗi lần chạy lại có danh tính riêng. Lượt chat hoàn tất khi công việc nền vẫn có thể chạy.
- Thông báo phiên có mức thông tin hoặc lỗi. Dòng cuối lượt hiển thị thời lượng và giờ kết thúc.
- Thứ tự sự kiện xác định trạng thái khi phát lại. Dữ liệu cũ không có các trường bổ sung vẫn được hiển thị.
