# Implementation Plan: Tinh chỉnh thông báo PR

**Branch** — `master`  
**Date** — 2026-11-29  
**Spec** — [spec.md](spec.md)

## Summary

Dùng luồng mở chi tiết hiện có cho mọi điểm mở thông báo. Chuyển màu phân loại sang khung hàng và dùng biểu tượng kèm tên loại cho trình đọc màn hình.

## Technical Context

- **Nền tảng** — Herdsman desktop trên macOS, React và TypeScript trong Tauri. Dùng TanStack Query và các thành phần giao diện hiện có.
- **Phạm vi** — Danh sách thông báo dùng chung giữa `Overview` và `Notifications`, cùng kiểm thử điều hướng đến chi tiết.
- **Dữ liệu** — Dùng snapshot thông báo, phân loại theo sự kiện và lệnh Tauri hiện có. Không cần migration hay API mới.
- **Hiệu năng** — Mở màn chi tiết ngay sau thao tác chọn đích và dùng trạng thái tải hiện có. Phân loại màu từ dữ liệu hàng đang hiển thị.
- **Kiểm thử** — Vitest, React Testing Library, TypeScript và kiểm tra trực quan trên desktop.

## Constitution Check

Đạt trước nghiên cứu và sau thiết kế.

1. Vòng đời agent độc lập với giao diện thông báo PR.
2. Dữ liệu hội thoại và giao thức lưu trữ nằm ngoài phạm vi.
3. Quyền thực thi agent nằm ngoài phạm vi. Hành động mở trình duyệt vẫn do người dùng chọn.
4. Dùng dữ liệu đã có để phối màu. Giữ trạng thái tải và lỗi của màn chi tiết.
5. Adapter, engine và giao thức Herdr nằm ngoài phạm vi.
6. Giữ cách chọn project hiện tại. Thiết kế dùng thành phần, bộ phân loại và token có sẵn.

Màu theo vai trò nhấn loại sự kiện trên toàn khung. Dấu chưa đọc và trạng thái focus có chỉ báo riêng. Kiểm tra tương phản, hover và focus trong theme sáng/tối, cùng khả năng nhận diện qua biểu tượng ở thang xám. Nhãn giao diện dùng tiếng Anh.

## Project Structure

### Documentation (this feature)

- [Nghiên cứu](research.md)
- [Mô hình dữ liệu](data-model.md)
- [Hợp đồng giao diện](contracts/pr-notifications.md)
- [Hướng dẫn xác minh](quickstart.md)

### Source Code (repository root)

- `src/components/layout/PullRequests.tsx` — Hàng thông báo dùng chung, bộ phân loại, chọn project và điều hướng.
- `src/components/layout/PullRequestDetails.tsx` — Màn chi tiết, điểm mở GitHub được dùng khi kiểm thử.
- `tests/unit/pullRequests.test.tsx` — Điều hướng, project đích, loại thông báo, toast và trạng thái đọc.

**Structure Decision** — Giữ thay đổi tại hàng dùng chung. Mở rộng kiểm thử hiện có để xác nhận hàng của cả hai tab gọi luồng chi tiết, lệnh mở GitHub chỉ được gọi từ màn chi tiết và cách bỏ chip vẫn giữ đủ tín hiệu nhận diện.
