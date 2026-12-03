# Feature Specification: Chuyển động giao diện Herdsman

**Feature Branch**: `master`

**Created**: 2026-12-03

**Status**: Draft

**Input**: Dùng Motion (motion.dev) khi mở và đóng sidebar, panel, mở rộng toolbar, và ở những tương tác khác giúp app mượt hơn.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Mở và đóng sidebar và panel (Priority: P1)

Khi cần xem thêm thông tin hoặc lấy lại không gian làm việc, người dùng thấy khu vực đang mở hoặc đóng và theo dõi được nội dung chính khi bố cục thay đổi.

**Why this priority**: Đây là thao tác thường xuyên và thay đổi diện tích của workspace.

**Independent Test**: Mở và đóng sidebar trái và panel phải lần lượt bằng nút hiện có và phím tắt tương ứng.

**Acceptance Scenarios**:

1. **Given** sidebar hoặc panel đang đóng, **When** người dùng mở bằng nút hoặc phím tắt, **Then** vùng đó hiện dần từ cạnh tương ứng và nội dung chính điều chỉnh theo đến kích thước mở hiện có.
2. **Given** vùng đang mở, **When** người dùng đóng rồi mở lại, **Then** vùng thu gọn theo hướng ngược lại và khi mở lại vẫn khôi phục kích thước và nội dung được giữ theo hành vi hiện có.
3. **Given** vùng đang chuyển động, **When** người dùng đổi ý và toggle lần nữa, **Then** chuyển động tiếp tục từ vị trí đang hiển thị đến trạng thái mới nhất.

---

### User Story 2 - Mở rộng và thu gọn toolbar (Priority: P1)

Người dùng thấy các điều khiển bổ sung xuất hiện ngay tại toolbar và dễ nhận ra chúng thuộc nhóm nào.

**Why this priority**: Chuyển động giúp người dùng theo dõi vị trí các nút khi số lượng điều khiển thay đổi.

**Independent Test**: Mở rộng rồi thu gọn một toolbar hiện có bằng nút điều khiển, sau đó lặp lại bằng bàn phím.

**Acceptance Scenarios**:

1. **Given** toolbar đang thu gọn, **When** người dùng mở rộng, **Then** các điều khiển bổ sung xuất hiện tại vị trí của nhóm và nút toggle vẫn dùng được trong lúc chuyển động.
2. **Given** focus đang ở nút sẽ bị ẩn trong toolbar, **When** toolbar thu gọn, **Then** focus về nút toggle còn hiển thị và phím Tab bỏ qua các điều khiển đã ẩn.

---

### User Story 3 - Theo dõi các thay đổi nhỏ trong workspace (Priority: P2)

Người dùng nhận ra tab đang chọn, nhóm trong sidebar vừa được mở và lớp giao diện vừa xuất hiện mà vẫn thao tác liên tục được.

**Why this priority**: Đây là các điểm có thay đổi vị trí hoặc trạng thái rõ ràng trong luồng làm việc hằng ngày.

**Independent Test**: Chuyển tab session, mở và đóng nhóm trong sidebar, rồi mở và đóng Command Palette bằng bàn phím.

**Acceptance Scenarios**:

1. **Given** workspace có nhiều tab session, **When** người dùng chuyển tab, **Then** dấu hiệu tab đang chọn chuyển nhẹ sang tab đích và nội dung đích nhận thao tác ngay khi sẵn sàng.
2. **Given** một nhóm project hoặc workspace trong sidebar có thể thu gọn, **When** người dùng toggle nhóm, **Then** danh sách con mở hoặc thu lại và các hàng liền kề dịch theo.
3. **Given** người dùng đang làm việc trong workspace, **When** họ mở Command Palette, **Then** lớp giao diện xuất hiện bằng một chuyển động ngắn và nhận nhập liệu ngay khi mở. Khi đóng bằng Escape, focus trở về vị trí theo hành vi hiện có.

### Edge Cases

- Khi nhiều vùng đang chuyển động cùng lúc, mỗi vùng hoàn tất theo lệnh gần nhất của chính nó.
- Khi cửa sổ hẹp hoặc đang được đổi kích thước, bố cục tuân theo giới hạn hiện có và nút toggle vẫn truy cập được ở trạng thái cuối.
- Khi hệ điều hành yêu cầu giảm chuyển động, tất cả tương tác trong phạm vi cập nhật trực tiếp đến trạng thái đích và vẫn giữ hành vi bàn phím.
- Khi kéo thanh chia vùng để chỉnh kích thước, mép vùng bám theo con trỏ. Khi app mở lại, bố cục hiển thị ngay theo trạng thái đã lưu.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001** — Sidebar trái và panel phải phải chuyển tiếp hai chiều khi toggle bằng nút hoặc phím tắt hiện có. Bố cục phải điều chỉnh theo vùng đang mở hoặc đóng.
- **FR-002** — Toolbar có sẵn chế độ mở rộng phải chuyển tiếp khi hiện hoặc ẩn nhóm điều khiển bổ sung. Nút toggle phải nhận thao tác trong suốt quá trình.
- **FR-003** — Ứng dụng phải dùng chuyển tiếp ngắn khi đổi dấu hiệu tab session đang chọn, mở hoặc đóng nhóm sidebar, và mở hoặc đóng Command Palette.
- **FR-004** — Mỗi tương tác toggle phải nhận lệnh mới trong khi đang chuyển động và kết thúc đúng trạng thái được yêu cầu cuối cùng.
- **FR-005** — Chuyển động phải giữ hành vi hiện có của focus, phím tắt và nội dung được lưu. Nếu phần tử đang có focus bị ẩn, focus phải chuyển đến điểm điều khiển còn hiển thị phù hợp. Vùng đã ẩn phải được bỏ qua khi duyệt bằng bàn phím.
- **FR-006** — Khi giảm chuyển động được bật trong hệ điều hành, mọi chuyển tiếp trong phạm vi phải cập nhật trực tiếp đến trạng thái cuối.
- **FR-007** — Hiệu ứng phải dùng được ở cả theme sáng và tối, giữ giới hạn kích thước hiện có và phản hồi trực tiếp khi kéo thanh chia vùng hoặc khôi phục bố cục khi mở app.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001** — Trong 10 lượt cho mỗi hướng mở và đóng trên từng vùng sidebar, panel và toolbar, ít nhất 9 lượt bắt đầu phản hồi trong 100 ms và hoàn tất trong 300 ms trên macOS với một workspace có session đang mở.
- **SC-002** — Qua 10 chuỗi toggle nhanh cho mỗi vùng, cả 10 kết thúc ở trạng thái của lệnh cuối, với kích thước và điều khiển tương ứng.
- **SC-003** — Khi bật giảm chuyển động, 100% thao tác trong phạm vi cập nhật trực tiếp đến trạng thái cuối. Người kiểm thử hoàn thành mọi luồng bằng bàn phím trong cả theme sáng và tối, với focus ở vùng hiển thị sau mỗi thao tác.
- **SC-004** — Ba tương tác bổ sung trong User Story 3 đều hiển thị rõ trạng thái đích và cho phép thao tác tiếp trong lần thử đầu bằng chuột và bàn phím.

## Assumptions

- Phạm vi là giao diện desktop hiện có. Toolbar là các thanh công cụ đã có thao tác mở rộng và thu gọn.
- Ưu tiên chuyển động ở nơi giúp theo dõi thay đổi bố cục hoặc trạng thái. Cuộn hội thoại, nhập liệu, kéo thả và nội dung agent đổ về nằm ngoài đợt bổ sung hiệu ứng này.
- Mốc thời gian là mục tiêu nghiệm thu đề xuất. Các luồng dùng bố cục, điều khiển, phím tắt và tùy chọn hệ điều hành hiện có.
