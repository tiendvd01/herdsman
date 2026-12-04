# UI Contract — Hoạt động trong hội thoại

| Tình huống | Kết quả quan sát được | Yêu cầu |
| --- | --- | --- |
| Có đoạn bước liên tiếp trong lượt | Một dòng tóm tắt tại vị trí đoạn, có số bước và trạng thái khả dụng. Bước hiện một lần, đúng thứ tự. Lời nhắn, yêu cầu thao tác và ranh giới lượt ngắt đoạn. | FR-001, FR-002 |
| Đang chạy, stream bắt đầu hoặc lượt kết thúc | Nhóm tự mở trong lúc có bước chạy trước phản hồi. Lúc lời đáp bắt đầu hoặc lượt kết thúc, nhóm tự thu gọn. Lỗi hoặc lượt bị dừng vẫn nhận biết ở dòng tóm tắt. Bước thiếu kết quả đã kết thúc có nhãn Status unknown khi không xác định được kết quả. | FR-002, FR-003 |
| Chọn mở hoặc đóng, kể cả khi cuộn ra khỏi viewport | Trạng thái mở phản ánh điều khiển hiện tại và giữ lựa chọn thủ công. Tab đến được điều khiển, Enter hoặc Space kích hoạt, focus nhìn thấy được. Dùng nhãn, biểu tượng trạng thái và trạng thái disclosure có thể đọc bằng công nghệ hỗ trợ. | FR-003, FR-006 |
| Mở bước có dữ liệu | Hiện chi tiết được cung cấp. Có đường truy cập đầy đủ lệnh, đầu ra, diff và liên kết tệp tương ứng, kể cả View in Agents nơi phiên đang dùng thao tác này. Nguồn tìm kiếm hợp lệ có badge hostname. Đóng và mở lại nhóm khôi phục lựa chọn của bước. | FR-004 |
| Kết nối lại hoặc mở lại | Cùng dữ liệu replay cho cùng nhóm, bước và thứ tự. Phiên cũ chỉ có lời nhắn vẫn đọc được. | FR-005 |
| Nhóm đóng khi agent cần phản hồi | Thẻ phê duyệt và câu hỏi vẫn xuất hiện trong khu vực tương tác của phiên, theo thứ tự hiện có. Nút Stop vẫn truy cập được. | FR-006 |

Ví dụ nhãn giao diện tiếng Anh gồm “Activity · 1 step”, “Activity · 3 steps”, “In progress”, “Failed”, “Stopped” và “Status unknown”.
