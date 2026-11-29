# Nghiên cứu triển khai

## 1. Khả năng suy luận theo model

**Quyết định** — Mở rộng `list_models` và dùng chung query theo session của `ModelSwitcher`. Codex adapter đọc `supportedReasoningEfforts` từ `model/list`, theo hết trang khi cần, và đối chiếu theo model Codex báo từ `thread/start` hoặc `thread/resume`, hoặc model mới sidecar đã xác nhận. Chỉ dùng hàng catalog của đúng model. Nếu model đang dùng bị ẩn, lấy metadata bằng tra cứu có hàng ẩn mà vẫn giữ danh sách chọn model theo quy tắc hiện tại. Phân biệt mảng rỗng đã xác nhận với trường bị thiếu, model chưa xác định và lỗi tải. [Tài liệu model/list](https://developers.openai.com/codex/app-server/#list-models-modellist)

**Lý do** — Herdsman đã có đường truy vấn model. `defaultReasoningEffort` và `isDefault` trong catalog lần lượt là mức gợi ý của model và model được đề xuất. Cấu hình Codex của workspace có thể chọn giá trị khác.

**Phương án đã cân nhắc** — Danh sách mức cố định sẽ bỏ sót khác biệt theo model và phiên bản. Query tách riêng sẽ lặp yêu cầu và có thể lệch thời điểm cập nhật model.

## 2. Lưu theo session và khôi phục Default

**Quyết định** — Dùng trường nullable của session trong SQLite, đọc giá trị đã lưu khi Tauri gửi yêu cầu. Codex gửi mức cụ thể qua `turn/start.effort`. Khi cần bỏ override đã dính vào thread, tái sử dụng đường tạo kết nối App Server mới và resume cùng thread với model hiện hành được truyền rõ ràng. Dùng cấu hình mặc định do Codex nạp cho workspace. Áp dụng cùng lần kết nối lại nếu cần bỏ override của quyền. Kiểm tra báo cáo `reasoningEffort` trong fixture để xác nhận kết nối mới đã quay về cấu hình. [Schema lượt gửi Codex 0.172.0](https://github.com/openai/codex/blob/rust-v0.172.0/codex-rs/app-server-protocol/schema/typescript/v2/TurnStartParams.ts), [mã xử lý resume](https://github.com/openai/codex/blob/rust-v0.172.0/codex-rs/app-server/src/request_processors/thread_processor.rs), [mã xử lý lượt](https://github.com/openai/codex/blob/rust-v0.172.0/codex-rs/app-server/src/request_processors/turn_processor.rs)

**Lý do** — Override của `turn/start` tồn tại sang lượt sau. Omit hoặc gửi null đều giữ override đang có. Ở phiên bản kiểm tra, cold resume có model rõ ràng bỏ qua mức ghi trong metadata lịch sử và nạp cấu hình workspace. Khi cold resume ban đầu thiếu model rõ ràng, Codex có thể khôi phục mức lịch sử. Nếu lượt gửi kế tiếp dùng Default, sau khi Codex trả model thực tế, resume với model đó trước khi bắt đầu lượt. Phiên mới thừa hưởng cấu hình ngay từ đầu. Giữ nguyên ID thread, kiểm tra CWD, và chỉ thay kết nối sau khi resume thành công.

**Phương án đã cân nhắc** — Đọc cấu hình và gửi một mức cụ thể cho Default sẽ cần tự tái hiện quy tắc fallback của Codex, gồm lúc cấu hình không đặt mức và catalog tạm lỗi. Ghi global preference sẽ làm lựa chọn rò sang phiên mới. Viết lại cấu hình Codex trên đĩa nằm ngoài phạm vi.

## 3. Xác nhận lượt gửi và giữ bản nháp

**Quyết định** — Giữ ack xếp hàng hiện tại và bổ sung kết quả theo mã gửi cho composer Codex. Kết quả được phát khi Codex chấp nhận hoặc từ chối bắt đầu. Dùng chính sự kiện `user_message` có mã gửi làm kết quả thành công. Từ chối trước khi bắt đầu phát sự kiện từ chối có mã gửi, không thêm tin người dùng vào lịch sử. Composer dùng kho bản nháp hiện có để giữ nội dung và ảnh cho đến kết quả. Nếu người dùng tiếp tục soạn, cập nhật theo mã gửi để kết quả muộn không xóa nội dung mới.

**Lý do** — `Composer.send` hiện xóa bản nháp sau ack từ `session_prompt`, trong khi `submitPrompt` ack trước `turn/start`. Một lượt có thể nằm trong hàng đợi lâu hơn timeout socket 15 giây. Kết quả dựa trên mã gửi giữ khả năng xếp hàng hiện tại và phân biệt lỗi RPC trước khi bắt đầu với lỗi trong lượt đã chấp nhận. Dùng thông báo `turn/started` hoặc kết quả RPC khớp lượt để hòa giải nếu ack bị mất. Timeout hoặc mất kết nối đơn thuần không chứng minh Codex đã từ chối lượt.

**Phương án đã cân nhắc** — Chờ kết quả trực tiếp trong lệnh Tauri khiến ack có thể timeout dù lượt đang xếp hàng hợp lệ. Chặn gửi khi phiên đang chạy làm thay đổi tính năng gửi nối tiếp hiện có. Chỉ preflight catalog bỏ sót lỗi từ App Server sau khi danh sách đã tải.

## 4. Giao diện và tương thích

**Quyết định** — Dùng các primitive menu của composer hiện có, giữ focus bàn phím và dùng dấu chọn kèm nhãn cho mức hiện tại. Dùng trạng thái của session để khóa đổi mức, thông báo tiếng Anh gần bộ chọn khi tự về Default và cho phép Retry khi catalog lỗi. Dữ liệu khả năng và xác nhận gửi là bổ sung tương thích trên socket. Sidecar cũ dùng đường gửi hiện tại khi lựa chọn là Default. Nếu có mức riêng mà sidecar chưa hỗ trợ, giữ phiên và bản nháp rồi báo cách quay về Default hoặc cập nhật phiên.

**Lý do** — Sidecar có thể sống qua lần cập nhật Herdsman. Kiểm tra khả năng trước khi chuyển sang cơ chế mới tránh giả vờ áp dụng mức mà sidecar cũ không hiểu.

**Phương án đã cân nhắc** — Tự khởi động lại sidecar làm gián đoạn phiên đang chạy hoặc chờ duyệt.

## Phạm vi xác minh

Đã đối chiếu code Herdsman, schema sinh từ CLI 0.172.0 và mã nguồn Codex cùng phiên bản. Kiểm thử hành vi reset trên App Server đang chạy và toàn bộ luồng end-to-end thuộc bước triển khai. Không cần nâng phiên bản Codex hoặc thêm dependency để bắt đầu.
