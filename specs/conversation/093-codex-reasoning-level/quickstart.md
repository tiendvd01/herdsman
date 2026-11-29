# Kiểm tra chọn mức suy luận cho Codex

## Chuẩn bị

Từ thư mục gốc của Herdsman, chạy `pnpm install` nếu workspace chưa có dependency. Dùng môi trường dev riêng của dự án và một workspace thử nghiệm. Đăng nhập Codex trong môi trường đó, chọn một model có ít nhất hai mức. Chạy ứng dụng bằng `pnpm tauri dev`.

## Kiểm tra thủ công

1. Tạo phiên Codex và để model ở cấu hình mặc định. Tìm Reasoning Level cạnh bộ chọn model. Mở bằng bàn phím, kiểm tra `Default` và dấu chọn, chọn một mức rồi gửi tin đầu tiên. Thực hiện bài kiểm tra lần đầu với năm người dùng để đo tiêu chí SC-001.
2. Sau khi lượt đầu kết thúc, gửi tin nữa với cùng mức, sau đó chọn `Default` và gửi tiếp. Dùng fixture App Server trong bài kiểm tra contract để xác nhận tham số và hiệu lực của mức, vì nội dung hoặc độ dài phản hồi không chứng minh mức suy luận.
3. Mở hai phiên dùng cùng model, chọn hai mức khác nhau. Đổi tab ba lần, rồi đóng và mở lại app ba lần, gồm một lần khi đang chạy và một lần khi chờ duyệt. Kiểm tra mức từng phiên, cùng lịch sử và trạng thái trước khi đóng. Tạo thêm hội thoại bằng `/clear` và kiểm tra nó bắt đầu ở `Default`.
4. Đổi sang model có hỗ trợ mức đang chọn, rồi sang model không hỗ trợ. Kiểm tra mức được giữ ở lần đầu và chuyển sang `Default` kèm lý do ở lần sau. Dùng fixture có catalog lỗi để kiểm tra Retry, khả năng chọn `Default` và việc giữ lựa chọn khi chỉ lỗi tải.
5. Với fixture từ chối lượt trước khi bắt đầu, gửi bản nháp có ảnh. Kiểm tra thông báo, nội dung và ảnh vẫn trong composer, rồi chọn mức khác và gửi chủ động. Kiểm tra đúng một lượt được chấp nhận và không có lần gửi tự động.
6. Kiểm tra bằng cả theme sáng và tối, ở chiều rộng composer hẹp. Kiểm tra focus, độ tương phản, dấu chọn ở thang xám và các trạng thái đang tải, lỗi, đang chạy. Mở phiên Claude để kiểm tra vùng soạn tin của Claude.

## Kiểm tra tự động

```sh
pnpm typecheck
pnpm test
pnpm --dir sidecar test
cargo test --manifest-path src-tauri/Cargo.toml
```

Các kịch bản và kỳ vọng dữ liệu được ghi trong [hợp đồng](contracts/codex-reasoning.md) và [mô hình dữ liệu](data-model.md).
