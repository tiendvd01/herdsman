# Feature Specification — Tóm tắt hoạt động agent trong hội thoại

**Feature Branch** · `master`

**Created** · 2026-12-04

**Status** · Draft

**Input** · Tích hợp mẫu [Chain of Thought của shadcn](https://ui.shadcn.com/docs/ai-elements/base/chain-of-thought) vào Herdsman.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Theo dõi tiến độ trong lượt đang chạy (Priority: P1)

Người dùng Claude hoặc Codex có thể nhìn vào hội thoại để biết agent đang làm gì và bước nào gặp lỗi trong lúc chờ phản hồi.

**Why this priority** — Người dùng cần phân biệt agent đang tiến triển, đang chờ thao tác hay đã gặp lỗi.

**Independent Test** — Chạy một lượt có hai thao tác công cụ, trong đó thao tác đầu thành công và thao tác cuối thất bại. Quan sát nhóm hoạt động trước và sau khi có phản hồi.

**Acceptance Scenarios**

1. **Given** lượt có hoạt động đang chạy, **When** bước đầu tiên xuất hiện, **Then** nhóm mặc định mở và bước hiển thị tên cùng trạng thái. Các bước mới xuất hiện theo thứ tự hội thoại, còn cập nhật của bước hiện có xuất hiện trên chính bước đó. (FR-001, FR-002)
2. **Given** một bước thất bại hoặc bị dừng, **When** trạng thái được cập nhật, **Then** nhóm và bước thể hiện kết quả tương ứng. Sau khi lượt kết thúc, nhóm mặc định thu gọn và dòng tóm tắt cho biết số bước. (FR-002, FR-003)
3. **Given** người dùng đã tự mở hoặc đóng nhóm, **When** agent có cập nhật hoặc bắt đầu trả lời, **Then** lựa chọn đó được giữ trong lần xem hiện tại. (FR-003)

### User Story 2 - Xem lại bước và chi tiết trong hội thoại (Priority: P2)

Người dùng có thể đọc các phản hồi đã lưu một cách gọn gàng và mở lại đúng bước để kiểm tra agent đã làm gì.

**Why this priority** — Dòng tóm tắt giữ cho phản hồi dễ đọc và vẫn cho phép tra lại hoạt động liên quan.

**Independent Test** — Mở một phiên đã lưu có ít nhất hai bước và phản hồi xen kẽ, sau đó dùng bàn phím để mở nhóm và một bước có chi tiết.

**Acceptance Scenarios**

1. **Given** hội thoại đã lưu có hoạt động trước và sau một lời nhắn của agent, **When** người dùng mở các nhóm, **Then** lời nhắn và các bước giữ nguyên thứ tự. Mỗi bước xuất hiện đúng một lần và thuộc đúng lượt. (FR-001, FR-005)
2. **Given** một bước có lệnh shell, đầu ra hoặc liên kết tệp, **When** người dùng mở bước, đóng nhóm rồi mở lại, **Then** chi tiết sẵn có và trạng thái mở của bước vẫn hiển thị. Điều khiển dùng được bằng chuột và bàn phím. (FR-004, FR-006)
3. **Given** phiên cũ chỉ có lời nhắn, **When** người dùng mở hội thoại, **Then** lời nhắn vẫn đọc được và hội thoại không có nhóm hoạt động rỗng. (FR-001)

### Edge Cases

- Khi lượt kết thúc mà thiếu kết quả của một bước, bước hiển thị trạng thái chưa xác định nếu nguồn không xác nhận thành công, thất bại hoặc bị dừng.
- Nếu có yêu cầu phê duyệt, câu hỏi hoặc nút dừng lượt, người dùng truy cập được chúng dù nhóm hoạt động đang đóng.
- Nếu ứng dụng đóng giữa lượt, agent tiếp tục chạy. Khi mở lại, hội thoại phản ánh các bước và trạng thái mà phiên đã lưu hoặc cung cấp lại.
- Bước thiếu chi tiết vẫn có nhãn và trạng thái khả dụng. Bước chỉ hiển thị liên kết nguồn khi hoạt động có cung cấp liên kết.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001** — Hội thoại Claude và Codex MUST trình bày từng đoạn hoạt động liên tiếp của cùng một lượt dưới một dòng tóm tắt có thể mở rộng. Dòng này cho biết số bước và xuất hiện tại vị trí của đoạn hoạt động. Lời nhắn và các yêu cầu người dùng phải xử lý xuất hiện theo thứ tự gốc. Lượt không có bước hợp lệ không có nhóm tóm tắt.
- **FR-002** — Khi có cập nhật, mỗi bước MUST hiển thị nhãn và trạng thái khả dụng theo thứ tự hội thoại. Nhóm cho biết còn bước đang chạy, có bước thất bại hoặc lượt bị dừng khi có thông tin tương ứng. Khi lượt kết thúc, trạng thái chưa xác nhận MUST hiển thị là chưa xác định.
- **FR-003** — Khi người dùng chưa chọn mở hoặc đóng nhóm, nhóm MUST mở trong lúc có bước đang chạy và agent chưa bắt đầu phản hồi sau nhóm đó. Nhóm mặc định thu gọn khi agent bắt đầu phản hồi sau nhóm hoặc lượt kết thúc. Lựa chọn thủ công có hiệu lực đến khi người dùng rời phiên.
- **FR-004** — Từ mỗi bước, người dùng MUST xem được chi tiết sẵn có như toàn bộ lệnh shell, đầu ra, liên kết tệp và nguồn tìm kiếm. Nguồn tìm kiếm có địa chỉ được nhận diện bằng tên miền. Trạng thái mở của bước MUST được giữ khi đóng và mở lại nhóm trong cùng lần xem.
- **FR-005** — Khi mở lại phiên hoặc kết nối lại giữa lượt, hội thoại MUST hiển thị đúng các hoạt động khả dụng một lần, đúng lượt, đúng thứ tự và cùng trạng thái với dữ liệu phiên. Việc đóng hoặc mở giao diện MUST độc lập với hoạt động của agent.
- **FR-006** — Người dùng MUST mở và đóng nhóm hoặc bước có chi tiết bằng chuột và bàn phím, nhận biết được trạng thái mở, đóng và trạng thái hoạt động ở giao diện sáng lẫn tối mà không cần dựa riêng vào màu. Thao tác phê duyệt, trả lời câu hỏi và dừng lượt MUST tiếp tục truy cập được khi nhóm đóng.

### Key Entities *(include if feature involves data)*

- **Lượt hội thoại** — Lời nhắn và phản hồi cùng các bước hoạt động của một lần agent xử lý yêu cầu.
- **Nhóm hoạt động** — Một đoạn liên tiếp trong lượt, có số bước, trạng thái tổng quan và điều khiển mở hoặc đóng.
- **Bước hoạt động** — Hoạt động do phiên cung cấp, gồm nhãn, trạng thái và chi tiết khả dụng.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001** — Trong một lượt thử cho mỗi agent, người dùng xác định được bước đang chạy hoặc bước thất bại từ dòng tóm tắt và tối đa một thao tác mở nhóm.
- **SC-002** — Trong mỗi phiên thử có ít nhất 10 bước và phản hồi xen kẽ, tất cả bước có sẵn xuất hiện đúng thứ tự và đúng một lần khi xem trực tiếp, sau khi kết nối lại và khi mở lại phiên.
- **SC-003** — Người dùng kiểm tra được chi tiết của một bước bất kỳ với tối đa hai thao tác mở từ khi nhóm đang đóng. Bài kiểm tra bằng bàn phím đạt kết quả tương đương trong cả giao diện sáng và tối.
- **SC-004** — Trong các kịch bản phê duyệt, hỏi người dùng và dừng lượt, người dùng hoàn thành thao tác với nhóm hoạt động đang đóng.

## Assumptions

- Phạm vi là hội thoại phiên Claude và Codex trong Herdsman. Dữ liệu hoạt động và khả năng khôi phục của phiên quyết định chi tiết có thể hiển thị.
- Các bước dùng hoạt động quan sát được và phần tóm tắt suy luận đã được agent cung cấp cho người dùng. Việc trình bày lại hoạt động sử dụng dữ liệu hiện có và không yêu cầu thêm lượt gọi mô hình.
- Một lượt có thể có nhiều nhóm nếu agent xen lời nhắn hoặc xuất hiện yêu cầu cần người dùng xử lý. Lựa chọn mở hoặc đóng áp dụng riêng cho từng nhóm trong lần xem hiện tại.
