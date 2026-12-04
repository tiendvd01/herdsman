# Implementation Plan — Tương thích runtime và trải nghiệm agent

## Summary

Giữ tương thích với runtime v1 đang chạy. Xác thực dữ liệu tại ranh giới, giữ kiểu kết quả tool, bổ sung chẩn đoán theo phiên, xử lý usage không khả dụng và xác minh capability trên SDK đã khóa.

## Technical Context

Node sidecar, Unix socket, Rust/Tauri và React/TypeScript. Kiểm thử trên macOS. Giữ đường ghi và phát lại đã kiểm chứng ở RT-01 đến RT-07. Không thêm dependency phát hành.

## Constitution Check

- I–II. Runtime vẫn sống độc lập. Kiểm tra reconnect và đọc lại lịch sử v1, gồm lỗi dữ liệu ở ranh giới và sự kiện mới.
- III. Giữ nguyên luồng duyệt quyền. Đọc kết quả và xuất chẩn đoán chỉ qua phiên hợp lệ.
- IV. Giới hạn dữ liệu inline và tải theo yêu cầu bằng điều khiển dùng primitive chung, nhãn tiếng Anh và token theme hiện có.
- V–VI. Tận dụng SDK và tab phiên hiện tại. Các capability chỉ xuất hiện trong provider và ngữ cảnh đã hỗ trợ.
- VII. Giao thức, trình xem và log không thêm prompt, tool call hay nội dung gửi vào ngữ cảnh engine. Đối chiếu số lượt gọi, token đầu vào và token đầu ra với cùng kịch bản để phân biệt chi phí sản phẩm với phần smoke test.

## Project Structure

- RT-08 dùng socket sidecar, Rust bridge, bộ lọc sự kiện TypeScript và bộ mẫu chung.
- RT-09 dùng script đóng gói, workflow phát hành, suite sidecar và AccountUsage hiện có.
- RT-10 dùng producer, lịch sử, store và ToolCard. Đọc nội dung lớn theo phiên qua Tauri.
- RT-11 dùng mã lỗi ổn định trong nhật ký chẩn đoán cùng phiên và thao tác xuất chủ động.
- RT-12 dùng luồng fork, discovery và câu hỏi hiện có, dựa vào kết quả kiểm tra SDK.

Bàn giao theo từng nhóm độc lập. Chạy contract, unit, build và smoke chung sau khi tích hợp.
