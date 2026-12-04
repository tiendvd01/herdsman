# Feature Specification: Khôi phục phiên và yêu cầu duyệt quyền

**Feature Directory**: `specs/agent-sessions/116-recover-agent-sessions`

**Created**: 2026-12-04

**Status**: Draft

**Input**: Phase 0 (P0), RT-06 và RT-07 của [BR-002](../../business-requirement/BR-002.md).

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Mở lại Herdsman khi agent đang chạy (Priority: P1)

Lập trình viên đóng Herdsman khi Claude hoặc Codex đang làm việc. Khi mở lại, họ tiếp tục theo dõi đúng phiên và thấy các kết quả đã hoàn tất trong thời gian đóng app.

**Why this priority**: Người dùng cần rời app mà vẫn giữ được công việc đang chạy.

**Independent Test**: Với mỗi engine trên bản macOS đóng gói, gửi một công việc có thể theo dõi, đóng app khi công việc đang chạy, rồi mở lại cùng phiên.

**Acceptance Scenarios**:

1. **Given** một phiên đang chạy, **When** người dùng đóng rồi mở lại app, **Then** app tự nối lại đúng tiến trình đang sở hữu phiên và hiển thị hội thoại đã đồng bộ.
2. **Given** một phiên có hai yêu cầu khởi động hoặc Resume cạnh tranh, **When** hai yêu cầu được xử lý, **Then** chỉ một tiến trình sở hữu phiên và người dùng thấy trạng thái của tiến trình đó.

### User Story 2 - Dừng và tiếp tục đúng phiên (Priority: P1)

Lập trình viên dừng một phiên khi cần kết thúc công việc, hoặc tiếp tục phiên cũ sau khi tiến trình agent biến mất.

**Why this priority**: Người dùng cần biết khi nào công việc còn chạy và khi nào có thể tiếp tục.

**Independent Test**: Với mỗi engine, dừng một phiên chủ động và làm mất tiến trình của một phiên khác. So sánh trạng thái và thử Resume trên từng phiên.

**Acceptance Scenarios**:

1. **Given** phiên đang thực hiện công việc, **When** người dùng chủ động dừng phiên, **Then** công việc kết thúc theo khả năng của engine và app hiển thị trạng thái đã dừng sau khi xác nhận.
2. **Given** tiến trình sở hữu phiên biến mất ngoài dự kiến, **When** app kiểm tra trạng thái, **Then** app hiển thị trạng thái phiên bị mất và cung cấp Resume nếu phiên có thể tiếp tục.
3. **Given** một phiên có thể tiếp tục, **When** người dùng chọn Resume, **Then** đúng phiên mở lại với engine và lịch sử tương ứng. Nếu Resume thất bại, app báo lỗi và phản ánh trạng thái thực tế.

### User Story 3 - Duyệt quyền sau khi kết nối lại (Priority: P1)

Lập trình viên mở lại Herdsman khi agent đang chờ quyết định. Họ thấy lại yêu cầu còn hiệu lực và có thể chấp thuận hoặc từ chối đúng yêu cầu đó.

**Why this priority**: Agent phải chờ quyết định của người dùng ngay cả khi app đóng.

**Independent Test**: Với mỗi engine, tạo yêu cầu duyệt quyền, đóng rồi mở lại app và thử phản hồi. Lặp lại với yêu cầu đã hết hiệu lực.

**Acceptance Scenarios**:

1. **Given** agent đang chờ duyệt, **When** người dùng ngắt rồi kết nối lại trong lúc yêu cầu còn hiệu lực, **Then** cùng yêu cầu xuất hiện lại với đủ ngữ cảnh để quyết định và quyết định được áp dụng một lần.
2. **Given** yêu cầu từng xuất hiện trên màn hình, **When** lượt bị hủy, tiến trình dừng, hoặc yêu cầu hết hạn trước lúc xử lý phản hồi, **Then** phản hồi bị từ chối và yêu cầu được hiển thị là đã hết hiệu lực hoặc được gỡ khỏi danh sách chờ.
3. **Given** một quyết định đã được chấp nhận, **When** người dùng gửi lại phản hồi hoặc một cửa sổ khác gửi quyết định cho cùng yêu cầu, **Then** quyết định ban đầu vẫn là quyết định duy nhất có hiệu lực.

### Edge Cases

- Agent hoàn tất công việc hoặc phát sinh yêu cầu duyệt quyền trong lúc app đóng. Khi mở lại, app hiển thị kết quả đã lưu và yêu cầu nào vẫn còn hiệu lực.
- Mất kết nối tạm thời khi chưa xác minh được tiến trình còn sống. App tiếp tục thử nối lại và chỉ báo mất phiên khi có căn cứ xác nhận.
- Yêu cầu dừng chưa được xác nhận hoặc thất bại. App cho biết kết quả và tiếp tục phản ánh trạng thái quan sát được.
- Hủy lượt và chấp thuận xảy ra đồng thời. Chỉ quyết định được chấp nhận khi yêu cầu còn hiệu lực mới có tác dụng. Phản hồi cũ sau khi Resume bị từ chối kể cả khi lượt mới có yêu cầu tương tự.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: Công việc của agent MUST tiếp tục khi Herdsman đóng. Khi mở lại, app MUST tự nối đúng phiên đang chạy và đồng bộ lịch sử đã lưu.
- **FR-002**: Mỗi phiên MUST có tối đa một tiến trình sở hữu tại một thời điểm, kể cả khi có yêu cầu khởi động hoặc Resume cạnh tranh.
- **FR-003**: Khi người dùng dừng phiên, Herdsman MUST yêu cầu kết thúc công việc theo khả năng của engine và hiển thị trạng thái đã dừng khi kết quả được xác nhận. Khi thất bại hoặc chưa xác minh được kết quả, app MUST thể hiện tình trạng tương ứng.
- **FR-004**: Herdsman MUST phân biệt phiên đang chạy, phiên đã dừng, phiên mất tiến trình và trường hợp đang xác minh kết nối. Khi phiên có thể tiếp tục, Resume MUST dùng đúng danh tính phiên, engine và lịch sử. Lỗi Resume MUST được báo cho người dùng.
- **FR-005**: Yêu cầu duyệt quyền còn hiệu lực MUST tiếp tục chờ qua lần ngắt kết nối và xuất hiện lại khi kết nối lại, kèm hành động cần duyệt và ngữ cảnh cần thiết để quyết định.
- **FR-006**: Herdsman MUST chỉ chấp nhận một quyết định cho đúng yêu cầu còn hiệu lực, kể cả khi nhận phản hồi trùng hoặc phản hồi cạnh tranh.
- **FR-007**: Yêu cầu MUST hết hiệu lực khi lượt bị hủy, tiến trình dừng hoặc thời hạn của yêu cầu kết thúc. Herdsman MUST từ chối phản hồi muộn và cập nhật danh sách chờ. Ngắt kết nối và hết hạn MUST giữ hành động cần quyền ở trạng thái chưa được chấp thuận nếu người dùng chưa duyệt.

### Key Entities

- **Phiên agent** — Danh tính hội thoại gắn với một engine, lịch sử và tiến trình đang sở hữu phiên nếu có.
- **Lượt làm việc** — Một lần agent xử lý công việc trong phiên, có thể tạo yêu cầu duyệt quyền và có thể bị hủy.
- **Yêu cầu duyệt quyền** — Quyết định chờ người dùng cho một hành động cụ thể trong một lượt. Trạng thái gồm đang chờ, đã có quyết định hoặc hết hiệu lực.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Trên bản macOS đóng gói, cả Claude và Codex đều qua kịch bản đóng app 10 phút rồi mở lại. App tự nối đúng phiên, khôi phục kết quả đã lưu và hiển thị yêu cầu duyệt quyền còn hiệu lực.
- **SC-002**: Với hai yêu cầu khởi động hoặc Resume đồng thời trên mỗi engine, có đúng một tiến trình sở hữu phiên sau khi các yêu cầu hoàn tất.
- **SC-003**: Trên cả hai engine, người kiểm thử xác định đúng trạng thái trong ba tình huống đang chạy, dừng chủ động và mất tiến trình. Mọi ca Resume đủ điều kiện mở đúng phiên với đúng engine.
- **SC-004**: Trên mỗi engine, thử cả chấp thuận và từ chối sau reconnect, phản hồi trùng, phản hồi sau khi hủy lượt, sau khi dừng hoặc khởi động lại tiến trình, và sau khi yêu cầu hết hạn nếu có thời hạn. Mỗi yêu cầu có tối đa một quyết định được chấp nhận và có 0 lần tự chấp thuận do mất kết nối hoặc hết hạn.

## Assumptions

- Phase 0 được hiểu là nhóm P0 của BR-002. Đặc tả này bao phủ RT-06 và RT-07. Luồng khôi phục hội thoại và gửi prompt dựa trên RT-01 đến RT-05. RT-08 đến RT-12 thuộc các đợt sau.
- Claude và Codex dùng cơ chế chạy độc lập với cửa sổ Herdsman hiện có. Resume phụ thuộc vào khả năng tiếp tục phiên của engine.
- Yêu cầu đang chờ gắn với lượt và tiến trình đã tạo ra nó. Resume giữ danh tính phiên và lịch sử. Yêu cầu cần duyệt phát sinh từ tiến trình mới có hiệu lực riêng.
