# Feature Specification: Giới hạn tài nguyên cho client chậm

**Feature Branch**: `master`

**Created**: 2026-12-03

**Status**: Draft

**Input**: User description: "Triển khai RT-03 của BR-002"

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Theo dõi phiên khi một client bị chậm (Priority: P1)

Lập trình viên đang theo dõi Claude hoặc Codex vẫn nhận được sự kiện khi một kết nối khác của cùng phiên ngừng đọc. Khi kết nối đó hoạt động lại, người dùng thấy các sự kiện đã lưu trong lúc gián đoạn.

**Why this priority** — Một kết nối bị treo không được làm gián đoạn công việc đang chạy.

**Independent Test** — Phát lại lịch sử dài cho hai client, tạm dừng một client ở mỗi chặng truyền và tiếp tục tạo sự kiện.

**Acceptance Scenarios**

1. **Given** hai client cùng theo dõi một phiên, **When** một client vượt ngân sách nhận hoặc thời gian chờ nhận, **Then** kết nối đó bị ngắt và agent cùng client còn lại tiếp tục xử lý.
2. **Given** client bị ngắt giữa phát lại hoặc truyền trực tiếp, **When** client sẵn sàng trở lại, **Then** nó nối đúng phiên và nhận bù mọi sự kiện đã lưu.
3. **Given** cửa sổ đóng trong lúc chờ nhận, **When** người dùng mở lại ứng dụng, **Then** lịch sử đã lưu xuất hiện và cùng agent vẫn tiếp tục chạy.

### User Story 2 - Từ chối thông điệp quá lớn (Priority: P2)

Lập trình viên nhận lỗi rõ ràng khi một yêu cầu gửi từ ứng dụng vượt kích thước hỗ trợ. Phiên vẫn nhận được các yêu cầu hợp lệ sau đó.

**Why this priority** — Một thông điệp quá lớn có thể chiếm bộ nhớ trước khi hệ thống xử lý yêu cầu.

**Independent Test** — Gửi thông điệp hợp lệ sát giới hạn và thông điệp vượt giới hạn, gồm trường hợp gửi từng phần.

**Acceptance Scenarios**

1. **Given** thông điệp đúng giới hạn và có ký tự nhiều byte, **When** gửi qua kết nối hoạt động bình thường, **Then** thông điệp được xử lý đầy đủ.
2. **Given** thông điệp vượt giới hạn, **When** kết nối nhận đủ dữ liệu để xác định vi phạm dù chưa có dấu kết thúc, **Then** kết nối vi phạm bị đóng và lệnh trong thông điệp đó chưa được thực thi.

### Edge Cases

- Khi một sự kiện lớn hợp lệ chiếm trọn một lô, hệ thống gửi nó trong một lô riêng.
- Khi GUI chưa xác nhận lô hiện tại, hệ thống giữ tối đa một lô đã gửi cho phiên đó. Sau khi GUI phản hồi trở lại, phiên đọc tiếp từ dữ liệu đã lưu.
- Sự kiện tạm thời có thể mất trong lúc ngắt. Nội dung đã lưu vẫn đọc lại được.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001** — Hệ thống MUST giới hạn kích thước từng thông điệp theo byte ở cả hai đầu kết nối runtime và kiểm tra trước khi phân tích nội dung.
- **FR-002** — Hệ thống MUST giới hạn riêng dữ liệu gửi chờ trên từng kết nối, trong cả phát lại và truyền trực tiếp. Khi vượt giới hạn hoặc quá thời gian chờ gửi, hệ thống MUST đóng kết nối đó.
- **FR-003** — Hệ thống MUST giới hạn số lượng và kích thước lô chờ GUI áp dụng, kể cả khi mở lịch sử của phiên đã dừng.
- **FR-004** — Hệ thống MUST tiếp tục xử lý công việc của agent và phục vụ client khỏe khi loại một kết nối chậm hoặc thông điệp quá lớn.
- **FR-005** — GUI MUST có thể tự nối lại cùng runtime sau khi gián đoạn luồng theo dõi và nhận bù từ lịch sử đã lưu.
- **FR-006** — Hệ thống MUST báo lỗi cho yêu cầu quá lớn gửi từ GUI trước khi thực thi yêu cầu.

### Key Entities

- **Kết nối client** — Kênh riêng để gửi lệnh hoặc theo dõi một phiên agent.
- **Thông điệp và lô sự kiện** — Các đơn vị truyền có giới hạn kích thước. Một lô mang một hay nhiều sự kiện của cùng phiên.
- **Xác nhận lô** — Dấu hiệu GUI đã áp dụng lô và sẵn sàng nhận tiếp.
- **Vị trí đọc** — Số thứ tự cuối đã nhận bù thành công của phiên.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001** — Với lịch sử 10.000 đến 100.000 sự kiện, khi một client ngừng đọc, dữ liệu chờ vẫn nằm trong ngân sách đã chốt. Client khỏe nhận đủ 100% sự kiện đã lưu và ít nhất một sự kiện mới khi client kia còn ngừng đọc.
- **SC-002** — Sau khi client đọc lại, 100% sự kiện đã lưu có mặt theo thứ tự của phiên và người dùng tiếp tục theo dõi trong cùng tab.
- **SC-003** — Tại mỗi ranh giới đầu vào, thông điệp hợp lệ đúng giới hạn được nhận và thông điệp lớn hơn đúng một byte bị từ chối. Kết nối khác vẫn trả lời lệnh hợp lệ.
- **SC-004** — Khi GUI ngừng phản hồi trong lúc đọc lịch sử, tối đa một lô mỗi phiên chờ được áp dụng, bất kể lịch sử có bao nhiêu lô.

## Assumptions

- Phạm vi là RT-03 (P0) trong [BR-002](../../business-requirement/BR-002.md). Đọc bù dùng khả năng đọc từ vị trí đã có của [RT-02](../109-recover-event-log/spec.md). Quy tắc phát hiện khoảng trống và áp dụng chính xác một lần trong mọi trường hợp thuộc RT-04.
- Ngân sách tài nguyên áp dụng theo kết nối và theo phiên đang mở. Ngưỡng cụ thể lấy từ định dạng lịch sử và đo tải trong kế hoạch.
