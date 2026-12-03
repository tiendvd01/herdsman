# Contract — Lưu và mở lại metadata phiên

| Kết quả | Hành vi backend và sidecar | Hành vi trong Herdsman |
| --- | --- | --- |
| Phiên thực sự mới | Khởi tạo theo đúng engine và workspace đã chọn. | Mở phiên bình thường. |
| Metadata hợp lệ | Đọc bản đã commit, đưa ID hợp lệ vào resume khi có. | Mở đúng phiên, kể cả phiên legacy. |
| Metadata thiếu hoặc hỏng, ID xác minh được | Giữ dữ liệu cần phục hồi, ghi bản hợp lệ rồi tiếp tục đúng phiên. | Hiển thị thông báo tiếng Anh rằng metadata cần phục hồi và kết quả phục hồi. |
| Metadata thiếu hoặc hỏng, ID chưa xác minh được | Trả lỗi phục hồi và giữ dữ liệu. Dừng trước khi gọi engine. | Giải thích chưa xác minh được phiên và cho phép Resume khi lỗi đã được xử lý. |
| Lỗi I/O đọc | Trả lỗi đọc cùng bước khắc phục tùy loại lỗi. | Hướng dẫn kiểm tra quyền truy cập hoặc lưu trữ rồi thử lại. |
| Lỗi I/O ghi | Trả thất bại cho thao tác yêu cầu lưu. Giữ snapshot đã commit. Khi lỗi xảy ra trong callback engine, đưa runtime vào trạng thái lỗi nhìn thấy được và chặn việc mới nếu trạng thái đã lệch. | Hiển thị lỗi lưu kể cả khi lỗi phát sinh ngoài một thao tác GUI. |

Các đường mở hoặc resume dùng lỗi Tauri hiện có. Lệnh socket cần trả phản hồi lỗi qua cơ chế hiện hành và chỉ phát event xác nhận thay đổi sau khi lưu thành công. Nếu sự cố xảy ra trước socket, đường khởi động hoặc kết nối phải báo được nguyên nhân cho GUI. Thông báo dùng tiếng Anh và tránh đưa nội dung prompt, credential hoặc đường dẫn tuyệt đối vào dữ liệu chẩn đoán hiển thị.

Resume áp dụng cho cùng Herdsman session ID. Nếu agent còn chạy và GUI chỉ kết nối lại, giữ runtime hiện tại. Phục hồi metadata trong đường khởi động thực hiện khi runtime trước đã dừng. Các kiểm tra chéo Rust và Node phải chấp nhận cùng các fixture legacy và phân loại nhất quán.
