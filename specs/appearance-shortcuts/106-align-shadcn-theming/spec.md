# Feature Specification: Chuẩn hóa cấu trúc theme theo shadcn/ui

**Feature Branch**: `master` (nhánh hiện tại)

**Created**: 2026-12-02

**Status**: Draft

**Input**: Đọc tài liệu Theming của shadcn/ui và tổ chức lại cấu trúc theme hiện tại của Herdsman. [shadcn/ui Theming](https://ui.shadcn.com/docs/theming)

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Giao diện nhất quán giữa các chế độ (Priority: P1)

Người dùng chuyển giữa System, Light và Dark và thấy hành động chính, mục đang chọn, trạng thái lỗi và tiêu điểm bàn phím dễ nhận biết trên toàn ứng dụng.

**Why this priority**: Đây là hành vi người dùng gặp trực tiếp khi đổi theme hoặc khi hệ điều hành đổi giao diện.

**Independent Test**: Chuyển từng chế độ trong Settings rồi kiểm tra sidebar, hội thoại, biểu mẫu, menu và hộp thoại bằng chuột và bàn phím.

**Acceptance Scenarios**:

1. **Given** người dùng đã chọn theme sáng và tối, **When** họ đổi chế độ hoặc hệ điều hành đổi giao diện trong chế độ System, **Then** giao diện và lớp phủ đang mở cập nhật theo theme tương ứng.
2. **Given** một theme tích hợp đang hoạt động, **When** người dùng duyệt bằng bàn phím hoặc gặp trạng thái lỗi, **Then** họ nhận ra tiêu điểm, mục đang chọn và lỗi bằng dấu hiệu trực quan ngoài màu sắc, đồng thời đọc được nội dung trên nền tương ứng.

---

### User Story 2 - Tiếp tục sử dụng theme đã lưu (Priority: P2)

Người dùng giữ được lựa chọn theme tích hợp và theme tự tạo sau khi cập nhật ứng dụng.

**Why this priority**: Người dùng đã đầu tư thời gian chọn hoặc tùy chỉnh giao diện phù hợp với mình.

**Independent Test**: Mở bản mới với thiết lập và tệp theme từ bản trước, đổi chế độ, xem preview rồi khởi động lại ứng dụng.

**Acceptance Scenarios**:

1. **Given** người dùng đã lưu hai theme sáng và tối hợp lệ trước khi cập nhật, **When** họ mở lại ứng dụng, **Then** cả hai lựa chọn vẫn xuất hiện trong Settings và được áp dụng đúng chế độ.
2. **Given** một theme tự tạo hợp lệ theo định dạng hiện tại nhưng thiếu vai trò mới, **When** người dùng xem trước hoặc chọn theme đó, **Then** màu họ đặt vẫn được áp dụng và các vai trò thiếu nhận giá trị mặc định phù hợp với chế độ.
3. **Given** theme đã chọn bị xóa hoặc không đọc được, **When** người dùng mở ứng dụng, **Then** giao diện dùng theme mặc định đúng chế độ và Settings tiếp tục mở được.

### Edge Cases

- Khi chuyển giữa hai palette cùng chế độ, các vùng đang mở dùng palette mới ngay, kể cả menu và hộp thoại.
- Một theme tự tạo không hợp lệ vẫn được xử lý theo cơ chế báo lỗi hiện có. Các theme hợp lệ khác vẫn chọn được.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: Herdsman MUST dùng chung các vai trò giao diện theo tài liệu Theming của shadcn/ui cho nền ứng dụng, thẻ, lớp phủ, hành động chính và phụ, nội dung giảm nhấn, trạng thái tương tác, hành động phá hủy, viền, trường nhập, tiêu điểm, biểu đồ và sidebar. Bề mặt có vai trò nội dung đi kèm MUST dùng màu chữ và biểu tượng tương ứng.
- **FR-002**: Giao diện sáng và tối MUST cung cấp cùng tập vai trò. Đổi chế độ hoặc palette MUST cập nhật đồng bộ cửa sổ chính và lớp phủ, đồng thời giữ được các dấu hiệu nhận biết hành động, lựa chọn, lỗi và tiêu điểm.
- **FR-003**: Hệ thống MUST có một thang bo góc dùng chung theo quy ước shadcn/ui để các thành phần sử dụng cùng cỡ có bo góc nhất quán.
- **FR-004**: Herdsman MUST tiếp tục cung cấp các palette tích hợp, theme tự tạo và chế độ System, Light, Dark. Các lựa chọn đã lưu MUST tiếp tục hoạt động sau cập nhật và preview MUST phản ánh theme được chọn.
- **FR-005**: Theme tự tạo hợp lệ MUST giữ các màu người dùng đã khai báo. Vai trò còn thiếu MUST có giá trị dự phòng phù hợp với chế độ. Khi theme đã chọn không còn dùng được, ứng dụng MUST dùng theme mặc định của chế độ tương ứng.
- **FR-006**: Các màu đặc thù của Herdsman cho trạng thái agent, Git, diff và terminal MUST tiếp tục giữ đúng ý nghĩa trong cả chế độ sáng và tối.

### Key Entities

- **Palette theme** — tập giá trị màu cho một chế độ sáng hoặc tối, có sẵn hoặc do người dùng cung cấp.
- **Vai trò giao diện** — mục đích chung của màu bề mặt, nội dung, viền hoặc dấu hiệu trạng thái.
- **Thiết lập giao diện** — chế độ System, Light hoặc Dark và palette người dùng chọn riêng cho mỗi độ sáng.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Hoàn thành cả ba luồng System, Light và Dark trong một lượt kiểm tra, với sidebar, hội thoại, biểu mẫu, menu và hộp thoại cùng phản ánh palette đang hoạt động.
- **SC-002**: 100% palette tích hợp vẫn chọn được và hiển thị được trong preview. Một cặp lựa chọn sáng và tối cùng ít nhất một theme tự tạo hợp lệ từ bản trước hoạt động sau khi cập nhật và khởi động lại.
- **SC-003**: Trong hai theme mặc định, chữ thường đạt tương phản ít nhất 4,5:1 trên nền tương ứng ở các bề mặt được kiểm tra. Người kiểm tra nhận ra hành động chính, mục đang chọn, lỗi và tiêu điểm bàn phím khi xem ở thang xám.
- **SC-004**: Cả hai tình huống theme cũ thiếu vai trò mới và theme đã chọn bị mất đều mở được cửa sổ chính và Settings với màu dự phòng phù hợp.

## Assumptions

- Phạm vi là chuẩn hóa cấu trúc theme hiện tại. Palette, hành vi Settings và phong cách Herdsman hiện có là mốc đối chiếu cho việc rà soát thay đổi.
- Tài liệu shadcn/ui là nguồn tham chiếu cho các vai trò và thang bo góc. Vai trò đặc thù của Herdsman tiếp tục phục vụ các tính năng hiện có.
- Việc rà soát dựa trên Settings, bộ theme tích hợp và khả năng đọc theme tự tạo hiện có. Thay đổi định dạng nhập theme hoặc bổ sung palette mới nằm ngoài phạm vi.
