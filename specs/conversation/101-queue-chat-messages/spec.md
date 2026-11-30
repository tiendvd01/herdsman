# Feature Specification — Hàng chờ tin nhắn trong hội thoại

**Feature Branch** · `master`  
**Created** · 2026-11-29  
**Status** · Draft  
**Input** · Cho phép đưa thêm tin nhắn vào hàng chờ khi agent đang trả lời.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Gửi tin nhắn cho lượt tiếp theo (Priority: P1)

Khi Claude hoặc Codex đang xử lý một lượt, người dùng có thể soạn và xác nhận nhiều tin nhắn tiếp theo trong cùng hội thoại.

**Why this priority** · Người dùng có thể giao việc tiếp mà không phải chờ từng lượt kết thúc.

**Independent Test** · Trên mỗi loại session, gửi ba tin trong lúc agent đang trả lời và theo dõi thứ tự các lượt.

**Acceptance Scenarios**

1. **Given** agent đang xử lý hoặc chờ duyệt quyền, **When** người dùng xác nhận tin nhắn có nội dung hợp lệ, **Then** tin xuất hiện ở cuối hàng chờ, ô soạn sẵn sàng nhận tin tiếp theo và lượt hiện tại tiếp tục.
2. **Given** ba tin đang chờ, **When** lượt hiện tại hoàn tất thành công, **Then** tin đầu mở một lượt mới trong cùng hội thoại. Mỗi tin còn lại chờ lượt liền trước hoàn tất thành công.
3. **Given** session sẵn sàng và hàng chờ trống, **When** người dùng gửi tin hợp lệ, **Then** tin bắt đầu một lượt ngay theo luồng gửi hiện tại.

### User Story 2 - Xem và hủy tin đang chờ (Priority: P2)

Người dùng thấy các tin đang chờ ở gần ô soạn, theo thứ tự gửi, và có thể bỏ một tin trước khi agent bắt đầu xử lý.

**Why this priority** · Người dùng cần biết agent sẽ nhận gì tiếp theo và có thể đổi ý khi tin còn chờ.

**Independent Test** · Thêm ba tin, bỏ tin ở giữa, đổi tab rồi quay lại và kiểm tra hai tin còn lại.

**Acceptance Scenarios**

1. **Given** hàng chờ có tin văn bản và ảnh, **When** người dùng xem hàng chờ, **Then** họ thấy nội dung nhận diện của từng tin, ảnh đính kèm và thứ tự dự kiến. Tin chỉ xuất hiện trong lịch sử gửi khi được chuyển cho agent.
2. **Given** một tin còn chờ, **When** thao tác hủy được xác nhận, **Then** tin biến mất khỏi hàng chờ và agent chỉ nhận các tin còn lại theo thứ tự ban đầu.
3. **Given** hai session có hàng chờ, **When** người dùng đổi tab, **Then** mỗi tab hiển thị đúng hàng chờ của session tương ứng.

### User Story 3 - Giữ quyền quyết định sau Stop hoặc lỗi (Priority: P2)

Người dùng có thể dừng lượt đang chạy hoặc xử lý lỗi rồi chủ động tiếp tục các tin còn chờ.

**Why this priority** · Người dùng có thể kiểm tra kết quả dở dang trước khi giao thêm việc.

**Independent Test** · Thêm hai tin, bấm Stop, đợi lượt dừng rồi tiếp tục hàng chờ từ giao diện.

**Acceptance Scenarios**

1. **Given** hàng chờ có tin, **When** người dùng bấm Stop hoặc lượt hiện tại thất bại, **Then** hàng chờ tạm dừng, giữ nội dung và thứ tự, đồng thời hiện lý do và hành động tiếp tục.
2. **Given** hàng chờ tạm dừng và session đã sẵn sàng, **When** người dùng bấm tiếp tục, **Then** tin đầu đang chờ mở lượt kế tiếp. Tin mới xác nhận trong khi tạm dừng được thêm vào cuối hàng.
3. **Given** một tin đang chờ được xác nhận, **When** người dùng thoát app mà session vẫn chạy, **Then** hàng chờ tiếp tục theo kết quả lượt và khi mở lại app, người dùng thấy đúng các tin đã gửi, còn chờ hoặc đang tạm dừng.

### Edge Cases

- Nếu lưu tin vào hàng chờ thất bại, ô soạn giữ văn bản và ảnh để người dùng thử lại.
- Nếu việc chuyển tin đầu bị từ chối trước khi agent nhận, tin đó giữ vị trí đầu và hàng chờ tạm dừng. Nếu chưa xác định agent đã nhận hay chưa, giao diện báo trạng thái cần kiểm tra và giữ nội dung để người dùng quyết định. App không tự gửi lại tin chưa rõ kết quả.
- Ưu tiên xác định thao tác nào được ghi nhận trước khi hủy tin trùng thời điểm chuyển giao. Nếu tin đã được chuyển đi, giao diện báo kết quả và người dùng có thể dừng lượt bằng Stop.
- Hoạt động nền và sự kiện hoàn tất lặp lại chỉ cập nhật lượt tương ứng. Chúng không mở thêm lượt cho tin chờ.
- Nếu tiến trình session bị ngắt, khôi phục tin đã xác nhận khi mở lại session và tạm dừng hàng chờ để kiểm tra lượt dang dở.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001** · Người dùng phải có thể xác nhận tin nhắn từ ô soạn của Claude và Codex trong lúc session đang xử lý hoặc chờ quyền, đồng thời vẫn có thể bấm Stop.
- **FR-002** · Mỗi session phải giữ hàng chờ riêng. Tin chờ giữ nguyên văn bản, ảnh đính kèm, thứ tự xác nhận và lựa chọn mức suy luận áp dụng cho tin lúc gửi, nếu có.
- **FR-003** · Hệ thống phải tự chuyển một tin đầu hàng thành một lượt riêng trong cùng hội thoại khi lượt trước hoàn tất thành công và hàng chờ đang tiếp tục. Tin gửi khi session sẵn sàng và hàng chờ trống bắt đầu ngay.
- **FR-004** · Người dùng phải thấy danh sách tin chờ theo thứ tự, phân biệt được tin chờ với tin đã gửi và có thể hủy từng tin chưa chuyển giao.
- **FR-005** · Stop, lỗi lượt hoặc lỗi chuyển giao phải tạm dừng hàng chờ trước khi tin tiếp theo bắt đầu. Người dùng phải thấy lý do và có thể tiếp tục khi session sẵn sàng.
- **FR-006** · Hệ thống phải giữ tin đã xác nhận qua đổi tab, thoát app và khởi động lại app. Session còn chạy phải tiếp tục xử lý hàng chờ theo quy tắc đã định. Nếu tiến trình session bị ngắt, khi khôi phục phải giữ tin chờ và tạm dừng xử lý.
- **FR-007** · Một lần xác nhận chỉ tạo một tin chờ. Khi kết quả chuyển giao chưa rõ, hệ thống phải giữ nội dung để người dùng kiểm tra và tránh tự gửi trùng.
- **FR-008** · Quyết định duyệt quyền hoặc trả lời câu hỏi của lượt hiện tại tiếp tục đi qua thao tác dành cho lượt đó. Tin chờ chỉ được chuyển sau khi lượt đạt điều kiện hoàn tất.

### Key Entities

- **Tin nhắn chờ** · Tin thuộc một session, gồm nội dung, ảnh, mức suy luận nếu có, vị trí và trạng thái chuyển giao.
- **Hàng chờ của session** · Danh sách tin theo thứ tự xác nhận, cùng trạng thái tiếp tục hoặc tạm dừng và lý do tạm dừng.
- **Lượt hội thoại** · Một lần agent xử lý một tin, có kết quả thành công, bị dừng hoặc lỗi.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001** · Trong 20 lần xác nhận tin văn bản khi có lượt đang chạy trên mỗi loại session, ít nhất 19 lần hiện tin chờ và sẵn sàng nhận tin tiếp theo trong vòng 1 giây trên máy phát triển.
- **SC-002** · Trong kịch bản ba tin chờ trên mỗi loại session, cả ba bắt đầu đúng thứ tự, mỗi tin tạo một lượt và lặp lại kịch bản 10 lần cho cùng kết quả khi các lượt đều thành công.
- **SC-003** · Trong mỗi kịch bản Stop, lỗi và chờ duyệt quyền trên cả hai loại session, số tin chờ tự bắt đầu trước khi đủ điều kiện là 0. Sau khi thoát app và mở lại, toàn bộ tin đã xác nhận có trạng thái phù hợp với tiến độ session.
- **SC-004** · Trong năm lượt kiểm thử thao tác lần đầu, ít nhất bốn người dùng có thể thêm hai tin và hủy tin thứ hai trong vòng 30 giây mà không cần hướng dẫn.

## Assumptions

- Phạm vi là tin nhắn hội thoại từ ô soạn desktop, gồm văn bản và ảnh theo định dạng gửi hiện tại. Lệnh điều khiển đặc biệt, chỉnh sửa hoặc sắp xếp lại tin chờ và đưa tin vào giữa lượt đang chạy nằm ngoài phạm vi.
- Thứ tự dựa trên lúc session xác nhận tin. Sau Stop hoặc lỗi, hàng chờ chỉ tiếp tục khi người dùng chủ động yêu cầu.
- Tính năng dựa trên khả năng tiếp tục hội thoại và nối lại session của Claude và Codex. Xóa hẳn session kết thúc vòng đời hàng chờ tương ứng.
