# Feature Specification: Đồng bộ hội thoại khi kết nối lại

**Feature Branch**: `master`

**Created**: 2026-12-03

**Status**: Draft

**Input**: RT-04 (P0) của [BR-002](../../business-requirement/BR-002.md)

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Tiếp tục theo dõi đúng hội thoại (Priority: P1)

Lập trình viên mở lại Herdsman hoặc trở lại tab phiên sau khi mất kết nối và thấy đúng nội dung cùng trạng thái hiện tại của phiên Claude hoặc Codex.

**Why this priority** — Người dùng cần dựa vào hội thoại đã khôi phục để tiếp tục công việc đang chạy.

**Independent Test** — Theo dõi cùng một phiên từ hai cửa sổ. Ngắt một cửa sổ ở thời điểm chuyển từ đọc lịch sử sang theo dõi trực tiếp và giữ cửa sổ kia kết nối để đối chiếu.

**Acceptance Scenarios**

1. **Given** GUI đã áp dụng đến sự kiện 20, **When** kết nối lại và nhận lại sự kiện 20 cùng các sự kiện kế tiếp qua lịch sử và luồng trực tiếp, **Then** mỗi sự kiện chỉ có một lần tác động lên hội thoại và trạng thái. Sự kiện mới tiếp tục xuất hiện đúng thứ tự trong cùng phiên.
2. **Given** GUI đã nhận đến sự kiện 24 và mới áp dụng thành công đến 22, **When** kết nối bị ngắt rồi khôi phục, **Then** GUI đọc bù từ sau 22 nếu trạng thái đến 22 còn dùng được. Nếu GUI đã đóng và mất trạng thái đó, GUI dựng lại từ lịch sử.
3. **Given** tin nhắn đang hiển thị dở khi mất kết nối, **When** agent hoàn tất tin nhắn và lưu sự kiện hoàn tất trong lúc GUI vắng mặt, **Then** sau khi kết nối lại, người dùng thấy toàn bộ nội dung hoàn tất đúng một lần.

### User Story 2 - Tự khôi phục khi thiếu sự kiện (Priority: P2)

Lập trình viên tiếp tục theo dõi phiên khi một sự kiện bị bỏ sót. Nếu lịch sử không thể đọc bù, GUI cho biết trạng thái đồng bộ chưa hoàn tất.

**Why this priority** — Một mục bị thiếu có thể làm sai cả nội dung hiển thị và trạng thái của lượt.

**Independent Test** — Bỏ qua một sự kiện trước khi chuyển các sự kiện mới hơn đến GUI. Lần lượt thử với lịch sử còn đầy đủ và lịch sử không thể đọc.

**Acceptance Scenarios**

1. **Given** GUI đã áp dụng đến 22, **When** nhận 24 trước 23, **Then** GUI đọc bù từ lịch sử, áp dụng 23 rồi 24 và tiếp tục theo dõi trực tiếp mà người dùng không cần tải lại.
2. **Given** đọc bù gặp lỗi trước khi khép khoảng trống, **When** các sự kiện sau khoảng trống vẫn đến, **Then** GUI giữ phần đã áp dụng, báo đồng bộ chưa hoàn tất và giữ vị trí đọc trước khoảng trống. Khi lịch sử đọc được trở lại, GUI đọc bù tiếp từ vị trí đã áp dụng.
3. **Given** hai phiên có sự kiện cùng số thứ tự, **When** một phiên cần đọc bù, **Then** mỗi phiên chỉ áp dụng sự kiện của chính nó và phiên còn lại tiếp tục cập nhật.

### Edge Cases

- Sau nhiều lần mất kết nối liên tiếp ngay trong lúc đọc bù, mỗi lần nối lại dùng vị trí GUI đã áp dụng thành công đến thời điểm đó.
- Các sự kiện đến muộn từ kết nối cũ tuân theo cùng quy tắc kiểm tra phiên, thứ tự và trùng lặp.
- Khi phiên chưa có sự kiện đã lưu, GUI có thể theo dõi từ đầu mà không báo thiếu lịch sử.
- Việc mất cập nhật tạm thời không tạo khoảng trống trong chuỗi sự kiện đã lưu. Nội dung đã hoàn tất vẫn dựng lại đầy đủ.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001** — Mỗi sự kiện đã lưu MUST có danh tính ổn định gồm phiên và số thứ tự trong phiên. Danh tính và thứ tự MUST thống nhất giữa lịch sử và luồng trực tiếp, kể cả khi mở lại phiên cũ có lịch sử hỗ trợ đọc lại.
- **FR-002** — GUI MUST áp dụng các sự kiện đã lưu theo thứ tự của phiên và đúng một lần trên trạng thái hội thoại đang dựng. Bản gửi lại MUST không làm lặp nội dung hoặc tác động lên trạng thái.
- **FR-003** — Cursor MUST phản ánh sự kiện cuối trong chuỗi liên tục GUI đã áp dụng thành công. GUI MUST chỉ dùng cursor để đọc tiếp khi trạng thái hội thoại tương ứng còn dùng được. Nếu mất trạng thái đó, GUI MUST dựng lại từ đầu lịch sử.
- **FR-004** — Khi nối lại hoặc phát hiện khoảng trống, GUI MUST tự đọc bù từ lịch sử đã lưu. GUI MUST hoãn áp dụng sự kiện sau khoảng trống và phối hợp với luồng trực tiếp để sự kiện phát sinh trong lúc đọc bù vẫn xuất hiện đúng một lần theo thứ tự.
- **FR-005** — Khi không thể đọc bù, GUI MUST giữ phần hội thoại đã áp dụng, cho biết đồng bộ chưa hoàn tất bằng thông báo tiếng Anh và tiếp tục từ vị trí đã áp dụng khi thử lại.
- **FR-006** — Lịch sử đã lưu MUST đủ để dựng lại nội dung hoàn tất và trạng thái phiên có thể xác định từ sự kiện đã lưu, kể cả khi các cập nhật tạm thời bị mất.
- **FR-007** — GUI MUST quản lý danh tính sự kiện, vị trí đã áp dụng và quá trình đồng bộ riêng cho từng phiên.

### Key Entities

- **Sự kiện đã lưu** — Thay đổi bền vững của hội thoại hoặc trạng thái, được nhận diện bằng phiên và số thứ tự.
- **Cập nhật tạm thời** — Nội dung hiển thị trong lúc agent đang làm việc, có thể mất khi gián đoạn.
- **Cursor của GUI** — Vị trí cuối cùng của chuỗi đã áp dụng liên tục, gắn với trạng thái đã dựng của một phiên.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001** — Với cả Claude và Codex, ở ba thời điểm ngắt gồm đang đọc lịch sử, đang chuyển sang theo dõi trực tiếp và đang theo dõi trực tiếp, 100% sự kiện đã lưu của cùng phiên được áp dụng đúng thứ tự và không có lần áp dụng trùng. Hội thoại và trạng thái khớp cửa sổ theo dõi liên tục tại cùng mốc sự kiện.
- **SC-002** — Trong mọi ca thử nhận trước thứ tự, gián đoạn giữa nhận và áp dụng, hoặc đọc bù gặp lỗi, cursor vượt qua 0 sự kiện chưa được áp dụng. Người dùng tiếp tục theo dõi trong cùng tab mà không phải tải lại khi lịch sử đã đọc được.
- **SC-003** — Khi bỏ toàn bộ cập nhật tạm thời của một lượt, 100% nội dung hoàn tất đã lưu của lượt đó được dựng lại đầy đủ trong đúng một mục hội thoại.
- **SC-004** — Với ca tải 10.000 và 100.000 sự kiện, đo thời gian từ lúc nối lại thành công đến khi hội thoại bắt kịp mốc đối chiếu. Cả hai mức tải MUST đạt ngưỡng thời gian nghiệm thu xác định từ số đo trên máy mục tiêu ở bước lập kế hoạch theo BR-002.

## Assumptions

- Đọc bù dựa trên lịch sử và khả năng đọc tiếp của [RT-02](../109-recover-event-log/spec.md). Việc ngắt client chậm và giới hạn dữ liệu chờ thuộc [RT-03](../110-limit-slow-clients/spec.md).
- GUI tự phục hồi khi lịch sử còn đọc được. Với lỗi kéo dài, mặc định hiển thị phần hội thoại đã xác nhận và trạng thái đồng bộ chưa hoàn tất.
- Phạm vi đúng một lần áp dụng cho việc dựng hội thoại và trạng thái GUI. Khôi phục prompt, vòng đời runtime, duyệt quyền và tác động bên ngoài của tool thuộc phạm vi riêng.
