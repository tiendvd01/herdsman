# Research — Bảo toàn metadata phiên agent

## Ghi metadata và điểm commit

**Decision** — Ghi snapshot vào tệp tạm riêng trong cùng thư mục, hoàn thành việc ghi tệp tạm rồi đổi tên thay thế `meta.json`. Đổi tên là bước công bố cuối cùng. Chỉ cập nhật snapshot trong bộ nhớ và xác nhận lưu sau bước này. Giữ nguyên tệp đích nếu bước chuẩn bị hay đổi tên thất bại. Dọn tệp tạm do lần ghi hiện tại tạo nếu có thể.

**Rationale** — `sidecar/src/eventlog.mjs` ghi trực tiếp, còn `saveMeta` sửa đối tượng đang dùng trước khi biết kết quả. Rust cũng ghi trực tiếp khi import Claude và mở thread Codex từ History. Áp dụng cùng quy tắc ở cả hai runtime. Rust có mẫu `NamedTempFile::new_in` và `persist` trong `src-tauri/src/project_files.rs`. Điểm commit đáp ứng gián đoạn tiến trình trên macOS với lưu trữ cục bộ. Tệp tạm còn lại sau crash có thể chứa bản chưa commit.

**Alternatives considered** — Ghi trực tiếp có thể làm hỏng bản trước. Chuyển storage sang SQLite tăng phạm vi và chi phí tương thích. Sao lưu mọi phiên bản metadata tạo thêm trường hợp cần chọn bản hợp lệ.

## Phân loại và phục hồi nhận diện

**Decision** — Phân biệt thiếu tệp, dữ liệu hỏng và lỗi đọc. Giữ định dạng object hiện hành, chấp nhận legacy chỉ có `engine_session_id` và metadata hợp lệ trước lượt đầu. Khi metadata thiếu hoặc hỏng, đối chiếu session row và các record `engine_session` hợp lệ trong log đúng phiên để lấy ID duy nhất, đồng thời xác minh agent và liên kết workspace theo dữ liệu launch của Herdsman. Khi bằng chứng mâu thuẫn, thiếu ID cho phiên từng hoạt động hoặc có lỗi đọc, báo lỗi và giữ nguyên dữ liệu. Bản phục hồi dùng chế độ Ask để người dùng xác nhận lại lựa chọn quyền. Tạo dấu vết khởi tạo bền vững trước khi gọi engine để phân biệt lần đầu bị ngắt với phiên chưa từng chạy.

**Rationale** — `sidecar/src/index.mjs` lấy `resumeId` từ metadata. Rust lưu ID khi nhận event, nhưng khi GUI đã đóng, event có thể chưa cập nhật SQLite. Tệp metadata, session row và event có thể tồn tại ở các giai đoạn khác nhau. Bản đã commit hợp lệ là nguồn chính. So khớp agent với phiên đang mở. Workspace có thể đã đổi đường dẫn, còn ID trong SQLite có thể chậm hơn snapshot sau chuyển đổi Codex hợp lệ. Chỉ áp dụng quy tắc từ chối ứng viên mâu thuẫn khi cần khôi phục nhận diện. Giữ fallback tạo thread của Codex trong luồng metadata khỏe mạnh có bằng chứng chưa dùng thread, và vô hiệu hóa fallback đó với ID đã phục hồi.

**Alternatives considered** — Dùng SQLite làm nguồn duy nhất bỏ sót phiên chạy khi GUI đóng. Đoán ID từ tên workspace hoặc tìm thread gần nhất có thể chọn sai phiên. Dùng tệp tạm làm bản phục hồi có thể áp dụng thay đổi chưa commit.

## Báo lỗi và retry

**Decision** — Kiểm tra và phục hồi metadata trước khi spawn từ các đường mở hoặc resume hiện có. Sidecar vẫn kiểm tra bản đọc khi khởi động, trước khi nạp engine. Dùng đường lỗi và trạng thái hiện hành cho lỗi trước khi socket sẵn sàng và lỗi phát sinh trong runtime.

**Rationale** — `session_resume` hiện đặt trạng thái idle sau spawn, còn lỗi khởi động sidecar có thể đến trước socket. `SessionView.tsx` có sẵn banner Resume và toast lỗi. Hai engine có thể đổi model hoặc quyền trước bước lưu, nên lỗi ghi phải báo thất bại và chặn công việc mới nếu trạng thái engine và snapshot đã lệch. Với ID engine mới nhận, giữ bằng chứng gắn với phiên qua event nhận diện hiện có khi đường ghi đó còn hoạt động. Nếu cả hai đường đều lỗi, giữ phiên ở trạng thái cần phục hồi.

**Alternatives considered** — Chỉ in stderr làm GUI mất nguyên nhân. Tiếp tục với mặc định sau lỗi đọc có thể tạo thread mới hoặc đổi chế độ quyền.
