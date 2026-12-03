# Quickstart — Nghiệm thu RT-01

Dùng workspace và thư mục dữ liệu thử nghiệm trên macOS, Node.js 20+, `pnpm`, Rust, `hc` và Claude/Codex đã đăng nhập. Dùng bản sao fixture trước khi thử dừng tiến trình hoặc sửa metadata. Chạy từ root của repo.

```sh
pnpm install
pnpm --dir sidecar test
cargo test --manifest-path src-tauri/Cargo.toml
pnpm test
pnpm typecheck
pnpm tauri dev
```

Chạy các ca dưới đây theo [contract](contracts/session-metadata.md) sau khi triển khai. Dùng test harness để dừng tiến trình ở ranh giới từng bước và tạo lỗi I/O có kiểm soát.

| Ca | Thiết lập và thao tác | Kết quả |
| --- | --- | --- |
| SC-001 | Với từng engine, lưu metadata hợp lệ, đổi một trường, dừng tiến trình trước tạo tệp tạm, khi ghi, trước đổi tên và ngay sau đổi tên. Mở lại phiên. | Bản trước hoặc bản sau đầy đủ. ID agent và phiên đúng. Tệp tạm sót không được chọn. |
| SC-002 | Giả lập `ENOSPC` và `EACCES` khi chuẩn bị hoặc ghi snapshot, cùng lỗi khi đổi tên. Lặp lại cho luồng sidecar và import History. | Lỗi được trả về, dữ liệu đã commit giữ nguyên, retry vẫn gắn với đúng phiên. |
| SC-003 | Mở phiên mới, phiên metadata hỏng, phiên đã dùng bị thiếu metadata, và phiên gặp lỗi đọc. Với hai ca dữ liệu hỏng/thiếu, chạy cả khi có và khi thiếu hoặc mâu thuẫn bằng chứng nhận diện. | Bốn tình trạng phân biệt được. Ca lỗi hiển thị bước xử lý bằng tiếng Anh. ID đã xác minh resume đúng, các ca còn lại không tạo phiên thay thế. |
| SC-004 | Mở một phiên Claude và một phiên Codex có metadata từ bản trước, gồm fixture chỉ có ID và fixture model null. Thử mở lại bản phục hồi trên app đóng gói. | Mỗi phiên resume đúng ngay ở lần thử đầu sau khi dữ liệu và quyền truy cập sẵn sàng. |
| Hồi quy | Đóng GUI khi agent đang chạy và mở lại. Thử lỗi lưu ở callback ID engine, đổi model/quyền và khi khởi động trước socket. Thử phiên hợp lệ chưa có lượt đầu và fallback Codex chỉ với thread chưa từng dùng. | Reconnect đúng runtime. Mọi thất bại lưu đều hiển thị, phiên đã dùng không chuyển sang thread mới. |

Dùng `pnpm build:installer` để tạo bản macOS rồi chạy lại SC-004 và ca đóng/mở GUI. Ghi kết quả theo engine, thời điểm gián đoạn, ID phiên trước/sau và thông báo lỗi. Đo thời gian mở và lưu trên cùng fixture trước và sau thay đổi.

## Kết quả nghiệm thu

- Ma trận dừng tiến trình kiểm tra snapshot nguyên trước khi commit và snapshot mới sau commit. Giả lập hết dung lượng và từ chối quyền ghi giữ nguyên snapshot trước đó và trả lỗi cho lệnh.
- Bản macOS đóng gói mở lại phiên Claude và Codex có metadata legacy. Hai ca metadata hỏng được phục hồi với cùng ID và giữ lại bản hỏng. Đóng rồi mở lại GUI khi terminal Claude còn chạy giữ nguyên terminal.
- Smoke test chạy từ tài nguyên bản đóng gói gửi một prompt trước và một prompt sau khi dừng sidecar. Cả hai agent tiếp tục với ID đã lưu. Luồng phục hồi trong GUI được kiểm tra riêng mà không gửi prompt.
- Đo cục bộ 300 lần cho cùng snapshot sau 20 lần làm nóng. P95 đọc là 0,106 ms trước thay đổi và 0,047 ms sau thay đổi. P95 ghi là 0,401 ms trước và 0,551 ms sau. Đây là số đo thao tác metadata trên máy kiểm thử, tách khỏi thời gian khởi động agent.
- Kiểm tra thêm trên DMG cuối cho ca hết dung lượng lúc khởi động, gồm lỗi ghi cả tệp thông báo. GUI vẫn hiển thị lỗi metadata và giữ nguyên bản đã lưu. Checksum DMG hợp lệ.
- Bộ Rust, frontend và typecheck đạt. Bộ Node có một lần smoke test Bash của Claude thất bại khi chạy cả suite, sau đó đạt khi chạy riêng.
