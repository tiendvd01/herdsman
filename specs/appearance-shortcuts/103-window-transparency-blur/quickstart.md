# Quickstart

## Kiểm tra giao diện hiện tại

1. Mở Herdsman bằng `pnpm tauri dev` trước một cửa sổ có chữ hoặc họa tiết. Kiểm tra nền đặc khi đổi giữa theme sáng và tối.
2. Mở menu và hộp thoại để kiểm tra nền theo theme. Trong Settings → Appearance, kiểm tra hai thanh trượt đã được gỡ.
3. Khi nâng cấp từ bản có hai thanh trượt, mở lại app và kiểm tra theme đã lưu vẫn được áp dụng.

## Quy trình kiểm tra trước khi gỡ tính năng

> Các bước và kết quả dưới đây ghi lại hành vi của phiên bản cũ.

1. Mở Herdsman bằng `pnpm tauri dev` trên macOS và đặt trước cửa sổ có chữ hoặc họa tiết.
2. Mở Settings → Appearance, chuyển bằng Tab và phím mũi tên đến 30% transparency. So sánh nền ở 0%, 50% và 100% blur.
3. Kiểm tra theme sáng và tối, rồi chuyển sang workspace để xem hiệu ứng còn áp dụng. Đóng hẳn app và mở lại để xác nhận giá trị.
4. Bật Reduce Transparency trong Accessibility. Kiểm tra nền đặc, sau đó tắt và xác nhận hai mức cũ có hiệu lực.

## Verification

- macOS 26.7.1: xác nhận cửa sổ chuyển từ nền đặc sang nền trong suốt; ảnh chụp cùng vùng cửa sổ cho thấy ba mức blur 0%, 50% và 100% ở transparency 40%.
- Vitest: kiểm tra giao diện thanh trượt, lưu và khôi phục dữ liệu, giới hạn đầu vào và phản ứng với yêu cầu Reduce Transparency mô phỏng.
- Cargo: biên dịch phần AppKit và chạy bộ kiểm thử Rust.
