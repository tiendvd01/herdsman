# Mô hình dữ liệu

| Thực thể | Dữ liệu | Quy tắc |
| --- | --- | --- |
| Lựa chọn session | `Session.reasoning_effort: string \| null` | `null` là Default. Migration thêm cột nullable, để mặc định null cho hàng cũ. Phiên mới, `/clear` và lần đầu nhập phiên CLI dùng null. Chỉ phiên Codex có giá trị cụ thể. |
| Khả năng model | `ModelOption.reasoning_efforts?: { value: string, description?: string }[]`, danh tính model đang dùng | Mảng rỗng xác nhận model không có tùy chọn. Trường thiếu hoặc không tìm thấy model giữ trạng thái chưa xác định. ID mức giữ nguyên theo catalog của Codex. |
| Yêu cầu gửi của composer | Mã gửi duy nhất theo lần bấm, session, snapshot nội dung và ảnh, model hiện hành và mức đã lưu tại thời điểm xếp hàng | Snapshot nằm trong luồng bản nháp của frontend. Sidecar đưa tin và ảnh vào lịch sử sau khi bắt đầu. Mã gửi xuất hiện trong sự kiện kết quả. Thao tác lưu hoặc đổi model sau thời điểm gửi chỉ áp dụng cho yêu cầu tiếp theo. |

## Chuyển trạng thái

- Chọn mức cụ thể từ catalog của model hiện hành hoặc chọn Default. Lưu lựa chọn theo session và cập nhật cache UI sau khi thành công. Dùng trạng thái đang chạy, đang chờ duyệt và đang lưu để ngăn lựa chọn xung đột.
- Khi danh sách xác nhận mức không còn được hỗ trợ, chỉ chuyển sang null nếu model, session và mức vẫn khớp với lần kiểm tra. Báo lý do trước khi gửi với Default. Lỗi tải giữ lựa chọn. Lượt gắn mức cụ thể chỉ gửi khi mức có thể được xác nhận. Người dùng có thể chủ động chọn Default để tiếp tục trong lúc lỗi tải.
- Yêu cầu đi từ xếp hàng đến đã bắt đầu hoặc bị từ chối trước khi bắt đầu. Sau khi bắt đầu, trạng thái thành công, lỗi hoặc ngắt theo vòng đời hiện có của lượt. Kết quả chỉ cập nhật bản nháp của phiên và mã gửi tương ứng. Khi timeout chưa có kết quả, hiển thị trạng thái chưa xác định và giữ snapshot để người dùng đối chiếu với lịch sử.
- Khi ứng dụng đóng trong lượt, sidecar và sự kiện tiếp tục chạy độc lập. Khi mở lại, SQLite cung cấp lựa chọn phiên và event log khôi phục lịch sử. Tin đã bắt đầu xuất hiện trong lịch sử khi phát lại.
