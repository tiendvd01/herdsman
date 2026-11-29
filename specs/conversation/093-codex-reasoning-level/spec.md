# Feature Specification: Chọn mức suy luận cho Codex

**Feature Branch**: `master` (nhánh hiện tại)

**Created**: 2026-11-28

**Status**: Draft

**Input**: User description: "Làm tính năng chọn reasoning level của codex"

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Chọn mức suy luận trước khi gửi tin (Priority: P1)

Developer xem mức suy luận đang chọn ngay trong ô soạn tin Codex và đổi mức tùy theo yêu cầu sắp gửi.

**Why this priority**: Người dùng có thể chọn độ sâu suy luận phù hợp ngay khi giao việc cho Codex.

**Independent Test**: Trong một phiên Codex mới, chọn model có từ hai mức suy luận trở lên. Chọn một mức bằng bàn phím, gửi yêu cầu đầu tiên, rồi chọn `Default` và gửi tiếp. Kiểm tra mức áp dụng cho từng lượt.

**Acceptance Scenarios**

1. **Given** phiên Codex mới dùng model có nhiều mức suy luận, **When** người dùng mở bộ chọn cạnh bộ chọn model, **Then** họ thấy `Default`, đúng các mức model hỗ trợ và dấu chỉ lựa chọn hiện tại.
2. **Given** phiên chưa gửi tin nào hoặc đã hoàn tất lượt trước, **When** người dùng chọn một mức được hỗ trợ và gửi tin, **Then** Codex dùng mức đó cho lượt mới và các lượt tiếp theo cho đến khi lựa chọn thay đổi.
3. **Given** phiên đang dùng một mức cụ thể, **When** người dùng chọn `Default` và gửi tin, **Then** Codex dùng mức suy luận theo cấu hình mặc định hiện hành.
4. **Given** ô soạn tin Codex có bộ chọn khả dụng, **When** người dùng thao tác chỉ bằng bàn phím, **Then** họ có thể mở, nhận biết mục đang chọn, đổi mục hoặc đóng menu.
5. **Given** người dùng mở ô soạn tin của Claude hoặc agent khác, **When** họ chuẩn bị gửi tin, **Then** bộ chọn mức suy luận của Codex không xuất hiện.

### User Story 2 - Giữ lựa chọn theo phiên (Priority: P2)

Developer có thể dùng các mức khác nhau cho nhiều phiên và tiếp tục với lựa chọn của từng phiên khi quay lại.

**Why this priority**: Người dùng đang làm nhiều việc song song có thể gửi tiếp mà không phải chọn lại mỗi lần đổi tab hoặc mở lại ứng dụng.

**Independent Test**: Chọn hai mức khác nhau trong hai phiên dùng cùng model. Đổi tab, đóng ứng dụng khi một phiên đang chạy, rồi mở lại và tiếp tục cả hai phiên.

**Acceptance Scenarios**

1. **Given** hai phiên Codex cùng model đã lưu hai mức khác nhau, **When** người dùng đổi tab hoặc mở lại Herdsman, **Then** mỗi phiên hiển thị mức đã lưu của mình và áp dụng mức đó ở lượt gửi tiếp theo.
2. **Given** một phiên đang chạy hoặc chờ duyệt, **When** người dùng đóng rồi mở lại Herdsman, **Then** phiên tiếp tục hoặc giữ yêu cầu đang chờ, giữ lịch sử và hiển thị mức đã lưu sau khi kết nối lại.
3. **Given** người dùng đã chọn một mức cụ thể trong một phiên, **When** họ tạo một hội thoại Codex mới, kể cả qua `/clear`, hoặc mở một hội thoại cũ chưa từng lưu mức, **Then** hội thoại đó bắt đầu ở `Default`.

### User Story 3 - Xử lý khi model hoặc mức hỗ trợ thay đổi (Priority: P2)

Developer thấy các lựa chọn phù hợp với model hiện tại và biết khi nào Herdsman chuyển về chế độ mặc định hoặc cần họ chọn lại.

**Why this priority**: Người dùng cần biết mức nào sẽ được áp dụng trước khi gửi tin sau khi đổi model hoặc gặp lỗi.

**Independent Test**: Chọn một mức trên model A, đổi lần lượt sang một model có hỗ trợ mức đó và một model không hỗ trợ. Kiểm tra lựa chọn, thông báo và kết quả gửi ở mỗi bước.

**Acceptance Scenarios**

1. **Given** phiên có một mức cụ thể đã lưu, **When** người dùng đổi sang model vẫn hỗ trợ mức đó, **Then** bộ chọn cập nhật danh sách và giữ mức đã chọn.
2. **Given** model mới hoặc danh sách vừa được xác nhận không còn hỗ trợ mức đã lưu, **When** Herdsman cập nhật bộ chọn, **Then** bộ chọn chuyển về `Default` và giao diện nêu lý do trước lượt gửi tiếp theo.
3. **Given** Codex tạm thời không cung cấp danh sách mức cho model hiện tại, **When** người dùng mở bộ chọn, **Then** họ thấy trạng thái không tải được, có thể thử lại hoặc dùng `Default`. Lỗi tải tự nó không xóa mức đã lưu.
4. **Given** Codex từ chối mức đã chọn khi gửi tin, **When** lượt chưa bắt đầu, **Then** người dùng thấy lỗi, vẫn có nội dung và tệp đính kèm để gửi lại, và có thể chọn mức khác hoặc `Default`. Herdsman không tự gửi lại.

### Edge Cases

- Khi model đang dùng là model mặc định của Codex, các mức cụ thể chỉ xuất hiện sau khi xác định được model đó và các mức hỗ trợ.
- Khi Codex xác nhận model không có mức điều chỉnh, bộ chọn hiển thị `Default` và giải thích vì sao chưa có lựa chọn khác. Trường hợp lỗi tải cho phép thử lại.
- Trong lượt đang chạy hoặc chờ duyệt, bộ chọn vẫn hiển thị mức hiện tại và tạm khóa thao tác đổi. Người dùng có thể đổi mức sau khi lượt kết thúc hoặc bị ngắt.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001** Herdsman MUST hiển thị bộ chọn `Reasoning Level` cạnh bộ chọn model trong ô soạn tin Codex. Bộ chọn MUST cho thấy giá trị hiện tại, dùng được bằng bàn phím và có dấu hiệu nhận biết mục đã chọn ngoài màu sắc. Nhãn và thông báo của tính năng MUST dùng tiếng Anh. Bộ chọn chỉ xuất hiện ở phiên Codex.
- **FR-002** Bộ chọn MUST luôn có `Default` và chỉ liệt kê các mức cụ thể mà Codex xác nhận model sẽ dùng cho lượt tiếp theo hỗ trợ. Herdsman MUST phân biệt trạng thái model không có mức điều chỉnh với trạng thái tạm thời không tải được danh sách. Với lỗi tải, người dùng MUST có thể thử lại hoặc chọn `Default`, và mức đã lưu MUST được giữ cho đến khi người dùng đổi hoặc Codex xác nhận mức đó không còn tương thích.
- **FR-003** Người dùng MUST có thể chọn mức trước tin đầu tiên và giữa các lượt. Codex MUST dùng mức cụ thể đã chọn cho lượt gửi tiếp theo và các lượt sau cho đến khi lựa chọn thay đổi. `Default` MUST dùng cấu hình mặc định hiện hành của Codex. Herdsman MUST tạm khóa thao tác đổi mức khi lượt đang chạy hoặc chờ duyệt.
- **FR-004** Herdsman MUST lưu lựa chọn theo từng phiên và khôi phục khi người dùng quay lại phiên hoặc mở lại ứng dụng. Hội thoại mới hoặc phiên chưa từng lưu lựa chọn MUST bắt đầu ở `Default`, kể cả hội thoại tạo qua `/clear`. Đóng ứng dụng giữa lượt MUST giữ tiến trình, yêu cầu đang chờ và lịch sử của phiên.
- **FR-005** Khi model thay đổi hoặc danh sách hỗ trợ được cập nhật, Herdsman MUST giữ mức đã chọn nếu model vẫn hỗ trợ. Khi Codex xác nhận mức đó không còn phù hợp, Herdsman MUST lưu `Default` cho phiên, hiển thị lý do trước lượt gửi tiếp theo và dùng danh sách của model hiện tại.
- **FR-006** Khi Codex từ chối mức suy luận trước khi lượt bắt đầu, Herdsman MUST báo lỗi, giữ nội dung soạn và tệp đính kèm, cho phép người dùng sửa lựa chọn rồi gửi lại bằng thao tác chủ động.

### Key Entities *(include if feature involves data)*

- **Mức suy luận của phiên** là `Default` hoặc một mức cụ thể người dùng chọn cho các lượt gửi trong phiên Codex đó.
- **Mức hỗ trợ của model** là các mức suy luận cụ thể Codex xác nhận khả dụng cho model đang dùng.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001** Ít nhất 4 trong 5 người dùng thử có thể tự tìm bộ chọn và gửi tin với một mức cụ thể trong vòng 30 giây, tính từ lúc mở một phiên Codex sẵn sàng gửi.
- **SC-002** Trong 100% lượt kiểm tra ở các trường hợp tin đầu tiên, gửi tiếp, chọn lại `Default` và sau khi đổi model, mức áp dụng khớp với lựa chọn hiển thị trước khi gửi hoặc với cấu hình mặc định khi chọn `Default`.
- **SC-003** Trong 3 lần đổi qua lại giữa hai phiên và 3 lần mở lại ứng dụng, cả hai phiên đều khôi phục đúng lựa chọn ở mọi lần, kể cả khi ứng dụng đóng giữa lượt.
- **SC-004** Trong các kịch bản model không hỗ trợ mức cũ, lỗi tải danh sách và Codex từ chối mức khi gửi, 100% trường hợp hiển thị lý do và cho phép tiếp tục sau khi người dùng xử lý, với 0 lượt tự gửi lại và 0 bản nháp bị mất.

## Assumptions

- Phạm vi là phiên Codex có thể gửi tin trong Herdsman, bao gồm phiên CLI đã mở để tiếp tục trong Herdsman. Cấu hình chung cho mọi phiên, thay đổi cấu hình Codex bên ngoài Herdsman và các agent khác nằm ngoài phạm vi.
- Lựa chọn có hiệu lực từ lượt kế tiếp. Herdsman dùng các mức được Codex công bố cho model hiện hành, nên danh sách có thể thay đổi theo model và phiên bản Codex.
