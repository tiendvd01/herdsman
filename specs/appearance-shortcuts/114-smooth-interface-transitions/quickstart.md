# Kiểm tra chuyển động giao diện

1. Chạy `pnpm test` và `pnpm build`.
2. Chạy `pnpm tauri dev`, mở project có nhiều workspace và ít nhất hai session cùng workspace.
3. Mở và đóng sidebar, side panel bằng nút và phím tắt. Đảo lệnh trong khi hiệu ứng đang chạy. Kéo splitter và thu hẹp cửa sổ.
4. Mở/thu navigation rail bằng Tab và Enter, toggle project, đổi tab session, rồi mở Command Palette và gõ ngay. Đóng bằng Escape và kiểm tra focus.
5. Lặp lại ở theme sáng và tối, rồi bật Reduce Motion của macOS và kiểm tra chuyển đổi trực tiếp.
6. Dùng bản ghi màn hình để đo thời gian phản hồi và hoàn tất theo SC-001.
