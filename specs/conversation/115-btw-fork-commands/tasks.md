# Tasks — /btw và /fork

## Setup

- [X] T001 Ghim SDK và cập nhật lockfile ở sidecar/package.json và pnpm-lock.yaml.

## Foundation

- [X] T002 Định tuyến lệnh theo engine trong src/components/composer/Composer.tsx và src/lib/api.ts.

## US1 — Side question

- [X] T003 [US1] Tích hợp yêu cầu native vào sidecar/src/engines/claude.mjs, sidecar/src/index.mjs và src-tauri/src/commands/sessions.rs.
- [X] T004 [US1] Hiển thị kết quả tạm thời và lỗi theo phiên trong src/components/composer/Composer.tsx.

## US2 — Fork

- [X] T005 [US2] Chặn phiên bận và sao chép transcript qua sidecar/src/index.mjs.
- [X] T006 [US2] Lưu phiên fork có lịch sử và thiết lập nguồn trong src-tauri/src/commands/history.rs.
- [X] T007 [US2] Mở phiên fork trong src/components/composer/Composer.tsx.

## Validation

- [X] T008 Kiểm tra SDK smoke, hợp đồng sidecar, lưu phiên và composer trong sidecar/test, src-tauri/src và tests/unit.

T001 mở khóa adapter. T002 mở khóa cả hai luồng. US1 và US2 có thể kiểm thử độc lập sau khi tích hợp từng luồng. T008 kiểm tra hồi quy sau khi cả hai chạy.

## Kết quả kiểm tra

- Build frontend thành công. Hai bộ test composer đạt 28/28.
- Sidecar đạt 79/79 và smoke test với Claude thật xác nhận câu hỏi phụ tách khỏi hội thoại và phiên fork có transcript riêng.
- Rust đạt 91 test, 4 test có sẵn được đánh dấu ignore. Test mới xác nhận phiên fork còn sau khi mở lại database và lỗi nhập transcript không để lại phiên dở.
- Bộ frontend đầy đủ đạt 417/422. Bốn lỗi nhãn Reasoning và assertion UsageIndicators tái hiện trên HEAD gốc. Lỗi spacing đến từ hai lớp `pt-[2px]` trong thay đổi WorkspaceView đã có trước công việc này.
- Chưa đo tiêu chí sử dụng lần đầu với năm người dùng và chưa nghiệm thu đóng cửa sổ Tauri giữa thao tác fork bằng tay.
