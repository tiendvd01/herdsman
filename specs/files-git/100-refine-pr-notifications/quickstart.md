# Phase 1 Quickstart

## Chuẩn bị

Chạy `pnpm install`. Để kiểm tra desktop, chuẩn bị tài khoản GitHub và project có thông báo PR thuộc đủ bốn loại. Dùng thông báo về PR đã merge và một repository có nhiều project để kiểm tra các nhánh điều hướng.

## Kiểm thử tự động sau triển khai

```bash
pnpm exec vitest run tests/unit/pullRequests.test.tsx
pnpm typecheck
```

Bộ kiểm thử cần bao phủ hai tab, mở chi tiết trước khi mở GitHub, project không rõ đích, PR đã merge, bốn loại màu, nhãn hỗ trợ đọc màn hình và trạng thái đọc độc lập.

## Kiểm tra desktop

Chạy `pnpm tauri dev` và đối chiếu [hợp đồng giao diện](contracts/pr-notifications.md).

1. Trong từng tab, mở thông báo và kiểm tra repository, số PR và việc trình duyệt chỉ mở sau khi chọn `Open on GitHub`. Dùng `Back to list` để quay về tab xuất phát.
2. Mở thông báo cần chọn project. Kiểm tra trạng thái chưa đọc trước khi chọn và chi tiết PR sau khi chọn. Dùng một PR không thể tải chi tiết để kiểm tra trạng thái lỗi và nút quay về.
3. Kiểm tra cả bốn loại ở theme sáng và tối. Khung hàng phải mang màu loại, kể cả khi đổi trạng thái đọc. Kiểm tra tương phản chữ, hover và focus bàn phím.
4. Kiểm tra ở thang xám và dùng VoiceOver. Phân biệt đủ bốn loại qua biểu tượng và xác nhận VoiceOver đọc loại cùng nội dung hàng.
