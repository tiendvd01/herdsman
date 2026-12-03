# Feature Specification · Đính kèm tệp vào chat

**Nhánh hiện tại** · `master`

**Ngày tạo** · 2026-12-03

**Trạng thái** · Bản nháp

**Yêu cầu** · Người dùng muốn đính kèm mọi loại tệp vào ô chat, bao gồm cả tệp ngoài ảnh.

## User Scenarios & Testing

### User Story 1 — Đính kèm và gửi tệp (P1)

Là người dùng Herdsman, tôi muốn kéo thả hoặc chọn các tệp liên quan để agent có thể sử dụng nội dung của chúng trong lượt xử lý.

**Mức ưu tiên** · Đây là luồng chính cho tài liệu, mã nguồn, dữ liệu và các tệp nhị phân.

**Kiểm thử độc lập** · Thả một nhóm tệp hỗn hợp vào bản nháp, gỡ một tệp, gửi tin và kiểm tra agent truy cập được nội dung của từng tệp còn lại.

1. **Cho trước** một bản nháp có văn bản, **khi** người dùng thả ảnh, PDF, ZIP và tệp không có phần mở rộng vào ô chat, **thì** danh sách đính kèm hiện tên của cả bốn tệp, giữ nguyên văn bản và chờ người dùng gửi.
2. **Cho trước** hộp chọn tệp, **khi** người dùng chọn nhiều tệp khác loại, **thì** tất cả tệp đọc được xuất hiện trong bản nháp như khi kéo thả.
3. **Cho trước** một bản nháp có nhiều tệp, **khi** người dùng gỡ một tệp rồi gửi, **thì** agent có thể đọc nội dung các tệp còn lại trong lượt đó và lịch sử hiển thị tên tương ứng.
4. **Cho trước** một tệp ảnh có thể xem trước, **khi** người dùng dán ảnh hoặc mở ảnh đã đính kèm, **thì** luồng dán và xem trước ảnh hiện có vẫn hoạt động.

### User Story 2 — Giữ tệp qua hàng chờ và khôi phục (P2)

Là người dùng gửi tin khi agent đang bận, tôi muốn tệp đi theo đúng tin nhắn và giữ nguyên nội dung đã đính kèm.

**Mức ưu tiên** · Tin trong hàng chờ có thể được xử lý sau khi ứng dụng mở lại hoặc tệp gốc đã thay đổi.

**Kiểm thử độc lập** · Gửi tin có tệp vào hàng chờ, đổi tên hoặc sửa tệp gốc, khởi động lại ứng dụng và kiểm tra nội dung agent nhận khi tin được chuyển giao.

1. **Cho trước** một tin có tệp đã được xác nhận vào hàng chờ, **khi** ứng dụng mở lại trước lúc chuyển giao, **thì** tin hiện ở đúng phiên, đúng vị trí trong hàng chờ, với cùng danh sách tệp và nội dung đã đính kèm.
2. **Cho trước** một tin đã gửi, **khi** người dùng mở lại hội thoại, **thì** tên các tệp vẫn xuất hiện cùng tin và tệp nào không còn truy cập được có trạng thái rõ ràng.
3. **Cho trước** một lần gửi thất bại trước khi tin được chấp nhận, **khi** người dùng quay lại ô soạn, **thì** văn bản và các tệp đã chuẩn bị vẫn sẵn sàng để thử lại.

### Edge Cases

- Hai tệp trùng tên vẫn là hai mục riêng. Gỡ một mục giữ nguyên mục kia.
- Kéo cả thư mục hoặc tệp không đọc được cùng các tệp hợp lệ sẽ báo lỗi cho mục gặp sự cố và giữ các mục hợp lệ.
- Tệp vượt giới hạn dung lượng được báo lỗi theo tên và nêu giới hạn áp dụng.
- Nếu quyền phiên chặn agent đọc một tệp đã gửi, luồng xin quyền hiện có được áp dụng.
- Khi ô soạn bị vô hiệu hóa, thao tác thả tệp không thêm tệp vào bản nháp.

## Requirements

### Functional Requirements

- **FR-001** · Ô chat phải nhận một hoặc nhiều tệp qua kéo thả từ hệ điều hành và qua nút chọn tệp. Mọi định dạng tệp đều đủ điều kiện, kể cả tệp nhị phân, tệp không có phần mở rộng hoặc không xác định được loại.
- **FR-002** · Mỗi tệp đã thêm phải có tên hiển thị và thao tác gỡ riêng. Thêm hoặc gỡ tệp phải giữ văn bản và các mục khác trong bản nháp. Tệp chỉ được chuyển giao khi người dùng gửi.
- **FR-003** · Với cả phiên Claude và Codex, tin nhắn đã gửi phải cung cấp cho agent nội dung nguyên vẹn của từng tệp đính kèm để agent có thể đọc khi cần theo quyền của phiên. Tin nhắn chỉ chứa tên hoặc đường dẫn tới tệp gốc không đáp ứng yêu cầu này.
- **FR-004** · Tin đã được chấp nhận vào hàng chờ phải giữ nội dung đính kèm và liên kết với đúng tin khi ứng dụng đóng hoặc mở lại, kể cả sau khi tệp gốc bị đổi tên, sửa hoặc xóa. Việc đóng ứng dụng phải giữ nguyên hoạt động của phiên agent và quy tắc phục hồi tin hiện có.
- **FR-005** · Hội thoại phải hiển thị tên tệp cùng tin đã gửi, kể cả sau khi mở lại. Tệp đã mất quyền truy cập hoặc bị thiếu phải có trạng thái riêng để người dùng nhận biết.
- **FR-006** · Khi không thể thêm một mục, ứng dụng phải cho biết mục nào thất bại và vì sao. Tệp hợp lệ trong cùng lượt chọn hoặc kéo thả vẫn được thêm. Khi gửi thất bại trước khi tin được chấp nhận, ứng dụng phải giữ bản nháp và các tệp đã chuẩn bị.
- **FR-007** · Giữ luồng dán, xem trước và gỡ ảnh hiện có, kể cả với lịch sử chỉ có ảnh từ trước. Tệp khác được nhận diện bằng tên và biểu tượng tệp.
- **FR-008** · Nội dung tệp phải được xử lý như dữ liệu. Thao tác đính kèm và hiển thị không tự thực thi tệp.

### Key Entities

- **Tệp đính kèm** · Một mục thuộc bản nháp hoặc tin nhắn, có tên hiển thị và nội dung gốc. Các mục trùng tên có thể chứa nội dung khác nhau.
- **Tin nhắn có tệp** · Văn bản cùng danh sách tệp, gắn với một phiên trong suốt quá trình soạn, chờ gửi và hiển thị trong lịch sử.

## Success Criteria

### Measurable Outcomes

- **SC-001** · Trên cả Claude và Codex, 100% tệp đọc được trong bộ kiểm thử gồm ảnh, văn bản, mã nguồn, PDF, ZIP, tệp nhị phân và tệp không đuôi xuất hiện trong bản nháp qua cả hai cách đính kèm. Agent truy cập được đúng nội dung từng tệp sau khi gửi.
- **SC-002** · Một lượt thả năm tệp cục bộ có tổng dung lượng 10 MB hiển thị đủ năm tên trong vòng 2 giây trên máy chạy kiểm thử desktop. Người dùng gỡ được bất kỳ mục nào trước khi gửi.
- **SC-003** · Trong cả hai kịch bản sửa và xóa tệp gốc sau khi tin đã vào hàng chờ, tất cả tệp vẫn có đúng nội dung đã đính kèm sau khi mở lại ứng dụng và tin được chuyển giao.
- **SC-004** · Trong bộ kiểm thử nhiều mục có tệp hợp lệ, thư mục và tệp vượt giới hạn, mọi mục thất bại đều có lý do riêng và mọi tệp hợp lệ đều ở lại bản nháp.

## Assumptions

- Phạm vi gồm tệp cục bộ, kể cả tệp ngoài workspace. Đính kèm nguyên thư mục và trình xem riêng cho từng định dạng nằm ngoài phạm vi.
- Tính năng cho phép agent truy cập tệp. Khả năng diễn giải từng định dạng phụ thuộc vào công cụ và quyền của phiên.
- Giữ quy tắc hiện có về việc cần văn bản để gửi tin. Giới hạn dung lượng được xác định khi lập kế hoạch, áp dụng độc lập với định dạng và phải được thông báo khi vượt ngưỡng.
- Khi ứng dụng đóng trước lúc tin được chấp nhận, bản nháp tuân theo vòng đời bản nháp hiện có.
