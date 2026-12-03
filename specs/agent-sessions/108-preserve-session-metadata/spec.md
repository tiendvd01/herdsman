# Feature Specification: Bảo toàn metadata phiên agent

**Feature Branch**: `master`

**Created**: 2026-12-03

**Status**: Draft

**Input**: User description: "Triển khai RT-01 trong BR-002"

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Mở lại đúng phiên sau gián đoạn (Priority: P1)

Lập trình viên đang dùng Claude hoặc Codex có thể tiếp tục đúng phiên nếu tiến trình agent bị dừng trong lúc lưu metadata.

**Why this priority** — Metadata hợp lệ giữ liên kết giữa phiên Herdsman và phiên của agent.

**Independent Test** — Tạo phiên có metadata đã lưu, cập nhật metadata rồi dừng tiến trình ở từng giai đoạn cập nhật. Mở lại phiên qua Herdsman.

**Acceptance Scenarios**

1. **Given** phiên có metadata hợp lệ, **When** tiến trình bị dừng giữa lần cập nhật, **Then** Herdsman đọc được một bản đầy đủ và hợp lệ, là bản trước cập nhật hoặc bản sau cập nhật, và dùng đúng nhận diện phiên để tiếp tục.
2. **Given** phiên Claude hoặc Codex được lưu từ phiên bản trước, **When** người dùng mở lại với metadata hợp lệ, **Then** phiên tiếp tục với đúng agent và đúng nhận diện đã lưu.
3. **Given** phiên thực sự mới, **When** người dùng mở phiên lần đầu, **Then** Herdsman khởi tạo phiên bình thường.

---

### User Story 2 - Nhận biết lỗi và thử phục hồi (Priority: P1)

Khi mở phiên gặp sự cố lưu trữ, lập trình viên biết nguyên nhân và cách thử tiếp tục phiên đang làm.

**Why this priority** — Việc nhận biết lỗi giúp người dùng giữ phiên và tránh khởi tạo nhầm phiên khác.

**Independent Test** — Mở phiên đã tồn tại với metadata hỏng, bị thiếu hoặc tạm thời không đọc được. Sau khi khắc phục nguyên nhân có thể sửa, thử mở lại.

**Acceptance Scenarios**

1. **Given** phiên đã tồn tại có metadata hỏng hoặc bị thiếu, **When** người dùng mở phiên, **Then** Herdsman báo tình trạng bằng tiếng Anh, giữ thông tin nhận diện còn xác minh được và tiếp tục đúng phiên nếu có đủ thông tin tin cậy.
2. **Given** metadata tạm thời không đọc được do lỗi lưu trữ, **When** người dùng mở phiên, **Then** Herdsman báo lỗi đọc, giữ dữ liệu hiện có và cho phép thử mở lại cùng phiên sau khi lỗi được khắc phục.
3. **Given** một lần cập nhật gặp lỗi hết dung lượng hoặc thiếu quyền ghi, **When** thao tác kết thúc, **Then** Herdsman báo cập nhật thất bại và bản hợp lệ đã lưu vẫn có thể đọc khi quyền truy cập được khôi phục.

### Edge Cases

- Lần lưu đầu tiên bị ngắt trước khi có bản metadata hợp lệ. Khi nhận diện được phiên đã tồn tại, Herdsman xử lý theo luồng phục hồi.
- Nếu thông tin nhận diện còn lại thiếu hoặc mâu thuẫn, Herdsman giữ dữ liệu để phục hồi, giải thích vì sao chưa thể tiếp tục và chờ thông tin đáng tin cậy.
- Một lần phục hồi cũng có thể gặp lỗi ghi. Lỗi phải hiện rõ và dữ liệu còn dùng được phải được giữ cho lần thử tiếp theo.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001** — Sau khi tiến trình bị dừng giữa lần cập nhật của một phiên có metadata hợp lệ, Herdsman MUST đọc được bản đầy đủ trước hoặc sau cập nhật, với thông tin nhận diện nhất quán.
- **FR-002** — Herdsman MUST phân biệt phiên mới, metadata hỏng hoặc bị thiếu của phiên đã tồn tại, và lỗi đọc do lưu trữ hoặc quyền truy cập. Chỉ phiên được xác định là mới mới đi qua luồng khởi tạo.
- **FR-003** — Khi đọc, ghi hoặc phục hồi thất bại, Herdsman MUST báo lỗi bằng tiếng Anh, nêu thao tác gặp lỗi và bước tiếp theo khả dụng. Lỗi ghi MUST được trả về là thất bại và MUST bảo toàn bản hợp lệ trước đó nếu có.
- **FR-004** — Khi phục hồi, Herdsman MUST giữ dữ liệu và thông tin nhận diện còn xác minh được. Nếu đủ thông tin để xác định đúng phiên và agent, người dùng MUST có thể tiếp tục phiên đó. Nếu chưa đủ, Herdsman MUST giữ phiên ở trạng thái cần phục hồi và cho phép thử lại sau khi nguyên nhân được xử lý.
- **FR-005** — Herdsman MUST tiếp tục mở và resume các phiên Claude và Codex có metadata hợp lệ từ phiên bản trước.

### Key Entities *(include if feature involves data)*

- **Phiên agent** — Phiên người dùng mở trong Herdsman, gắn với workspace, agent và nhận diện phiên tương ứng ở phía agent.
- **Metadata phiên** — Thông tin đã lưu để Herdsman xác định và tiếp tục đúng phiên agent.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001** — Với cả Claude và Codex, 100% ca dừng tiến trình tại từng giai đoạn cập nhật sau lần lưu đầu thành công mở lại đúng phiên bằng một bản metadata hợp lệ.
- **SC-002** — 100% ca giả lập hết dung lượng hoặc từ chối quyền ghi báo cập nhật thất bại và giữ được bản hợp lệ trước đó.
- **SC-003** — Qua Herdsman, người kiểm thử xác định đúng bước tiếp theo trong cả bốn ca gồm phiên mới, dữ liệu hỏng, dữ liệu thiếu của phiên đã tồn tại và lỗi đọc. Không ca lỗi nào khởi tạo phiên thay thế.
- **SC-004** — Trên bản macOS đóng gói, một phiên cũ hợp lệ cho mỗi agent và mỗi phiên thử nghiệm đã phục hồi đủ nhận diện đều resume đúng phiên ở lần thử đầu tiên sau khi quyền truy cập và dữ liệu cần thiết đã sẵn sàng.

## Assumptions

- Phạm vi là RT-01 (P0) trong [BR-002](../../business-requirement/BR-002.md). Replay event log, hàng đợi prompt và thay đổi vòng đời runtime thuộc các yêu cầu RT khác.
- Nghiệm thu gồm dừng tiến trình và lỗi đọc hoặc ghi cục bộ. Mất điện và hỏng thiết bị lưu trữ nằm ngoài bảo đảm nghiệm thu lần này.
- Việc resume phụ thuộc vào khả năng tiếp tục phiên hiện có của agent và thông tin nhận diện đáng tin cậy còn truy cập được.
