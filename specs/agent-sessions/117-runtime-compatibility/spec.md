# Feature Specification: Tương thích runtime và hoàn thiện trải nghiệm agent

**Feature Branch**: `master`

**Created**: 2026-12-04

**Status**: Draft

**Input**: Nhóm P1 của [BR-002](../../business-requirement/BR-002.md), RT-08 đến RT-12.

## User Scenarios & Testing *(mandatory)*

### User Story 1 — Tiếp tục làm việc khi runtime hoặc SDK thay đổi (Priority: P1)

Người dùng mở phiên Claude hoặc Codex sau khi cập nhật Herdsman. Phiên tương thích kết nối được. Nếu phiên bản không tương thích, app báo rõ nguyên nhân để người dùng biết cần cập nhật thành phần nào.

**Independent Test** — Thử kết nối phiên cũ được hỗ trợ, phiên cùng bản và phiên ngoài phạm vi hỗ trợ. Trong phiên hợp lệ, lần lượt đưa vào một cập nhật chưa biết, một cập nhật sai định dạng và một cập nhật hợp lệ.

1. Với phiên tương thích, cập nhật hợp lệ vẫn hiển thị sau cập nhật chưa biết có thể bỏ qua. Cập nhật không thể bỏ qua làm app báo cần cập nhật hoặc kết nối lại.
2. Với phiên không tương thích, app báo lỗi và giữ nguyên lịch sử đã xác nhận.
3. Khi dữ liệu usage thiếu hoặc nguồn usage trả lỗi, app hiển thị trạng thái không khả dụng. Người dùng vẫn gửi prompt và nhận phản hồi.

### User Story 2 — Đọc kết quả công cụ theo đúng loại nội dung (Priority: P1)

Người dùng xem được văn bản, hình ảnh và dữ liệu có cấu trúc ngay trong mục kết quả của tool đã chạy.

**Independent Test** — Mở lượt có nhiều tool call, gồm kết quả hỗn hợp, định dạng chưa hỗ trợ và nội dung quá lớn.

1. Mỗi kết quả thuộc đúng tool call và giữ thứ tự nội dung. Phần chưa hỗ trợ có hiển thị dự phòng.
2. Với nội dung lớn, app hiển thị trạng thái hoặc bản xem trước phù hợp và chỉ tải phần còn lại khi có quyền. Khi không tải được, phần hội thoại còn lại vẫn sử dụng được.

### User Story 3 — Chẩn đoán sự cố mà vẫn giữ riêng tư (Priority: P1)

Người dùng có thể xác định sự cố của một phiên hoặc một lượt và chủ động xuất dữ liệu chẩn đoán để chia sẻ.

**Independent Test** — Mô phỏng lỗi ghi, nối lại, hàng đợi tồn đọng và quyết định phục hồi trong phiên có dữ liệu nhạy cảm đánh dấu.

1. Có thể lần theo loại, thời điểm và kết quả xử lý sự cố theo phiên hoặc lượt. Log mặc định và bản xuất không chứa giá trị nhạy cảm đã đánh dấu.
2. Khi người dùng hủy xuất hoặc truy cập từ ngoài phạm vi được phép, không có bản xuất hoặc nội dung được tiết lộ.

### User Story 4 — Biết tính năng nào từng provider hỗ trợ (Priority: P1)

Người dùng có thể nhận ra những thao tác agent thực sự khả dụng trong phiên hiện tại.

**Independent Test** — So sánh phiên Claude và Codex với capability đã xác minh, thử một capability không khả dụng và chạy lại luồng câu hỏi nhiều lựa chọn và gợi ý slash command.

1. Thao tác khả dụng phản ánh đúng provider và phiên hiện tại. App có chỉ dẫn phù hợp khi một thao tác không khả dụng.
2. Trả lời câu hỏi một hoặc nhiều lựa chọn và tìm, chọn slash command vẫn hoạt động với provider hỗ trợ.

### Edge Cases

- Phiên cũ chứa cập nhật hoặc kết quả tool chưa biết. App giữ dữ liệu riêng của provider khi cần và tiếp tục hiển thị phần đọc được.
- Nội dung lớn bị xóa hoặc quyền truy cập thay đổi trước khi tải. App kiểm tra lại quyền khi đọc và báo trạng thái phù hợp.
- Xuất chẩn đoán thất bại giữa chừng. App báo lỗi và không để lại bản xuất dở chứa dữ liệu nhạy cảm.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001 (RT-08)** — Herdsman MUST kiểm tra tương thích khi kết nối, xác thực dữ liệu trao đổi và quy định cách xử lý phiên bản không hỗ trợ, cập nhật chưa biết và dữ liệu sai cấu trúc. Lỗi phải bảo toàn trạng thái đã xác nhận. Các thành phần trao đổi MUST dùng cùng bộ mẫu hợp đồng cho payload quan trọng và bảo toàn dữ liệu riêng của provider khi cần.
- **FR-002 (RT-09)** — Bản phát hành MUST tái lập được tập phiên bản SDK và phụ thuộc đã khóa. Mỗi lần nâng SDK MUST xác minh streaming, duyệt quyền, interrupt, resume và chuyển model/effort cho từng provider hỗ trợ. Usage thiếu hoặc lỗi MUST có trạng thái không khả dụng và hội thoại tiếp tục.
- **FR-003 (RT-10)** — Kết quả MUST giữ liên kết với tool call và giữ kiểu, thứ tự của văn bản, hình ảnh và dữ liệu có cấu trúc. App MUST có hiển thị dự phòng cho kiểu chưa hỗ trợ. Việc tải nội dung lớn MUST tuân theo giới hạn truyền dữ liệu và kiểm tra quyền với phiên và kết quả tương ứng.
- **FR-004 (RT-11)** — Chẩn đoán MUST liên kết lỗi ghi, reconnect, backlog và quyết định phục hồi với phiên hoặc lượt liên quan. Log mặc định MUST loại credential, bí mật MCP và nội dung prompt. Các thao tác đọc qua ranh giới tiến trình MUST kiểm tra quyền. File chứa bí mật MUST được giới hạn truy cập trong thời gian cần dùng và xử lý khi hết vòng đời. Bản xuất MUST do người dùng chủ động tạo và lọc dữ liệu nhạy cảm trước khi ghi.
- **FR-005 (RT-12)** — Herdsman MUST xác minh Plan mode, session fork, checkpoint/rewind, MCP reconnect và hooks trên SDK đang dùng trước khi chốt phạm vi cho từng capability. Chỉ capability đã xác minh và được chốt mới được công bố khả dụng theo provider. Kiểm thử hồi quy MUST bao gồm `AskUserQuestion` nhiều lựa chọn và discovery/autocomplete của slash command.

### Key Entities

- **Hợp đồng runtime** — Phiên bản, cập nhật được hỗ trợ và quy tắc xử lý dữ liệu trao đổi.
- **Kết quả tool** — Các phần nội dung theo thứ tự, gắn với tool call và phiên sở hữu.
- **Bản xuất chẩn đoán** — Dữ liệu sự cố theo phiên hoặc lượt đã lọc, được tạo khi người dùng yêu cầu.
- **Capability provider** — Hành vi đã xác minh, phạm vi áp dụng và trạng thái khả dụng.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001** — Mọi thành phần trao đổi cho cùng kết quả chấp nhận hoặc từ chối trên 100% mẫu bắt buộc. Tất cả ca phiên bản ngoài phạm vi hoặc dữ liệu lỗi giữ nguyên lịch sử đã xác nhận.
- **SC-002** — Hai bản dựng từ cùng nguồn và cùng bản khóa có cùng tập phiên bản phụ thuộc. Mỗi lần nâng SDK đạt tất cả ca hồi quy áp dụng ở FR-002. Cả hai ca usage thiếu và usage lỗi vẫn cho phép hoàn tất một lượt.
- **SC-003** — 100% mẫu văn bản, hình ảnh và dữ liệu có cấu trúc xuất hiện dưới đúng tool call. Mọi mẫu chưa hỗ trợ có hiển thị dự phòng. Các ca quá giới hạn hoặc thiếu quyền không tiết lộ nội dung.
- **SC-004** — Cả bốn nhóm sự cố ở FR-004 truy được đến phiên hoặc lượt thích hợp. Log mặc định và bản xuất chứa 0 giá trị nhạy cảm đã đánh dấu. Tất cả ca truy cập trái phạm vi bị từ chối và không có bản xuất được tạo khi người dùng hủy.
- **SC-005** — Có kết quả xác minh cho cả năm capability Claude ở FR-005 trước khi chốt phạm vi. Giao diện khớp với kết quả đã chốt cho từng provider và các ca hồi quy câu hỏi nhiều lựa chọn, slash command đều đạt.

## Assumptions

- RT-01 đến RT-07 đã hoàn thành và được dùng làm nền cho nhóm P1. Kiểm thử P1 cần giữ các luồng đã có.
- Nhóm P1 được đặc tả chung theo BR-002. Kế hoạch sẽ xác định thứ tự bàn giao, dải phiên bản được hỗ trợ, danh sách mẫu bắt buộc và ngưỡng tải nội dung lớn dựa trên giới hạn hiện có.
- RT-12 cam kết xác minh cả năm capability. Phạm vi phát hành từng capability phụ thuộc kết quả xác minh và nhu cầu người dùng.
