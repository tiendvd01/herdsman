# Feature Specification: Hiển thị cây file của worktree

**Feature Branch**: `master` (nhánh hiện tại)

**Created**: 2026-11-30

**Status**: Implemented

**Input**: “Làm tính năng nếu đang ở worktree thì hiện file tree của worktree đấy đi”

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Duyệt file theo workspace đang chọn (Priority: P1)

Khi làm việc trong một worktree, người dùng mở tab **Files** để xem source của worktree đó ngay trong project hiện tại.

**Why this priority** — Người dùng cần thấy các file của đúng checkout đang làm việc.

**Independent Test** — Chuẩn bị một project và hai workspace dùng worktree riêng, mỗi checkout có một file nhận diện riêng. Mở **Files** và chuyển lần lượt giữa các workspace.

**Acceptance Scenarios**

1. **Given** workspace dùng worktree đang được chọn, **When** người dùng mở **Files** và bung một thư mục, **Then** cả thư mục gốc lẫn các mục bên trong đều thuộc worktree đó.
2. **Given** **Files** đang hiển thị worktree A, **When** người dùng chuyển sang worktree B cùng project, **Then** cây file tự đổi sang B và các mục chỉ có trong A biến mất.
3. **Given** người dùng đang xem một worktree, **When** họ chuyển sang workspace dùng thư mục project hoặc về ngữ cảnh chỉ chọn project, **Then** **Files** hiển thị cây file của thư mục project.

### User Story 2 - Tìm và mở đúng bản của file (Priority: P2)

Người dùng tìm và mở file từ cây đang xem để đọc hoặc sửa đúng bản trong checkout hiện tại.

**Why this priority** — Hai checkout có thể có file cùng đường dẫn tương đối nhưng nội dung khác nhau.

**Independent Test** — Tạo một file cùng đường dẫn nhưng khác nội dung trong thư mục project và worktree, rồi tìm, mở và lưu từ **Files** trong worktree.

**Acceptance Scenarios**

1. **Given** một truy vấn tên file, **When** người dùng tìm trong **Files** khi đang ở worktree, **Then** kết quả tìm theo tên hoặc đường dẫn tương đối thuộc worktree đó.
2. **Given** file cùng đường dẫn tương đối đã mở từ checkout khác, **When** người dùng mở file từ cây hoặc kết quả tìm của worktree, **Then** trình chỉnh sửa hiển thị đúng nội dung của worktree và thao tác lưu chỉ sửa bản trong worktree.
3. **Given** cùng một đường dẫn có trạng thái Git khác nhau ở hai checkout, **When** người dùng xem cây ở mỗi checkout, **Then** chỉ báo Git trên cây phản ánh checkout đang hiển thị.

### Edge Cases

- Nếu worktree đang chọn bị xóa hoặc không thể truy cập, **Files** hiển thị lỗi. Khi người dùng chuyển sang một workspace có thư mục hợp lệ, cây file hiển thị thư mục đó.
- Khi người dùng chuyển workspace trong lúc cây hoặc kết quả tìm đang tải, dữ liệu trả về từ workspace cũ không xuất hiện trong cây của workspace mới.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001** — **Files** MUST dùng thư mục làm việc của workspace đang chọn làm gốc cho cây và mọi thư mục con. Khi chỉ có project được chọn, gốc MUST là thư mục project.
- **FR-002** — **Files** MUST tự cập nhật khi đổi workspace hoặc quay về ngữ cảnh project. Cây và kết quả tìm MUST thuộc checkout đang chọn ngay cả khi dữ liệu checkout trước trả về muộn.
- **FR-003** — Tìm theo tên hoặc đường dẫn tương đối, cùng các chỉ báo trạng thái Git trên cây, MUST dùng cùng thư mục gốc với cây đang hiển thị.
- **FR-004** — Mở từ cây hoặc kết quả tìm tương đối MUST đọc đúng file trong checkout đang xem. Thao tác lưu MUST sửa đúng file đã mở, kể cả khi checkout khác có cùng đường dẫn tương đối.
- **FR-005** — Nếu thư mục worktree không truy cập được, **Files** MUST hiển thị lỗi cho thư mục đó và tiếp tục hiển thị đúng cây khi người dùng chọn workspace hợp lệ.

### Key Entities *(include if feature involves data)*

- **Project** — Thư mục đã đăng ký trong Herdsman, dùng làm gốc khi chỉ chọn project.
- **Workspace** — Ngữ cảnh làm việc của project, dùng thư mục project hoặc một Git worktree riêng.
- **File đang mở** — Một file cụ thể trong checkout. Đường dẫn tương đối giống nhau ở hai checkout có thể đại diện cho hai file khác nhau.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001** — Trong ba ngữ cảnh kiểm thử (chỉ chọn project, workspace dùng thư mục project, workspace dùng worktree), **Files** hiển thị đúng file nhận diện ở cả 3 ngữ cảnh, với 0 thao tác đổi thư mục thủ công.
- **SC-002** — Trong 10 lần chuyển qua lại giữa hai worktree, cây và kết quả tìm hiện đúng checkout ở cả 10 lần sau khi tải, với 0 lần hiển thị dữ liệu trả về muộn từ checkout trước.
- **SC-003** — Với hai file cùng đường dẫn tương đối nhưng khác nội dung, người dùng mở và lưu đúng bản ở cả 2 checkout. File ở checkout còn lại giữ nguyên nội dung sau mỗi lần lưu.

## Assumptions

- Workspace đang chọn quyết định thư mục gốc, kể cả khi chưa mở session nào. Tính năng dựa trên worktree đã gắn với workspace trong Herdsman.
- Phạm vi là tab **Files**, gồm duyệt cây, tìm tương đối, chỉ báo Git và mở hoặc lưu file từ cây. Tìm theo đường dẫn tuyệt đối tiếp tục dùng đường dẫn người dùng nhập.
