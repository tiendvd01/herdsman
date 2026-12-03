# Implementation Plan: Thay component AI chat bằng shadcn/ui AI Elements

**Branch** · `master` | **Feature** · `107-adopt-ai-elements` | **Date** · 2026-12-02 | **Spec** · [Đặc tả](spec.md)

## Summary

Thay component trên luồng `SessionTabPanel → SessionView` dùng chung cho Claude và Codex. Tích hợp trực tiếp các tổ hợp shadcn/ui AI Elements vào khung chat, từng lượt, ô soạn, hoạt động, hàng chờ và yêu cầu phản hồi. Giữ ghim lời nhắn gần nhất và ô soạn có thể mở rộng, chỉnh chiều cao. Hiển thị hoạt động theo thứ tự với chi tiết hoàn tất thu gọn, Queue thu gọn được và Questionnaire từng câu.

## Technical Context

- **Language and platform** · TypeScript 5.8, React 18.3, Tauri desktop, macOS ưu tiên.
- **Dependencies** · shadcn/ui Radix hiện có, TanStack Virtual, Zustand và TanStack Query. Chép tổ hợp nguồn AI Elements phù hợp với Radix. Chuyển phần cần thiết của Message Scroller và Questionnaire sang React 18 theo [nghiên cứu](research.md).
- **Storage and integration** · Dùng dữ liệu phiên, lịch sử, sự kiện và lệnh Tauri hiện tại. Trạng thái mở/đóng Queue và vị trí câu hỏi thuộc view.
- **Validation** · Vitest, React Testing Library, typecheck, build và kiểm tra desktop với cả hai engine.
- **Performance** · Giữ danh sách ảo cho trên 5.000 tin, giới hạn cập nhật stream vào nội dung đang chạy và đo SC-003 theo quickstart.

## Constitution Check

| Gate | Quyết định sau thiết kế |
| --- | --- |
| Agent độc lập, lịch sử tương thích | Giữ runtime và cơ chế replay. Kiểm tra đóng/mở lại khi đang chạy và khi bị chặn, gồm phiên trước bản cập nhật. |
| Kiểm soát của developer | Giữ quyết định cấp quyền qua đường xử lý hiện tại, lệnh đầy đủ và diff trước khi duyệt. Gửi câu trả lời theo đúng request, che trường bí mật và giữ Stop/Log hiện có. |
| Hiển thị và hiệu năng | Giữ renderer Markdown an toàn, lazy render sơ đồ/biểu đồ và virtualizer. Một vùng cuộn sở hữu anchor và điều hướng cuối trang. |
| Tương thích engine và tổ chức | Dùng sự kiện chuẩn hóa và state hiện có. Giữ Project → Workspace → Session. |
| Theme và truy cập | Dùng token theo vai trò, ưu tiên hành động gửi hoặc xác nhận, thể hiện lựa chọn và trạng thái chờ/lỗi bằng nhãn hoặc biểu tượng. Kiểm tra tương phản, focus, cả hai theme và thang xám. |
| Tiết kiệm token | So sánh gửi một prompt kèm ảnh, gửi tin từ hàng chờ và trả lời bộ câu hỏi hoặc yêu cầu quyền. Nguồn token gồm prompt, ảnh, ngữ cảnh, kết quả tool và nội dung trả lời. Mức tăng dự kiến là 0 token đầu vào và 0 token đầu ra do thay đổi giao diện. Payload và số lần gửi giữ tương đương cho cùng quyết định, chuyển câu chỉ cập nhật view. Kiểm tra payload và số lần gọi trong test. |

## Project Structure

| Điểm tích hợp | Component thay thế và hành vi |
| --- | --- |
| `src/components/conversation/SessionView.tsx`, `MessageList.tsx` | Chat, Message Scroller và Message. Gắn virtualizer vào viewport của scroller. Giữ nhận diện tin gần nhất từ dữ liệu, nhảy tới index tin gốc và nút quay lại cuối. Giữ renderer nội dung giàu thông tin trong Message. |
| `src/components/conversation/ToolCard.tsx` và phần hoạt động trong MessageList | Tool và Reasoning dựa trên Trace. Dùng thứ tự hiện có của sự kiện, giữ chi tiết dùng chung và dữ liệu thiếu, thu gọn khi mục hoàn tất và cho phép mở lại. |
| `src/components/composer/Composer.tsx`, `ModelSwitcher.tsx`, `ReasoningSwitcher.tsx` | Prompt Input, Attachment và Model Selector. Gắn các thao tác hiện có vào form và footer, giữ cơ chế resize và focus. |
| Danh sách tin chờ trong khung phiên | Queue dùng thứ tự từ phiên, thu gọn bằng nút có trạng thái truy cập, giữ số tin và trạng thái tạm dừng ở tiêu đề. |
| `src/components/permission/PermissionCard.tsx`, `QuestionCard.tsx` | Confirmation và Questionnaire. Dùng nội dung và callback của phiên. Questionnaire lưu nháp theo câu và request, hiển thị một câu và xác nhận cả bộ. |
| `src/components/ui/`, `tests/unit/` | Tái dùng primitive chung. Đặt tổ hợp dành riêng cho chat cạnh các điểm tích hợp. Mở rộng test hiện có hoặc thêm trường hợp cụ thể chưa được bao phủ. |

### Trình tự

1. Tích hợp Chat và Message Scroller cùng virtualizer, rồi chuyển Message và các renderer con.
2. Chuyển Tool, Reasoning, Prompt Input, Model Selector và Queue qua các entry point đang chạy.
3. Chuyển Confirmation và Questionnaire, kiểm tra đúng request qua đổi phiên, lỗi gửi và reconnect.
4. Soát đường render của cả hai engine, gỡ phần giao diện bị thay thế đã hết caller và chạy [quickstart](quickstart.md).

### Tài liệu

[Research](research.md) · [Data model](data-model.md) · [UI contract](contracts/chat-ui.md) · [Quickstart](quickstart.md)

## Complexity Tracking

Port cục bộ phần primitive cần thiết cho Message Scroller và Questionnaire để dùng được với React 18. Giới hạn phần port trong chat, ghi nguồn và giữ giấy phép upstream khi sao chép. Reuse virtualizer, dữ liệu phiên và form state hiện có để tránh thêm store hoặc dependency phạm vi toàn app.
