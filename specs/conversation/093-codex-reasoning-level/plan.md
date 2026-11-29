# Implementation Plan: Chọn mức suy luận cho Codex

**Branch**: `master` (nhánh Git hiện tại) | **Date**: 2026-11-28 | **Spec**: [Chọn mức suy luận cho Codex](spec.md)

**Input**: `specs/conversation/093-codex-reasoning-level/spec.md`

## Summary

Thêm bộ chọn Reasoning Level cạnh Model trong ô soạn tin Codex. Lấy các mức được hỗ trợ từ catalog của Codex, lưu lựa chọn theo phiên và truyền lựa chọn cho Codex khi bắt đầu lượt. Khôi phục cấu hình mặc định của Codex khi người dùng chọn Default hoặc khi model xác nhận mức cũ không còn được hỗ trợ. Giữ bản nháp đến khi lượt gửi được chấp nhận.

## Technical Context

| Mục | Phương án |
| --- | --- |
| Ngôn ngữ và nền tảng | React/TypeScript, Rust/Tauri 2 và Node.js sidecar hiện có. Ưu tiên macOS. |
| Tích hợp | Dùng chung truy vấn model, menu của composer, đường gửi tin Tauri–sidecar và Codex App Server hiện có. Đối chiếu schema với Codex CLI 0.172.0 đã cài tại workspace. |
| Lưu trữ | Thêm một trường nullable vào session SQLite. Migration giữ nguyên các phiên hiện có. |
| Kiểm thử | Vitest cho composer, Rust cho lưu phiên và tương thích dữ liệu cũ, Node.js contract test cho socket và App Server. Kiểm tra thủ công theo [quickstart](quickstart.md). |
| Hiệu năng | Dùng chung catalog model, tránh gọi App Server để tải lại theo từng lần mở menu khi dữ liệu còn hợp lệ. |
| Phạm vi | Một tùy chọn trong composer Codex, hiệu lực từ lượt kế tiếp. Phiên mới bắt đầu ở Default. |

## Constitution Check

| Nguyên tắc | Kiểm tra trước nghiên cứu và sau thiết kế |
| --- | --- |
| I. Agent sống độc lập với app | Pass. Việc lưu lựa chọn và kết nối lại dùng vòng đời phiên hiện có. Xác minh đóng app khi Codex đang làm việc hoặc chờ duyệt. |
| II. Không mất dữ liệu hội thoại | Pass. Giữ transcript gốc và log append-only. Xác minh lượt bị từ chối giữ bản nháp và không tạo tin đã gửi giả hoặc lượt trùng. |
| III. Developer kiểm soát agent | Pass. Khóa đổi mức khi phiên đang chạy hoặc chờ duyệt. Giữ các thiết lập quyền và thao tác điều khiển phiên hiện có. |
| IV. Hiển thị giàu thông tin và giữ hiệu năng | Pass. Dùng chung catalog với bộ chọn model. Phản hồi trực tiếp trong composer và giữ luồng stream hiện tại. |
| V. Tương thích hệ sinh thái | Pass. Codex App Server cung cấp metadata và thực thi lượt. Contract test bao phủ đường tích hợp và tương thích sidecar cũ. |
| VI. Project → Workspace → Session | Pass. Tùy chọn thuộc session. Dùng SQLite và cơ chế truy vấn hiện có. |
| Giao diện và chất lượng | Pass. Nhãn tiếng Anh, menu và token theme hiện có. Dùng dấu chọn kèm nhãn, giữ focus rõ và kiểm tra tương phản ở theme sáng, tối và thang xám. Phủ regression khi app đóng giữa lượt và khi đang chờ duyệt. |

## Project Structure

### Documentation (this feature)

```text
specs/conversation/093-codex-reasoning-level/
├── spec.md
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
└── contracts/
    └── codex-reasoning.md
```

### Source Code (repository root)

```text
src/components/composer/    Composer, bộ chọn model và Reasoning Level
src/components/conversation/ Vòng đời phiên và kết nối lại composer
src/lib/                    Kiểu dữ liệu Session/ModelOption, API, query và dev mock
src/stores/                 Đưa kết quả gửi có mã vào luồng sự kiện session
src-tauri/migrations/       Migration thêm lựa chọn cho session
src-tauri/src/              Session store, Tauri commands và giao tiếp sidecar
sidecar/src/                Dispatcher socket và Codex adapter
tests/unit/                 Kiểm thử composer và tương tác bộ chọn
sidecar/test/               Contract test Codex và socket
```

**Structure Decision** — Dùng SQLite làm nguồn lựa chọn lâu dài và Codex làm nguồn khả năng model. Giữ UI trong composer cùng các bộ chọn hiện có. Giới hạn thay đổi xác nhận gửi tin ở đường Codex sử dụng tính năng. Xem [nghiên cứu](research.md), [mô hình dữ liệu](data-model.md) và [hợp đồng](contracts/codex-reasoning.md) để triển khai các trạng thái và xử lý lỗi.
