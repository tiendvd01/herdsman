# UI Contract · AI chat Claude và Codex

| Bề mặt | Hợp đồng quan sát được | Liên kết đặc tả |
| --- | --- | --- |
| Chat và Message Scroller | Một viewport. Stream theo khi đang ở cuối, giữ vị trí khi đọc phía trên, có nút về cuối. Hiện đúng một ghim khi tin người dùng gần nhất hoàn toàn phía trên, kích hoạt ghim cuộn tới tin gốc kể cả khi hàng chưa được mount. | FR-001, FR-002 |
| Tool và Reasoning | Hoạt động theo thứ tự trong lượt. Chi tiết hoàn tất mặc định đóng. Mở được tên/trạng thái, lệnh đầy đủ, đầu ra, diff và liên kết khi có. | FR-003 |
| Prompt Input và Model Selector | Một lần gửi tạo một yêu cầu. Enter gửi, Shift+Enter xuống dòng, giữ luồng slash và ảnh. Expand/Collapse và resize giữ nháp, caret và focus. Điều khiển model/effort chỉ hiện theo capability. | FR-004 |
| Queue | Nút thu gọn dùng được với bàn phím. Khi thu gọn vẫn hiện số tin và trạng thái tạm dừng. Mở để xem thứ tự, hủy tin chưa chuyển, xem lý do và tiếp tục khi đủ điều kiện. Stop vẫn độc lập với thao tác thu gọn. | FR-005 |
| Confirmation | Nội dung lệnh hoặc diff hiện trước Allow/Deny. Lựa chọn dùng đúng ID phiên và request và hiện phản hồi khi lỗi. | FR-006 |
| Questionnaire | Một câu mỗi lần, Back/Next giữ các giá trị, hỗ trợ nhập riêng và che trường bí mật. Submit gửi toàn bộ đáp án hợp lệ một lần. Skip áp dụng cho cả yêu cầu. | FR-006 |
| Giao diện phiên | Lịch sử cũ và replay giữ đủ nội dung, thao tác có focus và tên truy cập. Dùng token theme cho cả hai chế độ. | FR-007, FR-008, FR-009 |

Các thao tác gửi, ngắt, sửa hàng chờ, chọn model/effort và phản hồi quyền tiếp tục đi qua các binding hiện có trong `src/lib/api.ts`. Việc chuyển câu, mở chi tiết và thu gọn chỉ thay đổi trình bày. Sau cập nhật, kiểm tra SC-005 theo bảng này tại entry point của mỗi engine.
