# Implementation Plan: Tin nhắn gần nhất ở đầu hội thoại

**Branch** `master` | **Date** 2026-11-29 | **Spec** [spec.md](spec.md)

## Summary

Thêm nút xem trước tin người dùng gần nhất ở đầu khung hội thoại dùng chung cho Codex và Claude. Dùng vị trí hàng trong danh sách ảo để xác định tin đã cuộn qua mép trên và điều hướng về tin gốc.

## Technical Context

- **Language and stack** — TypeScript 5.8, React 18, Zustand, TanStack Virtual, Tailwind và nút dùng chung.
- **Storage** — Đọc dữ liệu hội thoại hiện có. Vị trí hiển thị được tính từ viewport.
- **Testing** — Vitest, kiểm tra kiểu TypeScript và thử cuộn trong trình duyệt ở hai theme.
- **Target** — Herdsman desktop. Một khung hội thoại dùng chung cho hai engine.
- **Performance** — Giữ danh sách ảo cho hội thoại trên 5.000 tin. Chọn tin gần nhất khi mảng hội thoại đổi và tra vị trí từ danh sách ảo khi cuộn.

## Constitution Check

- **I** — Trạng thái xem trước thuộc giao diện. Đóng app để agent tiếp tục chạy và lần mở sau dựng lại trạng thái từ hội thoại và viewport.
- **II** — Hội thoại được đọc qua cache hiện tại, giữ nguyên event log và transcript.
- **III** — Nút chỉ điều hướng vùng đọc. Tương tác quyền, interrupt và trạng thái agent dùng luồng hiện có.
- **IV** — Giữ danh sách ảo và đường render stream hiện có. Xem trước bằng văn bản, render chi tiết trong hàng gốc.
- **V** — Dùng kiểu tin nhắn chung giữa hai engine.
- **VI** — Điều hướng trong phiên đang mở, dùng store và dependency hiện có.
- **Giao diện** — Nút có nhãn tiếng Anh, biểu tượng mũi tên, focus ring và token bề mặt/chữ từ theme. Dải xem trước nằm phía trên vùng cuộn để nội dung và điều khiển trong transcript vẫn thao tác được.

Đối chiếu lại sau thiết kế tại [research.md](research.md), [data-model.md](data-model.md) và [hợp đồng giao diện](contracts/sticky-message.md) cho thấy các nguyên tắc đều được đáp ứng.

## Project Structure

- `src/components/conversation/MessageList.tsx` — Chọn tin, điều kiện hiển thị, điều hướng và dùng nút chung.
- `tests/unit/stickyLatestMessage.test.tsx` — Kiểm tra hành vi khung chat dùng chung.
- Thư mục feature chứa đặc tả, nghiên cứu, mô hình, hợp đồng giao diện, hướng dẫn chạy và danh sách tác vụ.

## Complexity Tracking

Một luồng hiển thị trong component hiện có, sử dụng bộ đo vị trí và scroll của danh sách ảo.
