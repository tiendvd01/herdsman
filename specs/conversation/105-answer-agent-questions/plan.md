# Implementation Plan: Trả lời câu hỏi của agent

Dùng giao thức socket và card đang chờ có sẵn. Hai adapter chuyển dữ liệu câu hỏi sang cùng định dạng, sau đó chuyển đáp án về giao thức gốc. React dùng các phần tử form có nhãn, dùng được bằng bàn phím và tận dụng token giao diện hiện có. Nút gửi dùng kiểu primary, trạng thái chọn có chỉ dấu radio/checkbox ngoài màu.

## Constitution Check

1. Sidecar tiếp tục chờ độc lập khi app đóng. Kiểm tra kết nối lại qua socket.
2. Yêu cầu và kết thúc dùng event hiện tại. Không thêm đáp án vào event log của Herdsman.
3. Người dùng chủ động gửi hoặc bỏ qua. Luồng duyệt công cụ và Stop dùng cơ chế hiện hành.
4. Form hiển thị nội dung agent dưới dạng văn bản. Dùng token chung của theme sáng và tối.
5. Adapter Claude và Codex chịu trách nhiệm về định dạng gốc. Giao diện dùng chung.
6. Form nằm trong hội thoại của session tương ứng.
