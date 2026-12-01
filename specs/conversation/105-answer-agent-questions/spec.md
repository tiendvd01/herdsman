# Feature Specification: Trả lời câu hỏi của agent

**Feature Branch**: `master`

**Created**: 2026-11-30

**Status**: Ready

**Input**: Trả lời câu hỏi tương tác của Claude và Codex trực tiếp trong hội thoại Herdsman.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Trả lời Claude (Priority: P1)

Người dùng đọc các câu hỏi, chọn câu trả lời hoặc tự nhập, rồi gửi để Claude tiếp tục.

**Why this priority**: Hộp Allow/Deny hiện tại không truyền được câu trả lời.

**Independent Test**: Yêu cầu Claude hỏi hai câu, gồm một câu chọn nhiều đáp án. Gửi các lựa chọn và kiểm tra Claude nhận đúng.

**Acceptance Scenarios**:

1. **Given** Claude đặt câu hỏi, **When** thẻ xuất hiện, **Then** người dùng thấy nội dung, lựa chọn và mô tả.
2. **Given** một câu cho phép chọn nhiều, **When** người dùng chọn hai phương án rồi gửi, **Then** Claude nhận cả hai.

### User Story 2 - Trả lời Codex (Priority: P1)

Người dùng trả lời câu hỏi của Codex bằng cùng giao diện, kể cả câu hỏi chỉ nhận văn bản.

**Why this priority**: Cả hai loại phiên đều cần thu thập câu trả lời có cấu trúc.

**Independent Test**: Yêu cầu Codex hỏi một câu có lựa chọn và một câu nhập tự do, sau đó gửi.

**Acceptance Scenarios**:

1. **Given** Codex hỏi hai câu, **When** người dùng chọn một đáp án và nhập đáp án còn lại, **Then** Codex nhận đúng đáp án theo từng câu.
2. **Given** một câu hỏi đang chờ và phiên vẫn chạy, **When** người dùng mở lại app, **Then** họ có thể trả lời câu hỏi đang chờ.

### Edge Cases

- Câu trả lời trống giữ nút gửi ở trạng thái vô hiệu hóa.
- Khi người dùng bỏ qua hoặc agent hủy yêu cầu, thẻ được gỡ và phiên tiếp tục theo hành vi của agent.
- Nếu gửi thất bại, giữ lựa chọn và cho phép thử lại.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: Hiển thị nội dung, lựa chọn và mô tả theo từng câu cho cả Claude lẫn Codex.
- **FR-002**: Hỗ trợ chọn một, chọn nhiều khi được yêu cầu, và nhập câu trả lời riêng. Che nội dung nhập cho câu đánh dấu bí mật.
- **FR-003**: Gửi đúng câu trả lời về yêu cầu gốc. Cho phép bỏ qua cả yêu cầu.
- **FR-004**: Khôi phục thẻ đang chờ khi kết nối lại với phiên còn chạy và gỡ thẻ khi yêu cầu kết thúc.
- **FR-005**: Giữ luồng Allow/Deny cho yêu cầu chạy lệnh và chỉnh sửa.

### Key Entities

- **Câu hỏi** chứa nội dung, lựa chọn và quy tắc nhập.
- **Câu trả lời** thuộc về một câu hỏi trong một yêu cầu cụ thể.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Cả hai agent nhận đủ đáp án trong lần gửi đầu tiên ở kịch bản có ít nhất hai câu.
- **SC-002**: Sau một lần mở lại app, người dùng gửi được câu trả lời cho yêu cầu còn chờ.
- **SC-003**: Hai kịch bản duyệt quyền chạy lệnh và sửa tệp tiếp tục hiển thị đúng nội dung và thao tác.

## Assumptions

- Phạm vi là hội thoại Herdsman. Bản nháp chưa gửi có thể mất khi đóng app.
- Agent quyết định khi nào cần đặt câu hỏi và có thể tự đóng yêu cầu.
