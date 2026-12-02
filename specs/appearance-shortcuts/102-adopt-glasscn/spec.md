# Feature Specification: Adopt Glasscn Across Herdsman

**Feature Branch**: `master` (nhánh hiện tại)

**Created**: 2026-11-30

**Status**: Draft

**Input**: User description: “T muốn adopt tất cả component của glasscn ( xem docs ) để dùng cho app này”

> Cập nhật 2026-12-02. Giao diện hiện dùng nền đặc theo theme. Nền trong suốt và hiệu ứng blur đã được gỡ cùng [tính năng 103](../103-window-transparency-blur/spec.md). Các yêu cầu về hiệu ứng kính dưới đây ghi lại đề xuất ban đầu.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Dùng giao diện Glasscn xuyên suốt app (Priority: P1)

Là người dùng Herdsman, tôi muốn các màn hình và thành phần tương tác có cùng ngôn ngữ Liquid Glass để dễ nhận ra nút chính, mục đang chọn và trạng thái cần chú ý khi chuyển màn hình.

**Why this priority**: Người dùng tiếp xúc với điều hướng, hội thoại và Settings trong công việc hằng ngày.

**Independent Test**: Duyệt Projects, Pull Requests, Skills, MCP, Settings và một workspace trong chế độ sáng và tối.

**Acceptance Scenarios**:

1. **Given** một workspace có phiên đang mở, **When** người dùng chuyển giữa sidebar, hội thoại, khung file/Git và terminal, **Then** thanh công cụ, điều hướng, ô nhập và menu có cách thể hiện nhất quán theo Glasscn.
2. **Given** người dùng đang ở Settings hoặc trong một hộp thoại, **When** họ đổi theme hoặc chuyển focus bằng bàn phím, **Then** nhãn, mục đang chọn, focus và hành động chính vẫn phân biệt được.

### User Story 2 - Duy trì các thao tác hiện có khi thay giao diện (Priority: P1)

Là developer, tôi muốn tiếp tục soạn tin, điều khiển agent, sửa file và dùng terminal bằng các thao tác quen thuộc.

**Why this priority**: Đổi giao diện phải giữ được khả năng kiểm soát agent, dữ liệu phiên và tốc độ làm việc.

**Independent Test**: Mở một phiên có lịch sử, gửi tin, duyệt yêu cầu quyền, mở Command Palette, sửa file và chuyển focus sang terminal.

**Acceptance Scenarios**:

1. **Given** agent đang trả lời và có một yêu cầu quyền, **When** người dùng cuộn hội thoại, xem diff và chọn Allow hoặc Deny, **Then** nội dung tiếp tục hiển thị theo luồng và kết quả phản ánh đúng lựa chọn.
2. **Given** người dùng mở menu, Command Palette hoặc hộp thoại bằng bàn phím, **When** họ chọn mục hoặc đóng giao diện, **Then** phím tắt, quy tắc đóng và vị trí focus hoạt động như trước.

### User Story 3 - Có đầy đủ bộ component Glasscn để dùng trong Herdsman (Priority: P2)

Là người phát triển Herdsman, tôi muốn toàn bộ component web của Glasscn có thể dùng trong app để các màn hình hiện tại và tương lai cùng dựa trên một bộ giao diện.

**Why this priority**: Phạm vi yêu cầu bao gồm cả những component chưa có luồng nghiệp vụ tương ứng.

**Independent Test**: Đối chiếu danh mục với registry chính thức và kiểm tra đại diện của từng nhóm trong môi trường desktop.

**Acceptance Scenarios**:

1. **Given** mốc danh mục đã ghi trong spec, **When** rà soát từng mục web, **Then** tất cả component đều có thể sử dụng trong Herdsman và mỗi mục có vị trí sử dụng hiện tại hoặc được ghi nhận là sẵn sàng cho luồng phù hợp.
2. **Given** một thành phần chuyên biệt của Herdsman cần giữ tương tác riêng, **When** rà soát màn hình đó, **Then** lớp giao diện bao quanh dùng các thành phần Glasscn phù hợp và các chức năng chuyên biệt vẫn hoạt động.

### Edge Cases

- Khi hệ thống yêu cầu giảm chuyển động hoặc giảm độ trong suốt, giao diện vẫn có focus, độ tương phản và phân tầng rõ ràng.
- Khi môi trường desktop thiếu hiệu ứng quang học nâng cao, các lớp kính dùng vật liệu thay thế và mọi nút, menu, hộp thoại vẫn thao tác được.
- Khi menu mở cạnh mép cửa sổ hoặc chồng lên vùng cuộn, nội dung và nút thoát vẫn truy cập được bằng bàn phím.
- Khi mở lại phiên đã lưu hoặc cuộn hội thoại dài trong lúc agent stream, nội dung và vị trí cuộn tiếp tục tuân theo hành vi hiện có.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001** — Herdsman MUST đưa toàn bộ 87 component web thuộc danh mục `registry:ui` tại mốc 2026-11-30 vào bộ giao diện dùng chung. Phạm vi gồm surfaces, typography, controls, overlays, navigation, data và chat. Các thành phần nền cần thiết MUST sẵn có để các component hoạt động.
- **FR-002** — Mọi màn hình và cửa sổ thuộc app MUST dùng component Glasscn thực tế ở mọi vị trí có thành phần tương đương. Phạm vi bao gồm app shell, project/workspace/session, hội thoại và composer, Command Palette, Pull Requests, Skills, MCP, Settings, file/Git, thanh trạng thái và phần điều khiển terminal hoặc cửa sổ output.
- **FR-003** — App MUST giữ tương tác chuyên biệt của editor, terminal, diff và trình hiển thị nội dung agent. Lớp điều hướng, điều khiển và phản hồi bao quanh các vùng này MUST theo Glasscn.
- **FR-004** — Giao diện MUST dùng màu theo vai trò của theme Herdsman, hỗ trợ lựa chọn sáng, tối, theo hệ thống và theme tùy chỉnh hiện có. Hành động chính, mục đang chọn và trạng thái quan trọng MUST có dấu hiệu nhận biết ngoài màu. Nhãn do app cung cấp MUST dùng tiếng Anh.
- **FR-005** — Component tương tác MUST giữ bàn phím, phím tắt, tên truy cập, focus nhìn thấy được, quy tắc đóng và trả focus. Giao diện MUST đáp ứng tùy chọn hệ thống về giảm chuyển động và giảm độ trong suốt.
- **FR-006** — Migration MUST giữ thứ tự thao tác, dữ liệu hiện có, nội dung streaming và quy trình phê duyệt agent. Hành động cần phê duyệt MUST tiếp tục yêu cầu quyết định rõ ràng từ người dùng.
- **FR-007** — Giao diện MUST hoạt động trong bản desktop đóng gói khi registry không truy cập được. Nơi thiếu hiệu ứng nâng cao MUST duy trì phân tầng, độ tương phản và khả năng thao tác.
- **FR-008** — Việc nghiệm thu MUST có danh mục đối chiếu toàn bộ component web và toàn bộ màn hình hiện có, ghi rõ nơi áp dụng, component sẵn dùng và lý do giữ từng tương tác chuyên biệt.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001** — 87/87 component web trong danh mục đã chốt có thể sử dụng trong Herdsman. 100% điểm giao diện hiện có với component tương đương được đối chiếu và chuyển sang Glasscn.
- **SC-002** — 100% luồng nghiệm thu của ba user story đạt trong app desktop. Các màn hình chính và overlay được kiểm tra ở cả chế độ sáng và tối, với ít nhất một theme tùy chỉnh và một lượt bật giảm độ trong suốt.
- **SC-003** — Chữ thường đạt tương phản tối thiểu 4.5:1, chữ lớn và chỉ báo điều khiển thiết yếu đạt tối thiểu 3:1 trên nền đã phối lớp. Tất cả luồng kiểm tra bằng bàn phím hoàn thành với focus nhìn thấy được.
- **SC-004** — Trên cùng một máy và phiên có hơn 5.000 tin, thời gian phản hồi ở phân vị 95 khi cuộn hội thoại và mở Command Palette tăng tối đa 10% so với bản trước khi đổi giao diện.

## Assumptions

- “Tất cả component” bao gồm toàn bộ danh mục component web tại mốc nêu trên. Các block mẫu, bản Expo/React Native, bộ font và preset theme tùy chọn nằm ngoài phạm vi. Component chưa có ngữ cảnh sử dụng được chuẩn bị sẵn trong bộ giao diện dùng chung.
- Mốc nghiệm thu ưu tiên bản desktop macOS theo nền tảng hiện tại của dự án. UI tiếng Anh và hành vi hiện có của các luồng nghiệp vụ là chuẩn đối chiếu.
- Danh mục và phạm vi nền tảng dựa trên [Glasscn Documentation](https://glasscn.app/docs) và [Registry](https://glasscn.app/r/registry.json). Quy tắc vật liệu và theme tham chiếu [Installation](https://glasscn.app/docs/installation) và [Theming](https://glasscn.app/docs/theming).
