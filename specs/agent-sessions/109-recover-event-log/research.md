# Research

- **Reader tuần tự.** Baseline với nội dung 256 byte đo 13 ms và tăng heap 7 MiB ở 10.000 sự kiện, 118 ms và 105 MiB ở 100.000 sự kiện. Giữ NDJSON và quét theo khối để giới hạn bộ nhớ. Chỉ mục vị trí trên đĩa làm tăng chi phí phục hồi và migration.
- **Phục hồi tại lần mở để ghi.** Xác minh toàn bộ phần hợp lệ trước khi sửa đuôi. Hoàn thiện dấu xuống dòng của record cuối đã đầy đủ. Đường đọc chỉ bỏ qua đuôi dở dang. Giữ nguyên log khi thấy lỗi ở giữa.
- **Mức bền vững.** Event được xác nhận sau khi lần ghi đồng bộ trả thành công. Ghi lỗi cố gắng trả file về chiều dài cũ. Dữ liệu xác nhận có thể chịu process crash theo hành vi của hệ điều hành. RT-02 không bổ sung cam kết chống mất điện.
- **Giao thức.** Giữ `subscribe.from_seq` và từng frame sự kiện. Chờ socket ghi tiếp khi đầy và nhường event loop định kỳ. Hàng chờ live của client chậm thuộc RT-03.
