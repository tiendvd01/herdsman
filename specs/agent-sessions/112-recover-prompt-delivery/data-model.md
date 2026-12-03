# Data model — RT-05

- **Queue entry** có UUID theo phiên, nội dung không rỗng, danh sách ảnh theo mã tệp, mức suy luận, nguồn và trạng thái waiting, dispatching hoặc uncertain.
- **Seen** giữ mã đã lưu trong phạm vi phiên, kể cả khi đã gửi hoặc xóa.
- **Waiting** giữ qua restart và có thể tiếp tục khi hàng đợi được mở. **Dispatching** chuyển sang uncertain khi mất runtime, trừ khi lịch sử đã ghi nhận đúng mã. **Uncertain** chờ xóa hoặc gửi lại có xác nhận.
- Ảnh giữ nguyên mã qua retry. Khi xóa mục đã từng bàn giao, giữ ảnh để bảo toàn tham chiếu lịch sử tiềm năng.
