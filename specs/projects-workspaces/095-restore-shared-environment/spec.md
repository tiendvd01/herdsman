# Feature Specification: Khôi phục luồng dùng chung giữa dev và production

**Feature Branch**: `master` (nhánh hiện tại)

**Created**: 2026-11-28

**Status**: Implemented

**Input**: “Bỏ cô lập môi trường dev và production đi, khôi phục luồng ban đầu”

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Mở Herdsman với dữ liệu quen thuộc (Priority: P1)

Developer mở Herdsman từ mã nguồn để thử thay đổi và tiếp tục dùng project, workspace, lịch sử hội thoại, cài đặt và tích hợp MCP đã lưu trong bản cài đặt.

**Why this priority**: Developer có thể tiếp tục công việc khi đổi cách mở ứng dụng mà chỉ cần cấu hình Herdsman một lần.

**Independent Test**: Chuẩn bị một project, một workspace, một session có lịch sử, một cài đặt khác mặc định và một MCP đã lưu thông tin đăng nhập. Mở phiên bản cập nhật lần lượt theo hai cách và xác nhận thấy cùng dữ liệu.

**Acceptance Scenarios**:

1. **Given** bản cài đặt đã có dữ liệu, **When** developer mở bản cập nhật từ mã nguồn hoặc bản cài đặt, **Then** Herdsman dùng cùng danh tính ứng dụng và mở lại dữ liệu dùng chung.
2. **Given** developer cấu hình nơi lưu dữ liệu thay thế, **When** mở lại theo mỗi cách với cùng cấu hình, **Then** cả hai đều dùng nơi lưu đã chọn.
3. **Given** một phiên đang chờ duyệt thao tác, **When** người dùng đóng Herdsman và mở lại theo cách còn lại, **Then** agent vẫn chạy, hội thoại hiển thị đủ và quyết định duyệt vẫn thuộc về người dùng.

### User Story 2 - Dùng lại terminal, tác vụ và worktree (Priority: P2)

Developer chuyển giữa chạy từ mã nguồn và mở bản cài đặt rồi quay lại cùng terminal và worktree của Herdsman.

**Why this priority**: Công việc đang chạy và checkout đã tạo tiếp tục dùng được khi đổi cách mở ứng dụng.

**Independent Test**: Mở terminal workspace và terminal nổi, tạo một worktree, rồi đổi cách mở Herdsman để kiểm tra terminal, checkout và kết quả tác vụ.

**Acceptance Scenarios**:

1. **Given** Herdsman đang quản lý terminal và tác vụ, **When** người dùng đổi cách mở app, **Then** có thể tìm lại terminal, xem đầu ra và tìm tác vụ lập chỉ mục của cùng project.
2. **Given** hai cách mở app đều đang dùng cùng project, **When** developer tạo hoặc mở worktree, **Then** cả hai áp dụng cùng quy tắc tên branch, vị trí và xác nhận trước khi xóa checkout có thay đổi.
3. **Given** người dùng nhận thông báo hoặc nhìn thanh trạng thái và cửa sổ đầu ra, **When** mở Herdsman theo bất kỳ cách nào, **Then** giao diện dùng tên và nhãn thông báo chung của Herdsman.

### Edge Cases

- Máy từng chạy bản dev cô lập giữ nguyên kho dữ liệu, thông tin đăng nhập và tiến trình đã tạo riêng. Luồng mặc định mở kho dùng chung. Worktree cũ còn đăng ký với Git có thể xuất hiện qua luồng khám phá worktree thông thường.
- Máy chưa có dữ liệu khởi tạo kho dùng chung khi mở một trong hai bản.
- Dự án có checkout với thay đổi chưa commit vẫn cần xác nhận khi người dùng yêu cầu xóa checkout.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: Herdsman MUST khởi động bằng lệnh phát triển thông thường và bản cài đặt dưới một danh tính ứng dụng.
- **FR-002**: Hai cách mở MUST dùng cùng kho dữ liệu mặc định và cùng quy tắc chọn nơi lưu tùy chỉnh cho project, workspace, session, thiết lập và tệp do app quản lý.
- **FR-003**: Hai cách mở MUST dùng lại thông tin xác thực MCP của Herdsman từ kho bí mật dùng chung và giữ thông tin đó trong kho bí mật.
- **FR-004**: Agent và terminal do Herdsman quản lý MUST có cùng quy tắc tạo, tìm lại và xem đầu ra. Phiên đang chạy MUST tiếp tục qua lần đóng mở app, với lịch sử và yêu cầu duyệt còn đầy đủ.
- **FR-005**: Worktree MUST có cùng quy tắc đặt tên branch, chọn vị trí, khám phá và quản lý. Việc xóa worktree có thay đổi MUST tiếp tục yêu cầu xác nhận.
- **FR-006**: Hai cách mở MUST dùng cùng tên cửa sổ, thanh trạng thái và tiêu đề thông báo. Tác vụ lập chỉ mục của project MUST dùng chung cách tìm lại trạng thái.
- **FR-007**: Thay đổi MUST giữ nguyên dữ liệu, thông tin xác thực và tiến trình của bản dev cô lập cũ tại chỗ, với kho Herdsman dùng chung là nguồn dữ liệu mặc định.

### Key Entities *(include if feature involves data)*

- **Kho Herdsman dùng chung**: Project, workspace, phiên, nhật ký và tùy chọn người dùng.
- **Thông tin xác thực MCP**: Bí mật đã lưu để sử dụng tích hợp trong project.
- **Phiên và terminal**: Tiến trình đang chạy, lịch sử và yêu cầu duyệt mà người dùng truy cập lại.
- **Worktree**: Checkout gắn với project và có thể được cả hai cách mở khám phá.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Cả hai cách mở đều hiển thị đủ năm loại dữ liệu mẫu (project, workspace, lịch sử session, cài đặt và MCP đã cấu hình) và dùng được thông tin xác thực MCP đã lưu.
- **SC-002**: Một lần đổi cách mở khi phiên đang chờ duyệt giữ được toàn bộ sự kiện trước khi đóng app và cho phép phản hồi yêu cầu đang chờ trong bản mở lại.
- **SC-003**: Một lần đổi cách mở tìm lại cả terminal workspace và terminal nổi, một worktree của project và trạng thái một tác vụ lập chỉ mục.
- **SC-004**: Ở cả hai cách mở, cửa sổ chính, thanh trạng thái, cửa sổ đầu ra và thông báo hoàn thành dùng cách trình bày Herdsman chung.
- **SC-005**: Sau lần mở đầu tiên trên máy có kho dev cô lập cũ, dữ liệu mẫu của kho cũ vẫn ở nguyên chỗ và kho dùng chung mở được dữ liệu có sẵn.

## Assumptions

- Luồng ban đầu là hành vi trước khi Herdsman bổ sung cô lập môi trường. Các bước kiểm thử chuyển đổi dùng hai cách mở lần lượt trên cùng máy và tài khoản hệ điều hành.
- Dữ liệu của bản dev cô lập cũ được giữ tại chỗ. Hợp nhất dữ liệu giữa hai kho là một thay đổi độc lập.
- Dữ liệu hiển thị phụ thuộc vào phiên bản ứng dụng đang dùng. Các kiểm thử so sánh bản dev và bản cài đặt từ cùng phiên bản mã nguồn.
