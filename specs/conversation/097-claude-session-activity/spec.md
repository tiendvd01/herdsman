# Feature Specification — Hoạt động phiên Claude trong hội thoại

**Feature Branch** `master`  
**Created** 2026-11-29  
**Status** Implemented  
**Input** Hiển thị trong Herdsman những thông tin mà Claude Code CLI hiển thị trong khi làm việc.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Theo dõi công việc đang chạy (Priority: P1)

Người dùng mở phiên Claude và quan sát phần suy nghĩ được cung cấp, tiến độ công cụ và công việc nền ngay trong hội thoại.

**Why this priority** Người dùng cần biết Claude còn đang làm gì và khi nào có thể xem kết quả.

**Independent Test** Quan sát một lượt có suy nghĩ, công cụ chạy lâu và subagent chạy nền.

**Acceptance Scenarios**

1. **Given** Claude gửi nội dung suy nghĩ có thể hiển thị, **When** nội dung tới từng phần rồi hoàn tất, **Then** hội thoại có một mục suy nghĩ có thể mở để đọc, chứa bản đầy đủ khi Claude gửi bản cuối.
2. **Given** công cụ đang chạy, **When** Claude báo thời gian hoặc kết quả, **Then** thẻ công cụ cập nhật đúng lời gọi, đồng thời giữ nguyên khả năng xem kết quả và output Bash.
3. **Given** hai subagent chạy song song, **When** chúng gửi mô tả, tiến độ hoặc kết thúc, **Then** mỗi công việc cập nhật đúng mục và hiển thị kết quả thành công, thất bại hoặc dừng. Công việc nền có thể cập nhật sau khi lượt hội thoại chính kết thúc.

### User Story 2 - Xem danh sách việc và kế hoạch (Priority: P2)

Người dùng xem phần kế hoạch và danh sách việc đang làm ngay trong hội thoại.

**Why this priority** Người dùng có thể đối chiếu phần đã xong với phần còn lại.

**Independent Test** Chạy lượt có danh sách việc và một lượt ở chế độ lập kế hoạch.

**Acceptance Scenarios**

1. **Given** Claude tạo hoặc cập nhật danh sách việc, **When** thao tác thành công, **Then** một danh sách hiển thị các việc đang chờ, đang làm hoặc đã xong. Việc bị xóa biến mất và thao tác thất bại giữ nguyên danh sách.
2. **Given** Claude gửi một kế hoạch để xem xét, **When** Claude cung cấp nội dung kế hoạch, **Then** nội dung đọc được trong hội thoại và yêu cầu quyền hiện qua luồng phê duyệt hiện tại.

### User Story 3 - Hiểu khi phiên tạm chờ hoặc kết thúc (Priority: P3)

Người dùng biết khi nào Claude đang thử lại, đã nén ngữ cảnh, chạm hạn mức hoặc kết thúc với lỗi. Họ cũng đọc được thông báo và kết quả lệnh dấu gạch chéo khi Claude gửi nội dung đó.

**Why this priority** Người dùng có đủ thông tin để quyết định chờ hay can thiệp.

**Independent Test** Phát lại một phiên có nén ngữ cảnh, thử lại, hạn mức và lượt kết thúc lỗi.

**Acceptance Scenarios**

1. **Given** Claude báo thử lại, nén ngữ cảnh hoặc hạn mức cần chú ý, **When** trạng thái đến, **Then** hội thoại hiển thị trạng thái và các chi tiết khả dụng như lần thử hoặc thời điểm đặt lại.
2. **Given** một lượt kết thúc, **When** người dùng xem cuối lượt, **Then** một dòng hiển thị thời lượng và giờ kết thúc, kèm nhãn phù hợp khi lượt bị lỗi hoặc bị dừng.
3. **Given** người dùng đóng Herdsman giữa lượt, **When** mở lại cùng phiên, **Then** các mục đã ghi xuất hiện đúng thứ tự và một bản cập nhật được phát lại giữ nguyên số mục.

### Edge Cases

- Suy nghĩ bị ngắt giữ lại phần đã hiển thị. Nội dung suy nghĩ bị ẩn bởi Claude không xuất hiện.
- SDK hoặc model cũ có thể bỏ qua một số trường. Giao diện chỉ trình bày dữ liệu nhận được.
- Subagent chưa báo lại sau khi tiến trình khởi động lại hiển thị trạng thái không xác định cho tới khi có cập nhật mới.
- Danh sách việc trống hoặc một thay đổi bị từ chối không tạo mục tiến độ sai.
- Các mục dài có thể mở bằng bàn phím và xuống dòng trong vùng hội thoại.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001** Herdsman hiển thị suy nghĩ do Claude cung cấp khi nội dung đến, rồi cập nhật cùng mục khi nhận bản đầy đủ.
- **FR-002** Herdsman hiển thị thời gian chạy của công cụ khi Claude báo và giữ luồng lệnh Bash, kết quả công cụ và phê duyệt hiện có.
- **FR-003** Herdsman hiển thị mô tả, tiến độ và trạng thái cuối được báo của subagent và công việc nền, theo từng công việc.
- **FR-004** Herdsman hiển thị nội dung kế hoạch khi có và duy trì một danh sách việc theo các thay đổi thành công do Claude báo.
- **FR-005** Herdsman hiển thị thông báo nén ngữ cảnh, thử lại, hạn mức cần chú ý, nguyên nhân lỗi và nội dung lệnh dấu gạch chéo khi Claude báo.
- **FR-006** Dòng cuối lượt hiển thị thời lượng theo phút và giây khi có dữ liệu, cùng giờ hoàn tất, lỗi hoặc dừng.
- **FR-007** Mở lại hội thoại khôi phục thông tin đã ghi, cập nhật đúng mục khi nhận thêm dữ liệu và hỗ trợ các phiên được tạo trước tính năng này.
- **FR-008** Dùng nhãn tiếng Anh cho thông tin do Herdsman trình bày, giữ nguyên nội dung Claude và hiển thị an toàn dưới dạng văn bản hoặc nội dung hội thoại đã xử lý.

### Key Entities

- **Hoạt động** Có danh tính, mô tả, trạng thái và thông tin tiến độ khả dụng.
- **Danh sách việc** Các mục Claude đang theo dõi trong phiên, mỗi mục có tên và trạng thái.
- **Thông báo phiên** Sự kiện đáng chú ý hoặc tổng kết lượt với những chi tiết Claude cung cấp.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001** Trong lượt kiểm thử có suy nghĩ và công cụ chậm, mục tiến độ cập nhật trước khi kết quả công cụ xuất hiện.
- **SC-002** Hai công việc chạy song song và hai thay đổi danh sách việc đều cập nhật đúng mục trong toàn bộ kịch bản kiểm thử.
- **SC-003** Người kiểm thử xác định được nguyên nhân chờ hoặc kết thúc cho cả ba trường hợp thử lại, bị giới hạn và lỗi từ hội thoại.
- **SC-004** Khi mở lại một phiên kiểm thử giữa lượt và nhận lại các cập nhật đã có, 100% mục đã ghi được giữ và số mục không tăng vì phát lại.

## Assumptions

- Phạm vi là thông tin hoạt động của phiên mà Claude cung cấp cho Herdsman. Tính năng tuân theo bố cục hội thoại Herdsman. Các bề mặt riêng của terminal như thao tác phím, menu cấu hình và recap tự động thuộc chế độ CLI.
- Danh sách việc và phần suy nghĩ phụ thuộc model, thiết lập và dữ liệu Claude cung cấp.
- Hạn mức trên thanh trạng thái tiếp tục phục vụ việc theo dõi mức sử dụng thường ngày. Hội thoại chỉ ghi thông báo hạn mức cần chú ý.
