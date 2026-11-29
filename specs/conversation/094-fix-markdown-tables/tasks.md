# Tasks: Hiển thị bảng Markdown dễ đọc trong hội thoại

## Format

Mỗi mục có mã tuần tự, nhãn user story khi áp dụng và đường dẫn tương đối từ gốc repo.

## Phase 1 — Setup

- [X] T001 Xác nhận checklist đặc tả tại `specs/conversation/094-fix-markdown-tables/checklists/requirements.md`.

## Phase 2 — Foundational

- [X] T002 Kiểm tra các nơi dùng bảng từ `src/components/conversation/Markdown.tsx` và vùng cuộn có sẵn trong `src/styles/globals.css`.

## Phase 3 — User Story 1 (P1)

- [X] T003 [US1] Khôi phục quy tắc ngắt từ tự nhiên cho bảng trong `src/styles/globals.css` và đo bố cục bảng mẫu ở khung rộng.

## Phase 4 — User Story 2 (P2)

- [X] T004 [US2] Kiểm tra vùng cuộn trong `src/styles/globals.css` khi khung hẹp, cuộn đến ô cuối và mở rộng để bảng vừa lại.

## Phase 5 — Validation

- [X] T005 Chạy các kiểm tra frontend và ghi kết quả vào `specs/conversation/094-fix-markdown-tables/quickstart.md`.

## Dependencies & Execution Order

T001 → T002 → T003 → T004 → T005. Sau thay đổi CSS, có thể chạy kiểm tra trình duyệt, Vitest và TypeScript song song vì chúng đọc cùng phiên bản mã nguồn.

## Implementation Strategy

MVP là US1 với bảng mẫu hai cột. US2 kiểm tra bản sửa trong khung hẹp bằng bảng mẫu và bảng bốn cột có chuỗi dài.
