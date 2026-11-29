# Feature Specification: Mở tệp ngoài project từ Rich Conversation

**Feature Branch** — `master` (nhánh hiện tại)

**Created** — 2026-11-28

**Status** — Draft

**Input** — Đường dẫn tới bản nháp Markdown trong vault Obsidian hiển thị dưới dạng mã nội dòng trong chat. Người dùng muốn bấm vào đường dẫn để mở tệp trong tab mới của Herdsman, kể cả khi tệp nằm ngoài project.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Mở bản nháp ngoài project từ tin nhắn (Priority: P1)

Người dùng đọc phản hồi của agent và bấm vào đường dẫn để xem bản nháp ngay trong Herdsman.

**Why this priority** — Người dùng có thể đọc tài liệu được nhắc tới trong chat mà không cần sao chép đường dẫn hoặc chuyển sang ứng dụng khác.

**Independent Test** — Tạo tệp Markdown ngoài project tại một đường dẫn có thư mục `issue 292`. Hiển thị toàn bộ đường dẫn dưới dạng mã nội dòng trong một tin nhắn rồi bấm vào đường dẫn. Kiểm tra nội dung và tab đang được chọn.

**Acceptance Scenarios**

1. **Given** tin nhắn chứa đường dẫn tuyệt đối dưới dạng mã nội dòng tới tệp `issue 292/solution-v4-draft.md` ngoài project, **When** người dùng bấm vào đường dẫn, **Then** Herdsman mở đúng tệp trong tab mới, đưa tab đó ra trước và giữ các tab đang mở. Toàn bộ đường dẫn vẫn là một liên kết khi xuống dòng do chiều rộng khung chat.
2. **Given** một tin nhắn mới hoặc một tin nhắn mở lại từ lịch sử có đường dẫn tuyệt đối dạng văn bản không chứa khoảng trắng hoặc có liên kết Markdown tới một tệp ngoài project, **When** người dùng kích hoạt bằng chuột hoặc bàn phím, **Then** Herdsman mở đúng tệp. Nếu tệp đã có tab trong project hiện tại, Herdsman đưa tab đó ra trước. Tab tệp ngoài thư mục làm việc của phiên hiển thị nội dung ở chế độ chỉ đọc.
3. **Given** thư mục project và worktree có hai tệp cùng đường dẫn tương đối, **When** người dùng kích hoạt đường dẫn tương đối trong phiên của worktree, **Then** Herdsman mở tệp của worktree. Đường dẫn tuyệt đối trỏ thẳng tới bản ở thư mục project mở đúng bản đó. Nếu tham chiếu ghi dòng 12, cột 5, tab đưa người dùng đến vị trí đó.
4. **Given** agent đang chạy và một tin nhắn chứa đường dẫn tệp ngoài project, **When** người dùng mở tệp rồi đóng và mở lại Herdsman, **Then** agent vẫn tiếp tục chạy, hội thoại được khôi phục và việc hiển thị lại tin nhắn không tự mở tệp.

### User Story 2 - Tiếp tục đọc khi tệp không mở được (Priority: P2)

Khi một tệp đã di chuyển hoặc không thể đọc, người dùng biết chuyện gì xảy ra và có thể tiếp tục đọc ở vị trí đang xem.

**Why this priority** — Tin nhắn có thể được xem lại sau khi tệp đích đã thay đổi.

**Independent Test** — Xóa một tệp sau khi liên kết xuất hiện, kích hoạt liên kết và kiểm tra thông báo, tab và vị trí đọc.

**Acceptance Scenarios**

1. **Given** tệp đã biến mất sau khi liên kết xuất hiện, bị từ chối quyền đọc hoặc có nội dung mà tab Files không hỗ trợ, **When** người dùng kích hoạt liên kết, **Then** Herdsman hiển thị lỗi bằng tiếng Anh tại hội thoại, giữ vị trí đọc và các tab đang mở.
2. **Given** tin nhắn chứa một đường dẫn chưa tồn tại, đường dẫn thư mục hoặc một đường dẫn tương đối đi ra ngoài thư mục làm việc, **When** người dùng đọc tin nhắn, **Then** tham chiếu đó giữ dạng văn bản hoặc mã nội dòng, tùy cách agent trình bày.

### Edge Cases

- Đường dẫn có khoảng trắng được nhận diện đầy đủ khi nằm trong mã nội dòng hoặc là đích của liên kết Markdown. Dấu câu kết thúc câu đứng ngoài đường dẫn dạng văn bản.
- Nếu tham chiếu có dòng hoặc cột, tab đưa người dùng tới vị trí đó. Nếu số dòng vượt độ dài hiện tại của tệp, tab đưa người dùng tới dòng cuối.
- URL web và khối mã nhiều dòng giữ hành vi hiển thị hiện có.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001** — Rich Conversation MUST hiển thị đường dẫn tuyệt đối tới tệp cục bộ tồn tại dưới dạng liên kết, kể cả khi tệp nằm ngoài project hoặc worktree. Hỗ trợ đường dẫn dạng văn bản không chứa khoảng trắng, mã nội dòng và đích liên kết Markdown, trong cả tin nhắn mới lẫn khi mở lại phiên từ lịch sử.
- **FR-002** — Người dùng MUST có thể kích hoạt toàn bộ liên kết bằng chuột hoặc bàn phím. Khi kích hoạt, Herdsman MUST mở đúng tệp đọc được và được hỗ trợ trong một tab Files mới của project hiện tại, hoặc đưa tab đã mở của tệp đó ra trước. Tệp ngoài thư mục làm việc của phiên mở ở chế độ chỉ đọc, theo cách tab Files hiện có xử lý tệp tuyệt đối bên ngoài.
- **FR-003** — Đường dẫn tương đối MUST tiếp tục lấy thư mục làm việc của phiên làm gốc và chỉ mở đích nằm trong thư mục đó. Đường dẫn tuyệt đối MUST mở đúng tệp được chỉ định. Tham chiếu có dòng hoặc cột MUST đưa người dùng tới vị trí được nêu.
- **FR-004** — Đích không tồn tại, đích là thư mục và đường dẫn tương đối ra ngoài thư mục làm việc MUST giữ cách hiển thị của văn bản hoặc mã nội dòng khi đích được kiểm tra. Nếu người dùng kích hoạt liên kết đã hiển thị mà lần mở thất bại, Herdsman MUST báo lỗi bằng tiếng Anh tại hội thoại, giữ vị trí đọc và giữ các tab đang mở.
- **FR-005** — Herdsman MUST chỉ mở tệp sau khi người dùng kích hoạt liên kết. Việc mở tệp MUST giữ nguyên nội dung hội thoại và tiến trình agent. Khi khởi động lại, Herdsman MUST khôi phục hội thoại và kết nối lại với agent theo luồng hiện có.
- **FR-006** — URL web và khối mã nhiều dòng MUST giữ hành vi hiện có.

### Key Entities *(include if feature involves data)*

- **Tham chiếu tệp** gồm đường dẫn trong tin nhắn, phiên chứa tin nhắn và vị trí dòng hoặc cột nếu được nêu.
- **Tab tệp** hiển thị nội dung của tệp đích trong project mà người dùng đang xem.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001** — Toàn bộ mẫu hợp lệ trong bộ kiểm tra gồm đường dẫn tuyệt đối dạng văn bản, mã nội dòng có khoảng trắng, liên kết Markdown và tin nhắn lịch sử đều mở đúng tệp ngoài project trong một lần kích hoạt. Trường hợp mở lại cùng tệp giữ số lượng tab.
- **SC-002** — Trong ít nhất 19 trên 20 lần thử với tệp Markdown cục bộ đọc được dưới 100 KB, nội dung tệp xuất hiện trong tab trong vòng 2 giây sau khi kích hoạt.
- **SC-003** — Cả ba trường hợp tệp biến mất, không đọc được và định dạng không được hỗ trợ đều báo lỗi khi người dùng kích hoạt liên kết đã hiển thị, đồng thời giữ vị trí đọc và các tab đang mở.
- **SC-004** — Ít nhất 4 trên 5 người dùng thử mở được bản nháp ngoài project từ tin nhắn ngay lần đầu, không cần hướng dẫn.

## Assumptions

- Phạm vi là tham chiếu trong nội dung tin nhắn của Rich Conversation và các loại tệp cục bộ mà tab Files hỗ trợ. Vault Obsidian trong ví dụ được truy cập như một thư mục cục bộ.
- Đường dẫn tuyệt đối trong tin nhắn là cách chỉ rõ tệp ngoài workspace. Chế độ chỉ đọc của tab tệp ngoài workspace áp dụng cả khi tệp đích thuộc một project khác.
- Đặc tả này mở rộng quy tắc giới hạn đích của đường dẫn tuyệt đối trong spec 044 và 083 cho nội dung tin nhắn. Các bề mặt khác trong các spec đó tiếp tục theo phạm vi của chúng.
