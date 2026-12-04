# Subagent display contract

- Chat hiện một dòng có thể mở rộng tại lượt giao việc, với nhãn và trạng thái có thể đọc được. Mở dòng để xem prompt, thông tin model, hoạt động và output khi có.
- Agents hiện agent native và agent terminal thuộc phiên đang chọn. Trạng thái trống chỉ hiện khi cả hai nguồn không có mục và đã tải xong. Lỗi truy xuất terminal được hiển thị cùng các mục native còn dùng được.
- Replay và cập nhật sống cùng dùng định danh ổn định. Khi lượt cha kết thúc, agent con vẫn dùng vòng đời của chính nó.
- Với lệnh Bash gọi trực tiếp `hc run --bg`, app chỉ hiện dòng subagent sau khi đối chiếu terminal được trả về, quan hệ cha–con, thời điểm chạy và dấu hiệu nhận diện agent. Nếu không xác minh được lượt Chat, agent đã xác nhận vẫn xuất hiện trong cây của phiên.
- Terminal đã bị dọn khỏi hc có thể không còn output. Trạng thái và kết quả native đã ghi vào lịch sử vẫn xuất hiện khi phát lại phiên.
