# Implementation Plan — Bảo toàn metadata phiên agent

**Branch** — `master` · **Date** — 2026-12-03 · **Spec** — [RT-01](spec.md)

## Summary

Lưu snapshot metadata theo cơ chế thay thế nguyên tử, phân loại lỗi khi mở và khôi phục đúng nhận diện phiên Claude hoặc Codex từ bằng chứng đã lưu. Bao phủ sidecar, Resume và các đường mở phiên từ History.

## Technical Context

| Mục | Quyết định |
| --- | --- |
| Ngôn ngữ và phụ thuộc | Node.js 20+ với `node:fs`, Rust/Tauri với `serde_json` và `tempfile` hiện có, React/TypeScript cho luồng hiển thị lỗi. |
| Lưu trữ | `meta.json` cạnh `events.ndjson` và session row SQLite hiện hành. Giữ tương thích các snapshot legacy. |
| Kiểm thử | Node contract test và thử dừng tiến trình con, Rust test cho preflight, History và lỗi Resume, kiểm thử giao diện và smoke test bản macOS đóng gói. |
| Giới hạn | RT-01 xét crash tiến trình và lỗi I/O cục bộ. Phạm vi replay, prompt queue và runtime ownership theo đặc tả. |
| Hiệu năng | Một lần thay thế snapshot mỗi lần lưu. Chỉ đọc bằng chứng từ log trên đường phục hồi và tận dụng reader hiện có. So sánh độ trễ mở và lưu trên cùng fixture, ghi nhận số đo trong nghiệm thu. |

## Constitution Check

- **I, II** — Giữ tiến trình trong `hc` và đường reconnect hiện có. Kiểm thử riêng đóng GUI khi agent hoạt động, dừng sidecar giữa lần lưu và mở lại. Chỉ đọc event log để phục hồi nhận diện. Giữ transcript của Claude và Codex.
- **III, IV** — Khôi phục quyền từ dữ liệu phiên đã xác minh, và chặn khởi động nếu không xác định được chế độ an toàn. Tái sử dụng banner Resume, toast, token theme và primitive hiện có. Lỗi có nhãn và hướng dẫn tiếng Anh, dùng màu ngữ nghĩa hiện hành. Kiểm tra tương phản ở cả hai theme và khả năng đọc ở thang xám.
- **V, VI** — Giữ engine, SDK, giao thức `hc`, mô hình workspace và session. Dùng phản hồi lỗi hiện có và fixture tương thích cho Node và Rust. Không cần dependency hay migration mới.
- **VII** — Luồng đại diện là mở lại rồi gửi cùng một prompt vào phiên đã có, trên từng engine. Nguồn token vẫn là prompt, ngữ cảnh resume và phản hồi engine. Ước tính chênh lệch đầu vào và đầu ra là 0 trên cùng phiên và prompt, vì đọc, kiểm tra và sửa metadata đều diễn ra cục bộ. Dùng kiểm thử xác nhận quá trình phục hồi chỉ gửi đúng ID và không phát sinh lượt model. Luồng lỗi dừng trước khi gửi prompt.
- **Sau thiết kế** — Các contract giữ nguyên đường chạy agent, dữ liệu hội thoại và ràng buộc quyền. Kiểm thử qua biên sidecar, Rust và GUI nằm trong [quickstart](quickstart.md). Cổng thiết kế đạt, cổng nghiệm thu chạy ở giai đoạn triển khai.

## Project Structure

### Documentation

- [Research](research.md)
- [Data model](data-model.md)
- [Contract lưu và mở phiên](contracts/session-metadata.md)
- [Quickstart nghiệm thu](quickstart.md)

### Source Code

| Nơi thay đổi | Phạm vi |
| --- | --- |
| `sidecar/src/eventlog.mjs`, `sidecar/src/index.mjs` | Reader/writer metadata, khởi động, lưu ID và truyền lỗi qua runtime. |
| `sidecar/src/engines/codex.mjs` | Ràng buộc fallback thread khi dùng nhận diện đã phục hồi. |
| `src-tauri/src/agent.rs`, `src-tauri/src/commands/sessions.rs` | Phân loại và lập ngữ cảnh phục hồi khi launch. Đưa lỗi khởi động về luồng mở và Resume. |
| `src-tauri/src/commands/history.rs` | Ghi snapshot nguyên tử trong cả hai đường History. Kiểm tra thứ tự công bố row, metadata và event để retry cùng phiên sau lỗi. |
| `src/components/conversation/SessionView.tsx` | Tận dụng luồng hiển thị lỗi và Resume hiện có, bổ sung trình bày kết quả phục hồi khi cần. |
| `sidecar/test/`, `src-tauri/src/`, `tests/unit/` | Test hồi quy theo từng biên. |

## Implementation Sequence

1. Chốt fixture legacy dùng chung. Cài reader phân loại và ghi snapshot nguyên tử ở cả Node và Rust. Giữ các giá trị legacy hợp lệ và kiểm thử lỗi từng bước trước commit.
2. Nối mọi đường khởi động với ngữ cảnh phiên và bằng chứng nhận diện. Kiểm tra trước khi spawn và kiểm tra lại tại sidecar. Truyền kết quả lỗi nếu sidecar thất bại sau preflight nhưng trước khi socket sẵn sàng. Chỉ sửa dữ liệu cho phiên đã dừng theo cơ chế lifecycle hiện có.
3. Kiểm tra tất cả caller lưu metadata, gồm ID engine mới, fallback model và đổi quyền. Nếu engine đã đổi trạng thái mà lưu thất bại, chặn việc mới cho đến khi đồng bộ lại hoặc Resume. Giữ đường Interrupt và Kill.
4. Chạy ma trận lỗi, đường History, reconnect và Resume trên bản đóng gói với đúng engine ID.

## Complexity Tracking

Thiết kế dùng các thành phần hiện có và đáp ứng các cổng Constitution.
