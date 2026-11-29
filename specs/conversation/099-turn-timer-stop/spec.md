# Feature Specification — Turn timer and Stop

**Branch** · `master`  
**Created** · 2026-11-29  
**Status** · Implemented  
**Input** · Hiện thời gian chạy và thay Send bằng Stop trong lúc agent đang xử lý.

## User Scenarios & Testing

### User Story 1 - Xem thời gian chạy (Priority: P1)

Khi chờ Claude hoặc Codex trả lời, người dùng thấy dòng `Working (0s)` và thời gian tăng theo từng giây ngay trong hội thoại.

**Giá trị** · Người dùng biết lượt đang chạy đã kéo dài bao lâu mà không cần mở terminal.

**Kiểm thử độc lập** · Gửi prompt mất vài giây, quan sát bộ đếm cùng nội dung đang stream, rồi chờ lượt kết thúc.

1. **Given** một lượt vừa bắt đầu, **When** đồng hồ qua hai giây, **Then** hội thoại chuyển từ `Working (0s)` sang `Working (2s)`.
2. **Given** lượt đang chờ duyệt quyền, **When** người dùng cho phép tiếp tục, **Then** bộ đếm tiếp tục tính từ lúc lượt đó bắt đầu.
3. **Given** lượt vẫn chạy trong lúc đổi tab hoặc đóng app, **When** người dùng xem lại session, **Then** bộ đếm phản ánh cả thời gian đã trôi qua khi họ rời đi.
4. **Given** lượt đã xong, bị dừng hoặc lỗi, **When** hội thoại cập nhật, **Then** bộ đếm trực tiếp biến mất. Dòng thời lượng kết thúc hiện có vẫn xuất hiện khi agent báo kết quả. Lượt mới có bộ đếm riêng.

### User Story 2 - Dừng lượt từ vị trí Send (Priority: P1)

Khi agent đang chạy hoặc đang chờ duyệt quyền, người dùng thấy nút Stop ở vị trí Send và có thể dừng lượt bằng một lần bấm hoặc bằng bàn phím.

**Giá trị** · Người dùng tìm thấy thao tác dừng ngay tại vị trí đã dùng để gửi prompt.

**Kiểm thử độc lập** · Bắt đầu lượt, soạn một bản nháp rồi bấm Stop. Kiểm tra đúng session nhận lệnh dừng và Send trở lại khi lượt kết thúc.

1. **Given** lượt đang chạy hoặc chờ duyệt quyền, **When** người dùng nhìn vào composer, **Then** vị trí Send hiển thị biểu tượng dừng có tên truy cập `Stop`. Nút `Interrupt turn` và nhãn `Esc` được gỡ khỏi giao diện.
2. **Given** nút Stop đang hiện, **When** người dùng kích hoạt nút, **Then** lượt của session hiện tại nhận yêu cầu dừng và bản nháp được giữ.
3. **Given** lượt kết thúc hoặc lỗi, **When** trạng thái cập nhật, **Then** Send trở lại. Nếu yêu cầu dừng lỗi nhưng lượt vẫn chạy, giao diện báo lỗi và người dùng có thể thử lại.

### Edge Cases

- Lượt kéo dài từ 60 giây hiển thị phút và giây, ví dụ `Working (1m 3s)`.
- Khi thiếu mốc bắt đầu trong dữ liệu phiên đang chạy, hội thoại hiện `Working` cho tới khi có mốc.
- Hai session chạy song song có bộ đếm và thao tác Stop riêng. Hội thoại lịch sử chỉ hiện kết quả đã lưu.

## Requirements

### Functional Requirements

- **FR-001** · Hội thoại Claude và Codex MUST hiển thị thời gian đã trôi qua của lượt đang chạy hoặc đang chờ duyệt quyền với độ chính xác một giây. Nội dung đang stream vẫn hiển thị.
- **FR-002** · Bộ đếm MUST lấy mốc của session đang xem và khôi phục từ mốc đó khi người dùng mở lại. Bộ đếm kết thúc cùng lượt và một lượt mới có mốc riêng.
- **FR-003** · Composer MUST hiện hành động Stop tại vị trí Send trong cả trạng thái xử lý và chờ quyền. Stop dùng biểu tượng hình vuông và tên truy cập tiếng Anh. Giao diện MUST gỡ nút `Interrupt turn` và nhãn `Esc`.
- **FR-004** · Stop MUST gửi yêu cầu dừng lượt hiện tại của session, giữ bản nháp và sử dụng thông báo lỗi hiện có nếu yêu cầu thất bại. Khi hết lượt, vị trí đó trở về Send.
- **FR-005** · Hội thoại lịch sử MUST tiếp tục hiện dữ liệu kết thúc lượt như hiện tại.

### Key Entities

- **Lượt agent** · Thuộc một session, có mốc bắt đầu, trạng thái hiện tại và kết quả khi kết thúc.
- **Bản nháp** · Văn bản và tệp đính kèm chưa gửi của session.

## Success Criteria

### Measurable Outcomes

- **SC-001** · Với mỗi engine, lượt thử kéo dài ít nhất 5 giây hiển thị thời gian sai lệch tối đa 1 giây so với mốc trạng thái bắt đầu, kể cả sau khi mở lại hội thoại.
- **SC-002** · Trong cả hai trạng thái chạy và chờ quyền, một lần kích hoạt Stop gửi đúng một yêu cầu dừng tới session đang xem và giữ nguyên bản nháp.
- **SC-003** · Trong các trường hợp hoàn thành, dừng và lỗi, giao diện bỏ bộ đếm và trở lại Send ngay khi nhận trạng thái kết thúc, đồng thời giữ các kết quả lịch sử đã lưu.

## Assumptions

- Bộ đếm dùng thời gian đã trôi qua kể từ khi app ghi nhận lượt đang xử lý, bao gồm cả thời gian chờ duyệt quyền.
- Yêu cầu bỏ `Esc` áp dụng cho nhãn hiển thị. Phím tắt Escape và thao tác gửi tiếp bằng Enter hiện có vẫn dùng được.
- Tính năng áp dụng cho hội thoại trong Herdsman và dựa trên thông tin trạng thái session hiện có.
