# Quickstart

1. Chạy `pnpm exec vitest run tests/unit/fileTreeSearch.test.tsx tests/unit/fileStore.test.ts` và `cargo test --manifest-path src-tauri/Cargo.toml`.
2. Mở ứng dụng bằng `pnpm tauri dev`. Chuẩn bị một project và hai worktree, mỗi checkout có một file riêng và một file trùng đường dẫn nhưng khác nội dung.
3. Trong Files, chuyển qua lại giữa hai worktree 10 lần. Kiểm tra file riêng, thư mục con, kết quả tìm và chỉ báo Git sau mỗi lần. Kiểm tra cả ngữ cảnh chỉ chọn project lẫn workspace dùng chung thư mục project.
4. Mở file trùng đường dẫn từ cả hai cây. Lưu bản A sau khi đã chọn B và kiểm tra chỉ bản A thay đổi.
5. Kiểm tra tree tải và báo lỗi với worktree không truy cập được, rồi chuyển về checkout hợp lệ. Xem mục được chọn và lỗi trong theme sáng và tối, kể cả khi bỏ màu.
