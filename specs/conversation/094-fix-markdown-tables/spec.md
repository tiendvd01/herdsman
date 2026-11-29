# Feature Specification: Hiển thị bảng Markdown dễ đọc trong hội thoại

**Feature Branch** — `master` (nhánh hiện tại)

**Created** — 2026-11-28

**Status** — Draft

**Input** — "Tại sao table hiện xấu thế này? Ảnh minh họa cho thấy nhãn cột đầu bị bẻ giữa từ khi cột bên cạnh có mô tả dài."

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Đọc nhanh bảng trạng thái (Priority: P1)

Khi đọc bảng trạng thái trong Rich Conversation, người dùng có thể lướt các nhãn và đối chiếu với nội dung cùng hàng mà không phải ghép lại từng mảnh chữ.

**Why this priority** — Nhãn ngắn bị bẻ giữa từ làm chậm việc nhận diện hàng và khiến bảng dài theo chiều dọc.

**Independent Test** — Mở một phản hồi có bảng hai cột với tiêu đề cột trái trống, các nhãn `Board`, `Malme`, `Solution`, `Code`, `Hồ sơ trong vault` và mô tả dài có mã nội dòng ở cột phải.

**Acceptance Scenarios**

1. **Given** bảng mẫu trong khung hội thoại đủ rộng, **When** người dùng đọc phản hồi, **Then** từng nhãn một từ nằm trên một dòng, nhãn nhiều từ có thể ngắt tại khoảng trắng, và phần mô tả tự xuống dòng trong ô.
2. **Given** một bảng có nội dung phong phú, **When** phản hồi đang được gửi hoặc được mở lại từ một phiên đã lưu, **Then** các hàng và cột đã hiển thị tuân theo cùng quy tắc xuống dòng, giữ đúng thứ tự và giữ định dạng như chữ đậm, mã nội dòng và liên kết.

---

### User Story 2 - Đọc hết bảng trong khung hẹp (Priority: P2)

Khi thu hẹp khung hội thoại hoặc đọc bảng nhiều cột, người dùng vẫn xem được mọi ô bằng cách cuộn ngang trong bảng.

**Why this priority** — Bảng rộng thường xuất hiện khi người dùng chia không gian làm việc với các panel khác.

**Independent Test** — Thu hẹp khung hội thoại khi đang xem bảng bốn cột có một đường dẫn hoặc tên nhánh dài, rồi cuộn đến cột cuối.

**Acceptance Scenarios**

1. **Given** bảng cần nhiều chiều ngang hơn khung hội thoại, **When** người dùng thu hẹp khung, **Then** người dùng có thể cuộn trong bảng tới cột cuối và đọc toàn bộ nội dung, còn đoạn văn bên trên và bên dưới vẫn nằm trong khung.
2. **Given** bảng đang cần cuộn ngang, **When** người dùng mở rộng khung đủ để bảng vừa lại, **Then** tất cả các cột xuất hiện cùng lúc và bảng hết phần tràn ngang.

### Edge Cases

- Tiêu đề hoặc ô trống giữ đúng vị trí, kể cả ở cột đầu.
- Bảng một cột và bảng nhiều cột đều giữ nội dung trong đúng hàng và cột.
- Các ô có đường dẫn, tên nhánh dài hoặc nội dung trộn tiếng Việt và tiếng Nhật giữ nguyên chữ. Văn bản xuống dòng theo điểm ngắt tự nhiên của ngôn ngữ, và người dùng có thể xem phần nội dung vượt chiều rộng bằng cuộn ngang trong bảng.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001** — Bảng phải phân bổ chiều rộng theo nội dung để nhãn ngắn trong bất kỳ cột nào cũng đọc được nguyên từ, kể cả khi tiêu đề cột trống và cột kế bên chứa văn bản dài.
- **FR-002** — Văn bản dài phải có thể xuống dòng ở điểm ngắt tự nhiên trong ô. Bảng phải giữ đủ nội dung, đúng thứ tự hàng và cột, và giữ định dạng nội dòng cùng hành vi liên kết hiện có.
- **FR-003** — Bảng phải vừa trong khung khi có đủ chỗ. Khi thiếu chỗ, người dùng phải có thể cuộn ngang trong bảng để xem mọi ô mà không cần cuộn ngang toàn bộ hội thoại.
- **FR-004** — Các quy tắc trình bày phải áp dụng cho bảng đang hiển thị trong phản hồi trực tiếp và bảng trong tin nhắn đã lưu khi mở lại trong Rich Conversation, ở cả giao diện sáng và tối.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001** — Trong bảng mẫu, cả 4 nhãn một từ (`Board`, `Malme`, `Solution`, `Code`) hiển thị trên một dòng, cụm `Hồ sơ trong vault` chỉ ngắt giữa các từ nếu cần, và mô tả dài xuống dòng trong ô.
- **SC-002** — Với bảng mẫu và bảng bốn cột có chuỗi mã dài, người kiểm tra đọc được 100% ô khi thu hẹp khung, kể cả ô cuối hàng. Phần tràn ngang chỉ nằm trong bảng và biến mất khi khung đủ rộng để chứa bảng.
- **SC-003** — Bảng mẫu đáp ứng SC-001 và SC-002 ở cả hai giao diện sáng và tối, với phản hồi trực tiếp và tin nhắn đã lưu. Tất cả nội dung, định dạng nội dòng và liên kết trong bảng mẫu vẫn đọc và sử dụng được.

## Assumptions

- Ảnh minh họa là bảng Markdown trong Rich Conversation của Herdsman. Phạm vi yêu cầu là bố cục bảng ở màn hình này. Nội dung nghiệp vụ của bảng và màn hình xem trước tệp nằm ngoài phạm vi.
- Cuộn ngang trong bảng là cách đọc được chấp nhận khi các cột không thể vừa trong khung. Các tình huống đọc dựa trên dữ liệu tin nhắn sẵn có và dùng được khi mở lại ứng dụng.
