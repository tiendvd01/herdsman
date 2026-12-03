# Feature Specification: Khôi phục prompt an toàn

**Feature Branch**: `master`

**Created**: 2026-12-03

**Status**: Approved

**Input**: RT-05 (P0) của [BR-002](../../business-requirement/BR-002.md)

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Giữ prompt đang chờ khi mở lại (Priority: P1)

Người dùng gửi prompt có ảnh trong lúc agent rảnh hoặc bận, rồi đóng app hoặc mất runtime. Prompt đã lưu xuất hiện lại cùng ảnh khi người dùng nối lại phiên.

**Independent Test**: Giữ một lượt đang chạy, gửi prompt có ảnh, dừng runtime rồi mở lại phiên.

1. Nếu prompt chưa đến bước bàn giao, mục khôi phục có trạng thái đang chờ. Sau khi người dùng tiếp tục hàng đợi, agent nhận đúng nội dung và ảnh.
2. Nếu mất phản hồi gửi sau khi app đã lưu prompt, gửi lại cùng mã trong phiên giữ nguyên một mục hoặc một lượt đã nhận, kể cả sau restart.

### User Story 2 - Giải quyết lần gửi chưa xác minh (Priority: P1)

Người dùng cần biết khi nào gửi lại có thể lặp tác động của công cụ.

**Independent Test**: Làm gián đoạn quá trình bàn giao, khôi phục phiên và thử cả tiếp tục hàng đợi lẫn gửi lại mục chưa xác minh.

1. Nếu chưa có bằng chứng agent đã nhận sau khi bắt đầu bàn giao, mục được đánh dấu chưa xác minh và chặn gửi tự động.
2. Người dùng có thể xóa mục hoặc quyết định gửi lại sau khi đọc cảnh báo. Hủy xác nhận giữ nguyên hàng đợi.
3. Nếu lịch sử đã xác nhận tiếp nhận, prompt xuất hiện trong hội thoại mà không tạo lượt mới.

### Edge Cases

- Reconnect đến runtime còn sống có thể thấy mục đang gửi rồi nhận kết quả xác minh muộn.
- Lỗi đọc ảnh hoặc chuẩn bị trước bàn giao giữ prompt ở trạng thái chờ. Lỗi ghi được báo rõ.
- Lệnh điều khiển tạo hội thoại mới và compact tiếp tục dùng luồng hiện có.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001** — Mọi prompt thường từ bộ soạn tin MUST được lưu cùng ảnh trước khi bàn giao, kể cả khi agent đang rảnh.
- **FR-002** — Sau khi mất phản hồi, gửi lại cùng mã trong cùng phiên MUST trả về cùng kết quả ghi nhận và tạo tối đa một lần bàn giao.
- **FR-003** — Sau restart hoặc reconnect, hệ thống MUST phân biệt mục đang chờ, đang gửi và chưa xác minh. Bằng chứng tiếp nhận đã lưu ưu tiên hơn trạng thái đang gửi.
- **FR-004** — Hệ thống MUST giữ mục chưa xác minh khỏi luồng tự động. Chỉ thao tác gửi lại đã xác nhận mới tạo lần gửi mới cho mục đó và phải cảnh báo nguy cơ lặp tác động của công cụ.
- **FR-005** — Khi không lưu được prompt, hệ thống MUST báo lỗi và giữ nội dung người dùng có thể tiếp tục gửi. Khôi phục mục đã lưu MUST giữ thứ tự và ảnh.

### Key Entities

- **Prompt đã lưu** — Mã theo phiên, nội dung, ảnh và vị trí hàng đợi.
- **Lần bàn giao** — Trạng thái chờ, đang gửi, đã nhận hoặc chưa xác minh. Gửi lại có xác nhận tạo lần bàn giao mới.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001** — Khôi phục đủ nội dung, thứ tự và ảnh trong mọi ca kiểm thử dừng runtime trước bàn giao.
- **SC-002** — Tạo tối đa 1 lượt cho mỗi mã gửi trong mọi ca phản hồi bị mất và gửi trùng trước hoặc sau restart.
- **SC-003** — Tạo 0 lượt tự động từ mục chưa xác minh. Mọi lần gửi lại từ trạng thái đó cần 1 xác nhận sau khi hiển thị cảnh báo.
- **SC-004** — Bằng chứng tiếp nhận đã lưu loại mục khỏi hàng đợi trong lần khôi phục đầu tiên.

## Assumptions

- RT-05 áp dụng cho prompt thường, với bảo đảm khi tiến trình bị dừng hoặc client mất kết nối. Bản nháp chưa đến nơi lưu vẫn thuộc bộ soạn tin của client đang mở.
- BR-002 dành quyền sở hữu runtime cho RT-06 và vòng đời yêu cầu duyệt quyền cho RT-07. Tác động bên ngoài của công cụ có thể lặp nếu người dùng gửi lại.
