# Feature Specification: Lệnh /btw và /fork trong Herdsman

**Feature Branch**: `master`

**Created**: 2026-12-03

**Status**: Draft

**Input**: User description: "Tôi muốn có lệnh btw và fork trong herdsman"

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Hỏi nhanh bên cạnh hội thoại (Priority: P1)

Developer dùng `/btw <câu hỏi>` để hỏi về nội dung đã trao đổi trong phiên Claude, kể cả khi agent đang làm việc. Câu trả lời hiện trong một vùng riêng có thể đóng.

**Why this priority** — Người dùng có thể hiểu thêm về công việc đang diễn ra mà vẫn giữ được mạch hội thoại chính.

**Independent Test** — Yêu cầu Claude ghi nhớ một chi tiết chỉ có trong hội thoại. Khi phiên đang chạy một tác vụ khác, dùng `/btw` để hỏi lại chi tiết đó.

**Acceptance Scenarios**

1. **Given** phiên Claude có lịch sử, **When** người dùng chọn `/btw` từ menu hoặc gõ và gửi lệnh kèm câu hỏi, **Then** câu trả lời dùng ngữ cảnh có tại lúc gửi và xuất hiện trong vùng riêng.
2. **Given** agent chính đang chạy hoặc có prompt chờ, **When** người dùng gửi rồi đóng vùng hỏi phụ, **Then** lượt chính tiếp tục, hàng chờ giữ nguyên thứ tự, và câu hỏi lẫn câu trả lời vắng mặt trong lịch sử cũng như ngữ cảnh của các lượt chính sau đó.
3. **Given** một yêu cầu hỏi phụ đang chờ, **When** người dùng chuyển sang phiên khác, **Then** kết quả chỉ thuộc phiên đã gửi. Nếu câu hỏi trống hoặc yêu cầu thất bại, Herdsman giải thích ngay trong UI và giữ nội dung đã nhập để người dùng sửa hoặc thử lại.

---

### User Story 2 - Rẽ nhánh phiên Claude (Priority: P1)

Developer dùng `/fork` để thử một hướng khác từ lịch sử hiện có. Herdsman mở phiên mới trong cùng workspace với lịch sử được kế thừa đến thời điểm rẽ nhánh.

**Why this priority** — Người dùng có thể tiếp tục hai hướng độc lập từ cùng một ngữ cảnh.

**Independent Test** — Tạo một phiên có lịch sử, gửi `/fork`, gửi một prompt vào phiên mới rồi quay lại phiên nguồn để đối chiếu lịch sử và trạng thái.

**Acceptance Scenarios**

1. **Given** phiên Claude đang rảnh và có lịch sử có thể tiếp tục, **When** người dùng chọn hoặc gõ rồi gửi `/fork`, **Then** Herdsman mở đúng một phiên mới trong cùng workspace, hiển thị lịch sử đã sao chép và cho phép gửi prompt tiếp theo.
2. **Given** phiên mới đã nhận prompt, **When** người dùng mở lại Herdsman và xem cả hai phiên, **Then** cả hai vẫn truy cập được, các lượt gửi sau khi fork chỉ xuất hiện trong phiên nhận chúng, và phiên mới dùng thiết lập model và quyền của phiên nguồn tại lúc fork.
3. **Given** phiên nguồn đang bận, chờ duyệt quyền, có prompt trong hàng chờ hoặc chưa có lịch sử có thể tiếp tục, **When** người dùng gọi `/fork`, **Then** Herdsman giải thích điều kiện còn thiếu và không tạo phiên mới.
4. **Given** người dùng gửi lặp cùng yêu cầu trong lúc Herdsman đang tạo phiên, hoặc đóng app rồi mở lại giữa thao tác, **When** trạng thái được khôi phục, **Then** mỗi yêu cầu đã nhận cho ra tối đa một phiên hoàn chỉnh hoặc lỗi có thể thử lại. Phiên nguồn vẫn tiếp tục hoạt động và danh sách không có phiên tạo dở.

### Edge Cases

- Chỉ khoảng trắng sau `/btw` được xử lý như thiếu câu hỏi. `/fork` có đối số được báo cú pháp hợp lệ.
- Phiên thiếu ngữ cảnh có thể dùng để hỏi phụ sẽ nhận thông báo ngay. Lỗi hỏi phụ được hiển thị riêng khỏi trạng thái agent chính.
- Khi đóng app, phiên chính tiếp tục chạy. Nội dung hỏi phụ là tạm thời và có thể mất khi mở lại app. Một phiên fork đã tạo thành công vẫn xuất hiện khi mở lại.
- Trong phiên dùng engine ngoài phạm vi, hai lệnh không xuất hiện trong menu. Nếu người dùng gõ trực tiếp, Herdsman báo lệnh chưa hỗ trợ cho engine đó và giữ nguyên bản nháp.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001** — Herdsman MUST cho phép tìm và chọn `/btw` và `/fork` trong menu lệnh của phiên Claude và nhận đúng cú pháp khi người dùng gõ trực tiếp. UI MUST dùng tiếng Anh cho mô tả, hướng dẫn và lỗi.
- **FR-002** — `/btw` MUST yêu cầu câu hỏi và ngữ cảnh đã có, lấy ngữ cảnh của phiên tại lúc gửi và hiển thị trạng thái chờ, câu trả lời hoặc lỗi trong vùng riêng có thể đóng. Kết quả MUST gắn với đúng phiên kể cả khi người dùng chuyển phiên.
- **FR-003** — Hỏi phụ MUST hoạt động cả lúc agent chính đang xử lý và lúc rảnh, chỉ đọc ngữ cảnh đã có, không dùng công cụ và không thay đổi lịch sử, ngữ cảnh, trạng thái hay hàng chờ của phiên chính. Khi lỗi, người dùng MUST có thể thử lại câu hỏi.
- **FR-004** — `/fork` MUST sao chép lịch sử hội thoại có thể tiếp tục thành một phiên độc lập trong cùng workspace, kế thừa thiết lập model và quyền, rồi mở phiên mới. Prompt đang chờ và tác vụ đang chạy không được chuyển sang phiên mới. Các lượt sau khi fork MUST thuộc đúng phiên nhận chúng.
- **FR-005** — Herdsman MUST chặn fork khi cú pháp sai hoặc phiên nguồn chưa sẵn sàng, giải thích nguyên nhân và cho phép thử lại sau khi điều kiện đã được đáp ứng.
- **FR-006** — Herdsman MUST chống tạo trùng trong lần gửi lặp của cùng yêu cầu đang xử lý. Sau lỗi hoặc khởi động lại, phiên mới MUST xuất hiện đầy đủ nếu đã tạo thành công. Nếu thao tác thất bại, ứng dụng MUST báo lỗi có thể thử lại và không hiển thị phiên tạo dở. Đóng ứng dụng MUST không làm gián đoạn agent chính.
- **FR-007** — Với engine chưa hỗ trợ, Herdsman MUST ẩn hai mục trong menu và giải thích khi người dùng gửi lệnh trực tiếp, đồng thời giữ bản nháp. Lệnh sai cú pháp hoặc không khả dụng MUST không được đưa vào hội thoại như prompt thông thường.

### Key Entities *(include if feature involves data)*

- **Câu hỏi phụ** — Câu hỏi và kết quả tạm thời gắn với phiên nguồn và ngữ cảnh ở thời điểm gửi.
- **Phiên nguồn** — Phiên Claude hiện tại, cung cấp ngữ cảnh cho câu hỏi phụ hoặc lịch sử cho thao tác rẽ nhánh.
- **Phiên fork** — Phiên độc lập trong cùng workspace với lịch sử kế thừa tại thời điểm fork, có thể tiếp tục sau khi mở lại ứng dụng.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001** — Trong mỗi kịch bản hỏi phụ khi phiên rảnh và khi phiên đang chạy, người dùng nhận thấy trạng thái chờ trong vòng 1 giây kể từ khi gửi. Câu trả lời sử dụng được chi tiết chỉ có trong lịch sử của phiên nguồn.
- **SC-002** — Trong toàn bộ kịch bản hỏi phụ thành công, thất bại và đóng vùng hỏi phụ, lịch sử phiên chính có 0 mục mới từ thao tác hỏi phụ và không có prompt đang chờ nào bị đổi thứ tự.
- **SC-003** — Trong toàn bộ kịch bản fork thành công, mỗi yêu cầu tạo đúng 1 phiên có thể tiếp tục. Sau khi mở lại app, các lượt riêng của mỗi phiên chỉ xuất hiện ở phiên tương ứng.
- **SC-004** — Trong kiểm thử thao tác lần đầu, ít nhất 4 trên 5 người dùng Claude tìm và gọi được cả hai lệnh từ ô soạn tin mà không cần hướng dẫn ngoài ứng dụng.

## Assumptions

- Bản đầu áp dụng cho phiên Claude. Codex, bí danh `/branch`, chọn mốc lịch sử cũ và tạo worktree nằm ngoài phạm vi.
- Hỏi phụ có vòng đời tạm thời trong lần mở app hiện tại. Câu trả lời dựa vào ngữ cảnh của phiên và không chạy công cụ để thu thập dữ liệu mới.
- Fork áp dụng cho toàn bộ lịch sử có thể tiếp tục tại thời điểm gửi lệnh, khi phiên nguồn đang rảnh và hàng chờ trống. Phiên nguồn và phiên fork dùng chung thư mục làm việc của workspace.
- Hỏi phụ cần phiên có ngữ cảnh đã trao đổi. Fork cần phiên Claude có lịch sử mà người dùng có thể tiếp tục.
