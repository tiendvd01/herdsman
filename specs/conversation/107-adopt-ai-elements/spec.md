# Feature Specification: Áp dụng AI Elements cho hội thoại Herdsman

**Feature Branch** · `master` (nhánh hiện tại)
**Created** · 2026-12-02
**Status** · Refined
**Refined** · 2026-12-02 — Yêu cầu thay thế trực tiếp component hiện tại của AI chat bằng component hoặc tổ hợp component từ shadcn/ui AI Elements.
**Refined** · 2026-12-02 — Chốt hành vi cuộn, ô soạn, hoạt động agent, hàng chờ và câu hỏi.
**Input** · Áp dụng các mẫu giao diện trong [shadcn/ui AI Elements](https://ui.shadcn.com/docs/ai-elements) cho hội thoại Herdsman.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Đọc hội thoại và theo dõi lượt chạy (Priority: P1)

Người dùng Claude hoặc Codex đọc khung chat được dựng bằng Chat và Message, đồng thời có thể phân biệt lời nhắn, phản hồi và hoạt động của agent ngay trong lượt liên quan.

**Why this priority** · Đọc tiến độ và kết quả là thao tác chính của khung hội thoại.

**Independent Test** · Mở một phiên có lịch sử và một phiên đang trả lời cho mỗi agent.

1. **Given** phiên có lịch sử gồm văn bản, bảng Markdown, mã, ảnh, sơ đồ, biểu đồ và thẻ công cụ, **When** mở hội thoại, **Then** nội dung hiển thị theo đúng thứ tự và các thao tác sao chép mã, mở ảnh, mở sơ đồ và mở tệp vẫn truy cập được.
2. **Given** phản hồi đang xuất hiện, **When** người dùng cuộn lên đọc, **Then** vị trí đọc được giữ, bản xem trước lời nhắn gần nhất ghim ở đầu khung khi tin gốc nằm hoàn toàn phía trên vùng đọc, cho phép quay lại tin gốc bằng chuột hoặc bàn phím và người dùng có thể quay lại phần mới nhất.
3. **Given** lượt có hoạt động công cụ hoặc suy luận được agent cung cấp, **When** mở chi tiết, **Then** các mục xuất hiện theo thứ tự trong lượt, chi tiết đã hoàn tất mặc định thu gọn và mỗi mục mở ra đúng tên, trạng thái, nội dung và liên kết tệp có sẵn. Với lệnh shell, người dùng xem được toàn bộ lệnh và đầu ra sẵn có.

### User Story 2 - Soạn, gửi và quản lý tin chờ (Priority: P1)

Người dùng có thể nhập yêu cầu, cấu hình lượt và kiểm soát các tin đã xếp hàng ngay trong khung chat qua Prompt Input, Model Selector và Queue.

**Why this priority** · Gửi yêu cầu và kiểm soát thời điểm chạy là các thao tác lặp lại trong mọi phiên.

**Independent Test** · Soạn và gửi một yêu cầu kèm ảnh, rồi gửi thêm hai tin khi agent đang chạy.

1. **Given** ô soạn đang có bản nháp, **When** người dùng chọn thiết lập phiên, mở rộng hoặc thu gọn ô soạn, **Then** văn bản, ảnh, focus và vị trí con trỏ được giữ theo hành vi hiện hành.
2. **Given** phiên sẵn sàng, **When** người dùng gửi bằng nút hoặc Enter, **Then** đúng một lượt bắt đầu. Shift+Enter xuống dòng, menu lệnh slash tiếp tục hoạt động và lỗi gửi giữ bản nháp.
3. **Given** agent đang chạy và có hai tin chờ, **When** người dùng hủy một tin hoặc bấm Stop, **Then** thao tác áp dụng đúng tin hoặc lượt. Hàng chờ có thể thu gọn, vẫn hiện số tin và trạng thái tạm dừng. Khi mở, danh sách hiện đúng thứ tự, lý do tạm dừng và tùy chọn tiếp tục khi phiên sẵn sàng.

### User Story 3 - Phản hồi yêu cầu của agent (Priority: P1)

Người dùng có thể kiểm tra nội dung yêu cầu cấp quyền và trả lời câu hỏi trong đúng phiên qua Confirmation và Questionnaire.

**Why this priority** · Các thao tác này quyết định agent có thể tiếp tục và thực hiện hành động nào.

**Independent Test** · Mở một yêu cầu duyệt chỉnh sửa và một bộ câu hỏi có lựa chọn, câu tự nhập và trường bí mật.

1. **Given** yêu cầu chạy lệnh hoặc chỉnh sửa đang chờ, **When** người dùng xem chi tiết, **Then** thấy lệnh đầy đủ hoặc diff tương ứng trước khi chọn Allow hoặc Deny.
2. **Given** agent gửi bộ câu hỏi, **When** người dùng trả lời lần lượt, quay lại sửa, gửi cả bộ hoặc bỏ qua, **Then** lựa chọn đơn, đa lựa chọn và câu trả lời riêng được giữ khi đổi câu, và quyết định cuối đi về đúng yêu cầu. Trường được đánh dấu bí mật che nội dung đang nhập.
3. **Given** app đóng trong lúc còn yêu cầu chờ, **When** mở lại và kết nối với phiên còn chạy, **Then** yêu cầu hiện ở trạng thái chờ hoặc đã giải quyết tương ứng với trạng thái thực tế.

### Edge Cases

- Phiên trống hoặc phiên cũ thiếu dữ liệu hoạt động vẫn cho phép đọc nội dung sẵn có và soạn lời nhắn khi phiên sẵn sàng. Chi tiết chỉ xuất hiện khi có dữ liệu tương ứng.
- Khi ảnh, sơ đồ hoặc biểu đồ lỗi, hiển thị trạng thái không khả dụng hoặc nội dung nguồn theo hành vi hiện hành. Phần còn lại của hội thoại vẫn sử dụng được.
- Khi chuyển phiên trong lúc phản hồi đang xuất hiện, mỗi phiên hiển thị đúng hội thoại, trạng thái lượt, hàng chờ và yêu cầu của mình.
- Khi lỗi chuyển giao khiến trạng thái gửi chưa rõ, giữ nội dung để người dùng kiểm tra và tránh tự gửi trùng.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001** · Hội thoại Claude và Codex phải thay khung hội thoại, vùng cuộn và phần hiển thị lượt hiện tại bằng Chat, Message Scroller và Message từ tài liệu shadcn/ui AI Elements. Người dùng phải thấy đúng thứ tự tin nhắn, nội dung lịch sử, nội dung đang xuất hiện và trạng thái lượt, đồng thời giữ được vị trí đọc khi cuộn lên. Giữ bản xem trước ghim và thao tác nhảy về tin gốc theo đặc tả 098.
- **FR-002** · Phản hồi phải tiếp tục hiển thị nội dung phong phú và các thao tác đọc hiện có, gồm Markdown, bảng, mã, công thức, ảnh, Mermaid, biểu đồ, diff, sao chép mã và mở tệp. Nội dung do người dùng hoặc agent cung cấp phải được hiển thị an toàn.
- **FR-003** · Thay phần hiển thị hoạt động công cụ và suy luận hiện tại bằng Tool và Reasoning cho những lượt có dữ liệu tương ứng. Người dùng phải xem được trạng thái và chi tiết sẵn có của hoạt động, gồm toàn bộ lệnh shell, đầu ra và liên kết tệp khi được cung cấp. Hiển thị Tool và Reasoning theo thứ tự trong lượt, mặc định thu gọn chi tiết đã hoàn tất.
- **FR-004** · Thay ô soạn hiện tại bằng Prompt Input và thay phần chọn model, mức suy luận bằng Model Selector ở những phiên hỗ trợ. Ô soạn phải giữ thao tác đính kèm và xem ảnh, lệnh slash, gửi bằng Enter, xuống dòng bằng Shift+Enter, mở rộng và đổi chiều cao. Giữ nút Expand/Collapse, tay nắm resize, bản nháp, focus và vị trí con trỏ theo đặc tả 030.
- **FR-005** · Thay danh sách tin chờ hiện tại của từng phiên bằng Queue, với các mục thể hiện tin nhắn người dùng đang chờ gửi. Khi thu gọn, Queue vẫn hiện số tin và trạng thái tạm dừng nếu có. Khi mở, người dùng phải nhận biết được thứ tự, hủy từng tin chưa chuyển, dừng lượt đang chạy và tiếp tục hàng chờ khi phiên sẵn sàng. Stop, lỗi lượt hoặc lỗi chuyển giao phải tạm dừng hàng chờ theo quy tắc hiện hành.
- **FR-006** · Thay component duyệt quyền hiện tại bằng Confirmation và component trả lời câu hỏi của agent bằng Questionnaire. Questionnaire hiển thị mỗi lần một câu, cho phép quay lại sửa và chỉ gửi cả bộ khi đáp ứng điều kiện hiện hành. Phải giữ nội dung cần kiểm tra trước khi duyệt, điều kiện gửi câu trả lời, thao tác bỏ qua và quy tắc xử lý quyền hiện hành.
- **FR-007** · Khi mở lại app, người dùng phải xem được lịch sử trước và sau bản cập nhật. Phiên còn chạy phải tiếp tục xử lý và hiển thị đúng tiến độ, tin chờ đã xác nhận và yêu cầu chờ sau khi kết nối lại.
- **FR-008** · Các thao tác trong khung chat phải dùng được bằng bàn phím, có tên truy cập và focus nhìn thấy được trong theme sáng lẫn tối. Trạng thái quan trọng phải có dấu hiệu ngoài màu sắc. Nhãn do Herdsman cung cấp dùng tiếng Anh và nội dung hội thoại giữ nguyên ngôn ngữ gốc.

- **FR-009** · Từng phần giao diện nêu trong FR-001 và FR-003 đến FR-006 phải trực tiếp render và tương tác qua component hoặc tổ hợp component từ tài liệu được dẫn. Có thể điều chỉnh theo theme và gắn hành vi hiện có của Herdsman vào các component thay thế. Gỡ phần triển khai giao diện cũ đã được thay thế nếu không còn nơi sử dụng.

### Key Entities *(include if feature involves data)*

- **Lượt hội thoại** · Lời nhắn của người dùng, ảnh đính kèm, phản hồi, trạng thái và hoạt động agent thuộc lượt đó.
- **Tin chờ** · Yêu cầu thuộc một phiên, có nội dung, ảnh, thứ tự và lựa chọn suy luận tại lúc xác nhận nếu phiên hỗ trợ.
- **Yêu cầu phản hồi** · Yêu cầu cấp quyền hoặc bộ câu hỏi thuộc một lượt, có trạng thái chờ hoặc đã giải quyết.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001** · Với cả Claude và Codex, toàn bộ kịch bản nghiệm thu của ba luồng đọc, soạn và phản hồi agent đạt trong cả theme sáng lẫn tối.
- **SC-002** · Sau 10 phút đóng app giữa lượt đang chạy hoặc đang chờ phản hồi, mỗi phiên thử nghiệm khôi phục đủ lịch sử, thứ tự tin chờ và trạng thái yêu cầu thực tế, với 0 lượt gửi trùng.
- **SC-003** · Trên cùng thiết bị và cùng lịch sử hội thoại đại diện, trung vị của 5 lần đo thời gian từ mở phiên đến khi có thể đọc và cuộn nội dung tăng tối đa 10% so với bản hiện hành.
- **SC-004** · Ít nhất 4 trong 5 người dùng quen Herdsman tìm được tin chờ, mở chi tiết lệnh và hoàn tất một yêu cầu phản hồi ngay lần đầu mà không cần hướng dẫn.

- **SC-005** · Kiểm tra giao diện thực tế của cả Claude và Codex xác nhận 100% phần giao diện có đối chiếu trong FR-001 và FR-003 đến FR-006 sử dụng component tương ứng ở mọi trạng thái áp dụng.

## Assumptions

- Phạm vi là màn hình hội thoại và các điều khiển gắn với phiên Claude/Codex. Sidebar, Git, Settings và terminal độc lập nằm ngoài phạm vi.
- Phạm vi thay thế bao gồm các mẫu AI Elements có luồng tương ứng đã liệt kê trong yêu cầu chức năng. Các phần riêng của Herdsman có thể được gắn vào component thay thế để giữ đầy đủ thao tác hiện có. Mẫu Questionnaire hỗ trợ luồng hỏi đáp hiện có. Các khả năng như checkpoint hoặc gợi ý prompt nằm ngoài phạm vi.
- Hành vi dựa trên các đặc tả hội thoại hiện hành, gồm [Hội thoại và soạn tin](../030-conversation-composer/spec.md), [Tin nhắn gần nhất](../098-sticky-latest-message/spec.md), [Hàng chờ](../101-queue-chat-messages/spec.md) và [Câu hỏi của agent](../105-answer-agent-questions/spec.md).
- Phạm vi thay đổi là giao diện. Nội dung gửi cho agent, số lượt gọi agent, vòng đời phiên, dữ liệu lịch sử và chính sách cấp quyền tiếp tục theo hành vi hiện hành.
