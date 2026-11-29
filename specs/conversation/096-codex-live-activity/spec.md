# Feature Specification: Theo dõi hoạt động Codex trong hội thoại

**Feature Branch**: `master` (nhánh hiện tại)

**Created**: 2026-11-29

**Status**: Implemented

**Input**: Đối chiếu tài liệu App Server và hiển thị hoạt động trong phiên Codex đầy đủ như CLI.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Theo dõi reasoning và lệnh đang chạy (Priority: P1)

Developer muốn theo dõi tiến độ trực tiếp từ hội thoại để biết Codex đang làm gì và kiểm tra lệnh nào gặp lỗi.

**Why this priority** — Reasoning và lệnh shell là các hoạt động chính cần theo dõi khi chờ kết quả.

**Independent Test** — Chạy một lượt có nhiều đoạn tóm tắt reasoning, một lệnh chậm có nhiều đợt output và một lệnh thoát với mã lỗi.

**Acceptance Scenarios**

1. **Given** Codex gửi phần tóm tắt reasoning, **When** nội dung đến theo từng đoạn, **Then** người dùng có thể mở khối Thinking để đọc các đoạn theo thứ tự và thấy nội dung cuối sau khi lượt kết thúc.
2. **Given** Codex bắt đầu một lệnh, **When** lệnh in output hoặc kết thúc, **Then** cùng một thẻ hiện tên lệnh, trạng thái, đoạn xem trước, nội dung mở rộng và mã thoát nếu có.
3. **Given** lệnh cần phê duyệt, **When** người dùng cho phép hoặc từ chối, **Then** quyết định áp dụng cho đúng lệnh và thẻ phản ánh kết quả mà không tạo bản sao.

### User Story 2 - Xem tiến độ và công cụ khác (Priority: P2)

Developer muốn đọc kế hoạch, diff và kết quả của các công cụ khác tại vị trí chúng xuất hiện trong lượt.

**Why this priority** — Những hoạt động này giải thích cách Codex đi từ yêu cầu đến kết quả.

**Independent Test** — Chạy một lượt có cập nhật kế hoạch, thay đổi file và gọi một công cụ có kết quả.

**Acceptance Scenarios**

1. **Given** Codex cập nhật kế hoạch, **When** một mục chuyển trạng thái, **Then** danh sách hiện trạng thái mới tại vị trí cũ và phần kế hoạch đề xuất có thể đọc được trong khi đang soạn.
2. **Given** Codex chỉnh file, gọi công cụ, tìm web, điều phối agent con hoặc chạy review, **When** thông tin hoạt động đến, **Then** hội thoại hiển thị chi tiết tương ứng như diff, truy vấn, tiến độ, kết quả hoặc lỗi nếu nguồn cung cấp.
3. **Given** lượt bị gián đoạn hoặc thất bại, **When** lượt kết thúc, **Then** hoạt động đang chạy nhận trạng thái kết thúc và giữ nội dung đã nhận.
4. **Given** một lượt kết thúc, **When** người dùng xem cuối lượt, **Then** một dòng hiển thị thời lượng theo phút và giây khi có dữ liệu, cùng giờ hoàn tất, lỗi hoặc dừng.

### User Story 3 - Xem lại sau khi mở lại ứng dụng (Priority: P3)

Developer muốn rời Herdsman rồi quay lại đúng phiên và đọc tiếp các hoạt động diễn ra trong lúc vắng mặt.

**Why this priority** — Theo dõi dài hạn cần lịch sử hoạt động kể cả khi cửa sổ đóng.

**Independent Test** — Ngắt trình xem khi lệnh còn chạy, kết nối lại trong lượt và sau khi kết thúc, rồi so sánh với hội thoại theo dõi liên tục.

**Acceptance Scenarios**

1. **Given** phiên vẫn chạy khi trình xem ngắt kết nối, **When** người dùng mở lại phiên, **Then** phần tóm tắt, trạng thái và output đã nhận xuất hiện đúng thứ tự, mỗi hoạt động một lần.
2. **Given** một phiên cũ hoặc một cuộc hội thoại Codex CLI mới nhập, **When** người dùng mở hội thoại, **Then** lời nhắn cũ vẫn đọc được và các hoạt động có sẵn trong dữ liệu được nhập theo thứ tự.

### Edge Cases

- Nguồn có thể chỉ gửi kết quả cuối, không gửi tóm tắt reasoning, không trả mã thoát hoặc không có output.
- Nhiều lệnh giống nhau có thể chạy trong cùng lượt hoặc ở các phiên khác nhau.
- Output vượt giới hạn lưu trữ có chỉ báo phần bị lược.
- Kết quả cuối có thể khác bản xem trước đang stream.
- Hoạt động chưa nhận kết quả cuối khi tiến trình ngắt kết nối phải thể hiện trạng thái phù hợp.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001** — Hiện tóm tắt reasoning mà Codex cung cấp, theo dòng thời gian và có thể mở hoặc thu gọn.
- **FR-002** — Hiện tất cả lệnh được báo cho lượt, gồm lệnh chạy tự động và lệnh cần duyệt, với output trong lúc chạy và kết quả cuối.
- **FR-003** — Liên kết tiến độ, yêu cầu phê duyệt và kết quả với đúng hoạt động. Giữ quyết định cấp quyền của người dùng.
- **FR-004** — Hiện nội dung kế hoạch đang soạn, trạng thái các bước, thay đổi file, hoạt động công cụ, và thông tin review hoặc nén ngữ cảnh khi có.
- **FR-005** — Giữ tiến độ và kết quả khi kết nối lại. Nhập hoạt động có sẵn khi mở cuộc hội thoại CLI lần đầu và tiếp tục đọc được lịch sử cũ.
- **FR-006** — Hiện trạng thái thất bại hay gián đoạn, ưu tiên kết quả cuối và cho biết khi output vượt giới hạn hiển thị.
- **FR-007** — Dùng điều khiển bàn phím và nhãn văn bản để người dùng đọc được chi tiết và hiểu trạng thái ở giao diện sáng lẫn tối.

### Key Entities

- **Hoạt động trong lượt** — Một bước có định danh, loại, chi tiết và trạng thái như reasoning, lệnh hoặc thay đổi file.
- **Kế hoạch** — Đề xuất hoặc danh sách công việc có trạng thái được cập nhật trong lượt.
- **Hội thoại** — Dòng thời gian lời nhắn và hoạt động được khôi phục khi mở lại phiên.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001** — Trong lượt kiểm thử có một lệnh chạy tự động, một lệnh được duyệt và một lệnh lỗi, cả ba lệnh có đúng một thẻ, với kết quả và mã thoát tương ứng khi có.
- **SC-002** — Trong thử nghiệm lệnh chạy ít nhất ba giây có output giữa lượt, người dùng có thể thấy output và mở phần reasoning ngay trong lúc lệnh còn chạy.
- **SC-003** — Sau khi kết nối lại giữa lượt rồi mở lại sau khi kết thúc, thứ tự, nội dung và số lượng hoạt động khớp với phiên theo dõi liên tục.
- **SC-004** — Người kiểm thử có thể tìm lệnh lỗi, đọc output, mở diff và nhận biết bước kế hoạch đang chạy trong một lượt chỉ bằng bàn phím.

## Assumptions

- Đối chiếu với các hoạt động người dùng nhìn thấy khi làm việc trong CLI. Lời giải thích reasoning đến từ phần tóm tắt công khai do Codex cung cấp.
- Giao diện dùng các mẫu hiển thị sẵn có của Herdsman. Các tương tác và cấu hình riêng của terminal nằm ngoài phạm vi.
- Lịch sử mới nhập chỉ chứa những hoạt động còn có trong dữ liệu phiên. Phiên Herdsman đã lưu có thể thiếu dữ liệu hoạt động từ trước khi tính năng được thêm.
