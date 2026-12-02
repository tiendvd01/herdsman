# Quickstart

1. Từ gốc repo chạy `pnpm install`, `pnpm test`, `pnpm build` và `node scripts/gen-theme-css.mjs --check`.
2. Chạy `pnpm tauri dev`. Trong Settings, kiểm tra preview của từng theme tích hợp. Chọn hai palette, thử Light, Dark và System, rồi đổi giao diện hệ điều hành khi đang ở System.
3. Mở sidebar, hội thoại có biểu đồ, biểu mẫu, menu và hộp thoại. Kiểm tra màu ở cả hai độ sáng, tiêu điểm khi Tab, mục đang chọn và chỉ báo lỗi ở thang xám.
4. Thử với thiết lập và tệp theme từ bản trước. Khởi động lại sau khi chọn và xác nhận palette được lưu. Với đường dẫn dữ liệu thử nghiệm, di chuyển tệp theme đã chọn ra khỏi thư mục theme rồi mở lại để kiểm tra fallback.

## Kết quả xác minh

- Build và kiểm tra CSS sinh tự động đều đạt.
- Vitest đạt 392/393. `questionCard.test.tsx` lỗi ở truy vấn radio `Small One file`. Cùng lỗi xuất hiện khi chạy riêng test trên bản gốc `HEAD`.
- Chrome headless xác nhận khi đổi sáng/tối, các biến sidebar và biểu đồ cùng đổi giá trị, nền của phần tử dùng `bg-popover` đổi màu và `rounded-xl` là 14 px.
- Các bước kiểm tra thủ công trong ứng dụng Tauri, gồm xem preview từng palette, duyệt ở thang xám và khởi động lại với tệp theme từ bản trước, vẫn còn để xác minh.
