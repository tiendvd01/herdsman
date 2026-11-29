# Hợp đồng Reasoning Level

## Composer và Tauri

- Composer chỉ render Reasoning Level cho Codex. Nhãn hiện tại và dấu chọn thể hiện mức của session. Menu hỗ trợ bàn phím, cho biết đang tải, không có mức cụ thể, lỗi tải kèm Retry, và khóa thay đổi khi đang chạy hoặc chờ duyệt. Luồng reset hiện thông báo trước lượt tiếp theo.
- Mở rộng response `session_list_models` hiện tại với trường tùy chọn `reasoning_efforts` của từng model. Trường `current` tiếp tục là model do sidecar xác nhận. Nhận diện khả năng mới từ sidecar trước khi gửi yêu cầu dùng xác nhận theo mã gửi.
- Lệnh lưu mức nhận ID phiên, mức cụ thể hoặc null và model hiện hành đã đối chiếu. Khi tự reset, cập nhật có điều kiện theo mức cũ và model đã kiểm tra. Trả lỗi nếu session/model đã thay đổi hoặc đang chạy. Selection thành công chỉ tác động tới phiên đó.
- Đường `session_prompt` mới cho Codex mang mã gửi. Rust đọc mức đã lưu và chuyển snapshot vào lệnh socket hiện có. Sidecar chụp model ở lúc xếp hàng. Nếu model chưa được xác định, dùng model Codex báo sau khi khởi tạo. Ack chỉ xác nhận yêu cầu đã vào hàng đợi. Tauri hoặc socket từ chối trước khi xếp hàng giữ nguyên bản nháp và thông báo lỗi.

## Sidecar và Codex

| Tình huống | Kết quả |
| --- | --- |
| Mức cụ thể hợp lệ | `turn/start` nhận `effort` đúng giá trị, trên đúng thread và với model của yêu cầu. Nếu schema hỗ trợ, truyền mã gửi qua `clientUserMessageId` để đối chiếu lượt. Xác nhận mức theo catalog khi model thay đổi giữa lúc xếp và lúc thực thi. |
| Default không có override cần bỏ | `turn/start` để Codex dùng cấu hình workspace. |
| Default sau override hoặc kế thừa mức lịch sử | Cold resume trên kết nối App Server mới với model cụ thể. Giữ nguyên thread, CWD, quyền và lịch sử. Chỉ sau resume thành công mới gửi lượt với mặc định đã nạp. |
| Bắt đầu thành công | Append đúng một `user_message` có mã gửi và liên kết ảnh đã lưu. Đảm bảo tin người dùng đi trước các sự kiện hiển thị của lượt. |
| Từ chối trước khi bắt đầu | Trả lỗi có mã gửi tương ứng qua stream kết quả. Dọn ảnh tạm, giữ nguyên lịch sử gửi và cho phép thử lại chủ động. Lỗi dùng tiếng Anh, có hướng chọn mức khác hoặc Default khi liên quan đến mức. |
| Timeout hoặc kết nối rơi khi chưa rõ kết quả | Hòa giải theo sự kiện bắt đầu/nhật ký của lượt. Hiển thị trạng thái chưa xác định và giữ snapshot để đối chiếu với lịch sử. Chỉ cho phép gửi lại từ bản nháp bằng thao tác của người dùng sau khi xác nhận lượt cũ bị từ chối. |
| Lỗi sau khi bắt đầu | Giữ tin đã nhận và báo lỗi theo trạng thái lượt hiện có. |
| Sidecar cũ | Giữ protocol đang dùng. Default đi theo luồng cũ. Mức cụ thể cần xác nhận khả năng mới trước khi được gửi. |
| Claude, `hc send`, slash command nội bộ | Giữ giao thức và cơ chế xác nhận đang có. `/compact` vẫn dùng lệnh compact riêng. |

Catalog thử nghiệm phải có trường hợp model hỗ trợ khác nhau, danh sách rỗng, thiếu metadata và timeout. Fixture lượt thử phải phân biệt RPC từ chối, phản hồi đến chậm, sự kiện bắt đầu và lỗi sau khi bắt đầu. Schema App Server đã đối chiếu với Codex CLI 0.172.0. [Tài liệu App Server](https://developers.openai.com/codex/app-server/)
