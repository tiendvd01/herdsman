# Data Model

- Phiên giữ ID, engine, địa chỉ terminal và trạng thái hiện có. Terminal live phải có đúng nhãn phiên, workspace và engine.
- Yêu cầu duyệt quyền gắn với một lượt và ID từ thứ tự event của phiên. Yêu cầu chuyển một chiều từ chờ sang có quyết định hoặc hủy. Replay phục hồi hiển thị, còn sidecar quyết định phản hồi có hiệu lực hay không.
- Trạng thái kết nối là tín hiệu riêng với trạng thái tiến trình. Chỉ snapshot hc thành công hoặc tín hiệu kết thúc xác nhận kết quả vòng đời.
