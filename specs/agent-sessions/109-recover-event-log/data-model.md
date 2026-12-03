# Data Model

- Nhật ký phiên chứa các sự kiện NDJSON theo số thứ tự nguyên dương tăng dần. Cho phép khoảng trống trong dữ liệu cũ.
- Cursor là số thứ tự loại trừ. Giá trị 0 đọc từ đầu. Client có thể gửi lại cursor cuối nhận để đọc tiếp.
- Lô là nhóm sự kiện theo thứ tự được chuẩn bị để phát tới GUI. Lỗi đọc kết thúc replay và giữ phần tiền tố đã nhận.
- Dấu xuống dòng phân cách bản ghi đã hoàn tất. Bản ghi cuối hợp lệ thiếu dấu phân cách được giữ. Phần đuôi JSON chưa hoàn chỉnh có thể bỏ khi mở để ghi.
