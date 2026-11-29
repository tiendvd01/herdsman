# Feature Specification: Tinh chỉnh thông báo PR

**Feature Branch**: `master`

**Created**: 2026-11-29

**Status**: Draft

**Input**: “Ấn mở notification nên mở chi tiết PR trước thay vì mở link luôn, và thay vì gắn chip đánh dấu row notification thì nên đánh dấu bằng màu cả khung row notification luôn”

## User Scenarios & Testing

### User Story 1 - Xem chi tiết PR khi mở thông báo (Priority: P1)

Người theo dõi PR muốn xem chi tiết ngay trong Herdsman khi chọn hành động mở trên thông báo.

**Why this priority** — Người dùng xem được ngữ cảnh của PR trước khi quyết định có cần sang GitHub.

**Independent Test** — Chọn hành động mở trên một thông báo trong từng tab `Overview` và `Notifications`. Kiểm tra PR đang hiển thị, rồi chọn `Open on GitHub` trong màn chi tiết.

**Acceptance Scenarios**

1. Khi bấm vào hàng hoặc nút mở của thông báo có đích duy nhất, Herdsman hiển thị chi tiết đúng repository và số PR. Trình duyệt chỉ mở khi người dùng chủ động chọn `Open on GitHub` trong màn chi tiết.
2. Khi thông báo cần chọn project, Herdsman hỏi project trước. Sau khi chọn, ứng dụng mở đúng chi tiết PR và đánh dấu thông báo đã đọc theo quy tắc hiện có.
3. Khi chi tiết đang tải hoặc tải thất bại, Herdsman hiển thị trạng thái tương ứng trong màn chi tiết. `Back to list` đưa người dùng về tab xuất phát.

### User Story 2 - Nhận ra loại thông báo qua màu cả hàng (Priority: P2)

Người xem danh sách muốn phân biệt nhanh thông báo cần chú ý, đã duyệt, cung cấp thông tin hoặc báo lỗi.

**Why this priority** — Màu phủ cả khung hàng giúp nhận ra loại khi nhìn lướt qua danh sách.

**Independent Test** — Mở danh sách có đủ bốn loại thông báo trong theme sáng và tối, rồi đổi trạng thái đọc của một mục.

**Acceptance Scenarios**

1. Trong `Overview` và `Notifications`, màu phân loại áp dụng lên toàn khung mỗi hàng và chip phân loại được bỏ khỏi hàng.
2. Khi trạng thái đọc thay đổi, dấu hiệu đọc cập nhật và hàng giữ màu theo loại sự kiện. Mô tả vẫn dễ đọc trong theme sáng và tối.
3. Khi xem ở thang xám, người dùng phân biệt được bốn loại qua biểu tượng hoặc nhãn chữ. Trình đọc màn hình đọc được loại và mô tả sự kiện.

### Edge Cases

- Thông báo của PR đã đóng, đã merge hoặc đã rời danh sách theo dõi vẫn mở chi tiết khi người dùng còn quyền xem.
- Thông báo cũ chưa xác định được loại dùng màu `Info`. Hai thông báo của cùng một PR có thể có màu khác nhau theo sự kiện của từng thông báo.

## Requirements

### Functional Requirements

- **FR-001** — Khi người dùng bấm vào hàng hoặc hành động mở của thông báo PR trong `Overview` hay `Notifications`, Herdsman phải mở chi tiết đúng PR trong ứng dụng. Hành động `Open on GitHub` từ chi tiết là thao tác riêng do người dùng chọn.
- **FR-002** — Luồng mở tuân theo quy tắc chọn project, đánh dấu đã đọc, tải chi tiết và quay về tab xuất phát đã định nghĩa trong [spec 086](../086-open-notification-pr/spec.md).
- **FR-003** — Mỗi hàng dùng màu phủ toàn khung theo một trong bốn loại `Warning`, `Approved`, `Info` và `Error` đã định nghĩa trong [spec 075](../075-classify-pr-notifications/spec.md). Yêu cầu này thay chip phân loại của hàng trong hai tab.
- **FR-004** — Màu hàng phải giữ nguyên khi trạng thái đọc thay đổi. Người dùng vẫn nhận ra trạng thái đọc và đọc được mô tả trong theme sáng và tối. Loại phải nhận biết được bằng biểu tượng hoặc chữ ở thang xám và được đọc cùng mô tả qua trình đọc màn hình.

### Key Entities

- **Thông báo PR** — Sự kiện gắn với repository và số PR, có loại và trạng thái đọc độc lập.
- **Chi tiết PR** — Màn hình trong Herdsman hiển thị PR tương ứng với thông báo và cung cấp hành động mở GitHub khi có liên kết.

## Success Criteria

### Measurable Outcomes

- **SC-001** — Trong cả hai tab, một lần bấm vào hàng hoặc nút mở của thông báo có đích duy nhất hiển thị đúng màn chi tiết với 0 lần tự mở trình duyệt.
- **SC-002** — Với một mục mẫu mỗi loại, cả 4 mục có màu phủ toàn khung và 0 chip phân loại trong mỗi tab. Cả 4 mục giữ màu loại sau khi đổi trạng thái đọc.
- **SC-003** — Người kiểm thử đọc được mô tả của cả 4 mục trong theme sáng và tối, nhận diện đúng cả 4 loại ở thang xám và nghe được loại kèm mô tả qua trình đọc màn hình.

## Assumptions

- “Chip đánh dấu” được hiểu là chip phân loại sự kiện. Màu hàng phản ánh loại sự kiện và trạng thái đọc tiếp tục có dấu hiệu riêng.
- Phạm vi trình bày là các hàng thông báo PR trong `Overview` và `Notifications`. Toast dùng quy tắc trình bày riêng theo spec 075.
