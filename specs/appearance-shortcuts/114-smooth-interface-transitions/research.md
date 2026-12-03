# Research

## Kích thước và thao tác nhanh

Dùng Motion để nội suy phần chiều rộng được hiển thị. Chiều rộng khả dụng vẫn lấy từ bố cục hiện có và thay đổi trực tiếp khi kéo. Dùng AnimatePresence để giữ phần hình ảnh đến cuối hiệu ứng và inert để loại vùng đang đóng khỏi tương tác. Layout projection phù hợp với chỉ báo tab vì nó dịch phần trang trí mà không thay đổi nội dung.

Nguồn: [Motion animation](https://motion.dev/docs/react-animation), [layout animation](https://motion.dev/docs/react-layout-animations).

## Giảm chuyển động và Command Palette

Dùng tùy chọn giảm chuyển động để bỏ hiệu ứng kích thước, opacity và chỉ báo. Dùng CSS keyframes với data-state để Radix quản lý hiệu ứng thoát. Force-mount dialog đòi hỏi tự điều phối thêm vòng đời lớp modal.

Nguồn: [Motion reduced motion](https://motion.dev/docs/react-use-reduced-motion), [Radix animation](https://www.radix-ui.com/primitives/docs/guides/animation).
