# Feature Specification: Hiển thị lượt chạy subagent

**Feature Branch**: `master` (nhánh hiện tại)

**Created**: 2026-12-04

**Status**: Draft

**Input**: Hiển thị subagent trong Chat theo mẫu Subagent của shadcn/ui và khắc phục trường hợp bảng Agents không phản ánh công việc được giao.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Theo dõi subagent trong Chat (Priority: P1)

Khi agent chính giao việc, người dùng thấy một dòng có thể mở rộng ngay tại lượt giao việc. Dòng này cho biết ai đang xử lý và đang ở trạng thái nào. Khi mở, người dùng xem được nhiệm vụ, hoạt động và kết quả mà app nhận được.

**Why this priority**: Người dùng cần xác nhận subagent đã được tạo ngay trong luồng hội thoại.

**Independent Test**: Trong một phiên Codex và một phiên Claude có hỗ trợ subagent native, giao một việc kéo dài đủ để quan sát lúc chạy rồi trả kết quả.

**Acceptance Scenarios**:

1. **Given** agent chính đã tạo subagent, **When** người dùng xem lượt giao việc, **Then** Chat hiện một dòng mang tên hoặc mô tả subagent và trạng thái hiện tại.
2. **Given** dòng được mở trong lúc chạy, **When** subagent thực hiện công việc rồi trả kết quả, **Then** chi tiết cập nhật hoạt động đã nhận được và hiện kết quả cùng trạng thái cuối khi có.
3. **Given** lượt Chat chỉ gọi Bash chạy `sleep 300`, **When** người dùng xem Chat và Agents, **Then** Chat hiện hoạt động Bash và Agents không thêm subagent.

### User Story 2 - Xem các agent con của phiên hiện tại (Priority: P2)

Người dùng mở bảng Agents để xem các subagent native và agent con do phiên tạo qua runtime terminal, kể cả khi đang đọc một lượt Chat khác.

**Why this priority**: Bảng Agents cho phép xem nhiều agent mà không cần tìm lại lượt giao việc.

**Independent Test**: Trong phiên đang mở, tạo một subagent native và một agent tương tác có tên qua `hc run --bg`, đồng thời giữ một agent của phiên khác đang chạy.

**Acceptance Scenarios**:

1. **Given** runtime xác nhận quan hệ cha–con cho agent được giao việc, **When** mở bảng Agents, **Then** thấy agent đó dưới đúng phiên và có thể mở chi tiết.
2. **Given** bảng Agents đã có subagent native, **When** runtime terminal không có agent con, **Then** bảng vẫn hiện các subagent native và không hiện thông báo danh sách trống.
3. **Given** hai phiên có agent trùng tên, **When** người dùng chuyển giữa hai phiên, **Then** bảng chỉ hiện agent thuộc phiên đang chọn và chi tiết thuộc đúng agent.

### User Story 3 - Xem lại lượt chạy sau khi mở lại phiên (Priority: P3)

Người dùng quay lại phiên và xem được các lượt giao việc cùng những gì đã ghi nhận trước đó.

**Why this priority**: Các lượt chạy ngắn hoặc kết thúc lúc cửa sổ đóng vẫn hữu ích khi đọc lại hội thoại.

**Independent Test**: Cho một subagent hoàn thành và một subagent dừng giữa chừng, rồi mở lại cùng phiên.

**Acceptance Scenarios**:

1. **Given** lượt chạy đã có trạng thái cuối và kết quả được ghi nhận, **When** mở lại phiên, **Then** Chat vẫn hiện đúng trạng thái và kết quả tại lượt giao việc.
2. **Given** kết nối gián đoạn khi subagent đang chạy, **When** app kết nối lại, **Then** trạng thái được cập nhật nếu xác minh được và hiển thị chưa xác định nếu không thể xác minh.
3. **Given** cùng một lượt chạy xuất hiện trước và sau khi kết nối lại, **When** người dùng xem Chat hoặc Agents, **Then** mỗi nơi chỉ có một mục cho lượt đó.

### Edge Cases

- Nhiều subagent chạy song song hoặc có cùng tên. Mỗi lượt cập nhật chi tiết và trạng thái của chính nó.
- Agent chính đã trả lời xong nhưng agent con vẫn tiếp tục. Trạng thái agent con phản ánh vòng đời riêng.
- Tạo agent thất bại trước khi có agent con. Chat hiện lỗi giao việc khi có dữ liệu, bảng Agents không thêm agent giả.
- Agent con kết thúc nhanh, terminal bị dọn hoặc nguồn dữ liệu tạm mất. Dữ liệu đã ghi nhận vẫn xem được và phần chi tiết không còn truy xuất được có thông báo rõ.
- Agent chạy qua terminal chỉ có output văn bản. Chi tiết hiện output có sẵn. Các lệnh công cụ chỉ được liệt kê riêng khi nguồn cung cấp dữ liệu tương ứng.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: Chat MUST hiện một dòng có thể mở rộng tại lượt giao việc cho mỗi lần giao việc được xác nhận hoặc ghi nhận thất bại. Bảng Agents MUST hiện các agent con được xác nhận thuộc phiên đang chọn.
- **FR-002**: Hai nơi MUST hiển thị tên hoặc mô tả, trạng thái bằng chữ và chi tiết tương ứng cho cùng một lượt chạy. Chi tiết MUST hiện nhiệm vụ, model, thời lượng, hoạt động công cụ, output hoặc kết quả khi nguồn có thông tin tương ứng.
- **FR-003**: App MUST phân biệt đang chạy, đang chờ người dùng, hoàn thành, lỗi, đã dừng và chưa xác định khi dữ liệu hỗ trợ các trạng thái đó. Trạng thái cuối của agent chính không tự kết thúc lượt chạy của agent con.
- **FR-004**: App MUST dùng quan hệ giao việc hoặc cha–con đã xác nhận để gắn agent với phiên. Lệnh shell thường, tiến trình nền thường và nội dung văn bản nhắc đến subagent không tự tạo mục subagent.
- **FR-005**: Bảng Agents MUST chỉ hiện thông báo danh sách trống khi đã xác định không có subagent từ các nguồn được hỗ trợ. Nếu một nguồn tạm không truy xuất được, bảng vẫn hiển thị dữ liệu đã biết và báo phần chưa truy xuất được.
- **FR-006**: Khi kết nối lại hoặc mở lại phiên, app MUST hiển thị dữ liệu lượt chạy đã ghi nhận, cập nhật cùng mục khi có thông tin mới và giữ đúng liên kết với phiên và lượt giao việc khi xác định được. Agent terminal chỉ có quan hệ với phiên MUST xuất hiện trong Agents ngay cả khi chưa thể gắn với một lượt Chat cụ thể.
- **FR-007**: Người dùng MUST mở và đóng chi tiết bằng bàn phím. Trạng thái MUST đọc được trong theme sáng và tối mà không cần dựa vào màu, và nhãn do app cung cấp MUST dùng tiếng Anh.

### Key Entities *(include if feature involves data)*

- **Phiên cha**: Phiên thực hiện giao việc và là phạm vi hiển thị của bảng Agents.
- **Lượt chạy subagent**: Một lần thực thi được giao, có danh tính riêng, liên kết với phiên cha và lượt giao việc nếu xác định được, cùng trạng thái và chi tiết quan sát được.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Trong các bài kiểm tra Codex native, Claude native và agent terminal có phiên cha, mọi agent con được xác nhận đều xuất hiện trong Agents trong vòng 5 giây kể từ khi dữ liệu nguồn sẵn sàng. Lượt có liên kết Chat xuất hiện tại đúng vị trí trong cùng thời hạn.
- **SC-002**: Trong các ca hoàn thành, lỗi, dừng và tiếp tục sau khi lượt cha kết thúc, Chat và Agents phản ánh trạng thái nguồn trong vòng 5 giây kể từ khi thông tin cập nhật sẵn sàng.
- **SC-003**: Các ca Bash `sleep 300`, tiến trình nền thường, hai phiên song song và kết nối lại tạo ra 0 mục agent giả, trùng hoặc thuộc sai phiên.
- **SC-004**: Người kiểm thử có thể xác định agent đang làm gì và mở kết quả đã ghi nhận trong tối đa hai thao tác từ dòng subagent hoặc mục Agents, bằng chuột hoặc bàn phím.

## Assumptions

- Mẫu hiển thị trong Chat theo tài liệu người dùng cung cấp. Một dòng tóm tắt có thể mở rộng chứa hoạt động và kết quả của lượt chạy. [Subagent của shadcn/ui](https://ui.shadcn.com/docs/ai-elements/base/subagent)
- Cụm “cashc” được hiểu là `hc` (herdr-core), phù hợp với gợi ý trong bảng Agents. Phạm vi hỗ trợ agent terminal dựa trên quan hệ cha–con mà runtime cung cấp. [Tài liệu hc](https://github.com/herdrdev/herdr-core/blob/master/crates/herdr-core/src/SKILL.md)
- Tính năng quan sát công việc đã giao. Việc thay đổi cách agent chọn công cụ, tự tạo agent thay cho phiên cha hoặc tái dựng các lượt cũ không có dữ liệu nằm ngoài phạm vi.
