# Feature Specification: Tin nhắn gần nhất ở đầu hội thoại

**Feature Branch** `master`  
**Created** 2026-11-29  
**Status** Draft  
**Input** “Làm chức năng sticky message gần nhất bị ẩn, ở cả codex và claude”

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Giữ ngữ cảnh khi đọc phản hồi dài (Priority: P1)

Khi đọc phản hồi dài trong phiên Codex hoặc Claude, tôi muốn nhìn thấy đoạn đầu của tin nhắn mới nhất mình đã gửi để nhớ agent đang trả lời yêu cầu nào.

**Why this priority** — Người dùng có thể tiếp tục đọc phản hồi và đối chiếu với yêu cầu ngay trong khung chat.

**Independent Test** — Trong mỗi loại phiên, gửi một tin nhắn rồi cuộn qua một phản hồi đủ dài để tin gốc ra khỏi mép trên. Cuộn trở lại qua tin gốc.

**Acceptance Scenarios**

1. **Given** tin nhắn gần nhất của người dùng còn thấy ít nhất một phần, **When** người dùng cuộn xuống đến khi tin nhắn nằm hoàn toàn phía trên vùng đọc, **Then** một bản xem trước một dòng xuất hiện ở đầu khung chat và duy trì khi cuộn sâu hơn.
2. **Given** bản xem trước đang hiện, **When** tin gốc trở lại vùng đọc hoặc người dùng cuộn đến đoạn nằm trước tin gốc, **Then** bản xem trước biến mất.
3. **Given** bản xem trước đang hiện, **When** người dùng bấm hoặc kích hoạt bằng bàn phím, **Then** khung chat cuộn về tin gốc và ẩn bản xem trước.

### User Story 2 - Hiển thị đúng tin nhắn khi đổi ngữ cảnh (Priority: P2)

Tôi muốn bản xem trước luôn khớp với tin nhắn mới nhất của phiên đang xem, kể cả khi agent vẫn đang trả lời hoặc tôi chuyển phiên.

**Why this priority** — Đoạn xem trước sai phiên hoặc sai lượt có thể khiến người dùng hiểu nhầm phản hồi hiện tại.

**Independent Test** — Mở hai phiên có nội dung khác nhau. Chuyển qua lại, thêm tin nhắn mới và thay đổi kích thước khung chat.

**Acceptance Scenarios**

1. **Given** bản xem trước đang hiện, **When** tin nhắn mới của người dùng xuất hiện phía dưới vùng đọc hiện tại, **Then** bản xem trước cũ biến mất và vị trí đọc được giữ. Khi tin mới đi qua mép trên, bản xem trước hiển thị tin mới.
2. **Given** đang xem bản xem trước ở một phiên, **When** người dùng chuyển sang phiên khác, **Then** trạng thái hiển thị được tính từ lịch sử và vị trí đọc của phiên đang mở.
3. **Given** hội thoại đang tự theo dõi phản hồi mới, **When** tin gốc đi qua mép trên do phản hồi kéo dài, **Then** bản xem trước xuất hiện và người dùng vẫn thấy phần phản hồi mới nhất. Nếu người dùng đã cuộn lên đọc lịch sử, phản hồi mới tiếp tục cập nhật mà giữ vị trí đọc.

### Edge Cases

- Phiên chưa có tin nhắn từ người dùng sẽ không hiện bản xem trước.
- Tin dài hoặc nhiều dòng được rút gọn thành một dòng. Với tin chỉ có ảnh, bản xem trước hiện số lượng ảnh.
- Khi khung chat đổi kích thước hoặc chiều cao tin gốc thay đổi, trạng thái dựa trên vị trí hiển thị mới.
- Khi một tin nhắn rất cao, bản xem trước chỉ xuất hiện sau khi phần cuối tin gốc đã ra khỏi mép trên.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001** — Khung chat phải xác định tin nhắn người dùng gần nhất theo thứ tự hội thoại trong phiên hiện tại, cho cả Codex và Claude.
- **FR-002** — Khung chat phải hiện đúng một bản xem trước cố định ở đầu khung khi tin gốc nằm hoàn toàn phía trên vùng đọc. Bản xem trước phải ẩn khi tin gốc còn thấy, nằm phía dưới hoặc chưa tồn tại.
- **FR-003** — Bản xem trước phải chứa một dòng văn bản từ tin gốc hoặc số lượng ảnh đối với tin chỉ có ảnh. Dòng dài phải được rút gọn trong chiều rộng khung.
- **FR-004** — Người dùng phải có thể quay lại tin gốc bằng một lần kích hoạt bản xem trước qua chuột hoặc bàn phím.
- **FR-005** — Bản xem trước phải được cập nhật khi chuyển phiên, có tin nhắn mới hoặc vị trí hiển thị của tin gốc thay đổi. Hành vi tự cuộn cuối và đọc lịch sử phải tiếp tục hoạt động khi agent đang trả lời.

### Key Entities

- **Tin nhắn người dùng gần nhất** — Tin nhắn đứng cuối trong các tin người dùng đã gửi ở phiên hiện tại, gồm nội dung văn bản và ảnh nếu có.
- **Bản xem trước cố định** — Tóm lược một dòng gắn với tin gốc, xuất hiện theo vị trí của tin đó và có thể kích hoạt để quay lại.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001** — Trong cả Codex và Claude, người dùng thấy đúng một bản xem trước khi tin gốc ra hẳn khỏi mép trên và thấy bản xem trước biến mất mỗi khi tin gốc quay lại vùng đọc.
- **SC-002** — Trong cả hai loại phiên, người dùng quay lại được tin gốc với một lần kích hoạt bằng chuột hoặc bàn phím.
- **SC-003** — Qua một lần đổi phiên, một lần có tin mới, một lần đổi kích thước và một lần phản hồi tiếp tục kéo dài, khung chat luôn hiện đúng bản xem trước hoặc ẩn nó theo vị trí tin gốc, đồng thời giữ chế độ đọc hiện tại.

## Assumptions

- “Message gần nhất” nghĩa là tin nhắn gần nhất do người dùng gửi. “Bị ẩn” nghĩa là tin đã cuộn ra khỏi mép trên khung chat.
- Phạm vi áp dụng cho khung hội thoại của phiên agent trong Herdsman và sử dụng các tin có sẵn trong phiên.
