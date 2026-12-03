# Feature Specification: Khôi phục và đọc nhật ký sự kiện theo lô

**Feature Branch**: `master` (nhánh hiện tại)

**Created**: 2026-12-03

**Status**: Draft

**Input**: Triển khai RT-02 trong BR-002

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Khôi phục hội thoại sau khi lần ghi bị gián đoạn (Priority: P1)

Lập trình viên mở lại phiên sau khi tiến trình agent bị dừng giữa lần ghi. Lịch sử đã lưu vẫn đọc được và các sự kiện ghi sau khi khởi động lại xuất hiện đúng thứ tự.

**Why this priority**: Một bản ghi cuối bị cắt có thể che mất cả dữ liệu được ghi thành công sau khi khởi động lại.

**Independent Test**: Cắt bản ghi cuối của một phiên, khởi động lại, ghi thêm sự kiện rồi mở lại hội thoại.

**Acceptance Scenarios**

1. **Given** nhật ký có ba sự kiện đầy đủ và bản ghi cuối bị cắt, **When** phiên khởi động lại, ghi thêm hai sự kiện và phát lại lịch sử, **Then** kết quả có đúng năm sự kiện hợp lệ theo thứ tự gốc với số thứ tự tăng dần.
2. **Given** bản ghi hỏng nằm trước một sự kiện hợp lệ, kể cả sau ranh giới một lô, **When** quá trình phát lại chạm tới bản ghi hỏng, **Then** ứng dụng báo rõ phiên có lỗi đọc lịch sử, đánh dấu kết quả chưa đầy đủ và giữ nguyên nhật ký để phục hồi.
3. **Given** ứng dụng đang đóng và lần phục hồi phần cuối hoặc lần ghi tiếp gặp lỗi, **When** thao tác kết thúc, **Then** thao tác báo lỗi, lịch sử hợp lệ đã lưu được bảo toàn và lần thử thành công sau đó có thể ghi tiếp.

### User Story 2 - Đọc tiếp lịch sử dài từ vị trí đã xem (Priority: P2)

Khi quay lại một hội thoại dài, lập trình viên có thể đọc tiếp từ sự kiện cuối đã nhận. Lịch sử được trả theo từng lô với lượng bộ nhớ dùng để đọc và chuẩn bị lô nằm trong giới hạn đã xác định.

**Why this priority**: Chi phí mở lại hội thoại cần được kiểm soát khi lịch sử tăng.

**Independent Test**: Đọc nhật ký dài qua nhiều lô, dừng ở một lô đã nhận rồi đọc tiếp từ số thứ tự cuối của lô đó.

**Acceptance Scenarios**

1. **Given** nhật ký dài hơn một lô, **When** lần lượt đọc tiếp từ vị trí cuối của mỗi lô đã nhận, **Then** các lô ghép lại cho đúng chuỗi sự kiện sau vị trí ban đầu, theo thứ tự và mỗi sự kiện xuất hiện một lần.
2. **Given** vị trí đọc ở ngay sự kiện cuối hoặc nhật ký trống, **When** yêu cầu đọc tiếp, **Then** kết quả rỗng và báo đã đến cuối lịch sử hiện có.
3. **Given** hai nhật ký lần lượt có 10.000 và 100.000 sự kiện với cùng phân bố kích thước và giới hạn lô, **When** phát lại toàn bộ mỗi nhật ký, **Then** bộ nhớ dành cho việc đọc và chuẩn bị lô nằm trong cùng ngân sách đã chốt từ số đo trên máy mục tiêu.

### User Story 3 - Mở và tiếp tục phiên đã có (Priority: P3)

Người dùng sau khi nâng cấp Herdsman có thể mở và tiếp tục phiên Claude hoặc Codex đã tạo trước đó bằng luồng quen thuộc.

**Why this priority**: Người dùng cần giữ cả lịch sử lẫn khả năng tiếp tục công việc trong phiên đã có.

**Independent Test**: Trên bản macOS đóng gói, mở và tiếp tục một phiên cũ của từng engine rồi mở lại lịch sử sau khi có sự kiện mới.

**Acceptance Scenarios**

1. **Given** phiên Claude hoặc Codex có nhật ký hợp lệ từ bản trước, **When** người dùng mở và chọn tiếp tục phiên, **Then** lịch sử hiển thị đúng thứ tự, đúng phiên và engine được tiếp tục, và lần mở lại sau đó hiển thị cả sự kiện mới.

### Edge Cases

- Nếu nhật ký chỉ có một bản ghi bị cắt, phần lịch sử hợp lệ ban đầu rỗng và sự kiện ghi thành công tiếp theo đọc lại được.
- Một bản ghi cuối đầy đủ về nội dung nhưng thiếu dấu kết thúc bản ghi vẫn được giữ và đọc lại, kể cả sau khi ghi tiếp.
- Lỗi đọc hoặc lỗi ghi được báo rõ. Chỉ phần cuối xác định được là bản ghi dở dang do lần ghi gián đoạn mới được phục hồi tự động.
- Nếu một sự kiện vượt ngân sách hỗ trợ của lô, trả lỗi rõ ràng tại vị trí đó để có thể thử lại từ vị trí đã đọc thành công gần nhất.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001** — Hệ thống phải giữ mọi sự kiện hợp lệ khi phục hồi bản ghi cuối bị cắt. Sau khi khởi động lại, mọi sự kiện ghi thêm thành công phải đọc lại được, giữ nguyên số thứ tự cũ và tiếp tục tăng số thứ tự trong cùng phiên.
- **FR-002** — Khi gặp bản ghi hỏng ở giữa, hệ thống phải báo lỗi gắn với phiên, giữ nguyên nhật ký, dừng phát lại tại lỗi và cho biết lịch sử đã trả mới là một phần.
- **FR-003** — Hệ thống phải báo lỗi khi đọc, phục hồi hoặc ghi tiếp thất bại, bảo toàn phần lịch sử đã lưu và chỉ xác nhận sự kiện mới đã lưu khi thao tác ghi thành công.
- **FR-004** — Hệ thống phải hỗ trợ đọc từ đầu hoặc đọc các sự kiện có số thứ tự lớn hơn vị trí đọc được cung cấp. Mỗi lô trả sự kiện theo thứ tự, vị trí tiếp tục tương ứng với sự kiện cuối trả thành công và trạng thái còn dữ liệu hay đã đến cuối lịch sử hiện có. Lô rỗng giữ nguyên vị trí đọc.
- **FR-005** — Bộ nhớ phục vụ đọc và chuẩn bị kết quả phải có giới hạn theo lô, độc lập với số sự kiện trong nhật ký. Hệ thống phải báo lỗi có thể xác định được vị trí nếu một sự kiện vượt ngân sách hỗ trợ của lô và giữ vị trí tiếp tục ở phần trả thành công.
- **FR-006** — Người dùng phải mở và tiếp tục được phiên Claude và Codex có nhật ký từ bản trước, giữ danh tính phiên, thứ tự lịch sử và khả năng đọc lại sự kiện được ghi thêm.

### Key Entities

- **Nhật ký phiên** — Chuỗi sự kiện đã lưu của một phiên.
- **Sự kiện đã lưu** — Một mục lịch sử được nhận diện bằng phiên và số thứ tự.
- **Vị trí đọc (cursor)** — Số thứ tự cuối đã nhận trong một phiên, dùng làm mốc loại trừ khi đọc tiếp.
- **Lô lịch sử** — Nhóm sự kiện theo thứ tự cùng vị trí tiếp tục và trạng thái đã đến cuối lịch sử hiện có.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001** — Trong 100% ca kiểm thử cắt đuôi rồi khởi động lại và ghi tiếp, kết quả phát lại chứa đủ sự kiện hợp lệ cũ và sự kiện mới theo thứ tự. Tất cả ca hỏng giữa nhật ký và lỗi đọc hoặc ghi đều báo lỗi và bảo toàn phần dữ liệu hợp lệ đã lưu.
- **SC-002** — Với nhật ký tổng hợp 10.000 và 100.000 sự kiện, chuỗi lô ghép lại khớp hoàn toàn với lịch sử tham chiếu sau vị trí đọc. Bộ nhớ đỉnh cho việc đọc và chuẩn bị lô ở cả hai kích thước nằm trong cùng ngân sách đã xác định khi lập kế hoạch trên máy mục tiêu.
- **SC-003** — Trên bản macOS đóng gói, cả hai ca tương thích, một phiên Claude cũ và một phiên Codex cũ, hoàn tất mở phiên, tiếp tục công việc và mở lại lịch sử có sự kiện mới mà người dùng không cần sửa dữ liệu thủ công.

## Assumptions

- Phạm vi là RT-02 (P0) trong [BR-002](../../business-requirement/BR-002.md). Giới hạn hàng chờ của client chậm thuộc RT-03. Đồng bộ giữa phát lại và sự kiện trực tiếp thuộc RT-04.
- Kịch bản phục hồi chính là tiến trình bị dừng giữa lần ghi. Mức bảo đảm khi mất điện và các giới hạn hiệu năng cụ thể sẽ được xác định khi lập kế hoạch, dựa trên số đo trước thay đổi và hành vi lưu dữ liệu trên nền tảng hỗ trợ.
- Luồng tiếp tục phiên dựa vào khả năng resume hiện có của từng engine và dữ liệu gốc của engine được bảo toàn.
