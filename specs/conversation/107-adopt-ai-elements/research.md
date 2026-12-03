# Research · AI Elements cho Herdsman

## Nguồn component và React 18

- **Decision** · Dùng mã tổ hợp shadcn/ui AI Elements cho Radix và tích hợp tại các điểm render thật. Port cục bộ phần API cần dùng của Message Scroller và Questionnaire cho React 18, giữ cấu trúc và hành vi của các primitive.
- **Rationale** · AI Elements là tổ hợp source. Hai primitive nói trên dùng `@shadcn/react`, có peer React và types từ 19. Herdsman dùng React 18 và Radix. Khi triển khai, đối chiếu mã nguồn Radix tại revision được chọn, giữ giấy phép và test trực tiếp phần API đã port.
- **Alternatives considered** · Nâng React toàn app làm tăng phạm vi kiểm chứng. Ép peer dependency bỏ qua ràng buộc tương thích của upstream. Trang giới thiệu, manifest và tài liệu primitive mô tả các ràng buộc này. [AI Elements](https://ui.shadcn.com/docs/ai-elements), [Manifest](https://raw.githubusercontent.com/shadcn-ui/ui/main/packages/react/package.json), [Message Scroller](https://ui.shadcn.com/docs/components/base/message-scroller#virtualization), [Questionnaire](https://ui.shadcn.com/docs/components/radix/questionnaire).

Nguồn tham chiếu khi triển khai · [shadcn/ui tại c1ead5c](https://github.com/shadcn-ui/ui/tree/c1ead5c92572ce6e95dc7bb3221feaf2b3aa59a7). Các primitive lấy từ registry Radix Nova. Giấy phép kèm theo tại `src/components/ui/SHADCN-LICENSE.md`.

## Scroll và hoạt động

- **Decision** · Dùng viewport của Message Scroller cho TanStack Virtual đang có. Đồng bộ nhảy cuối, nhảy về tin gốc và giữ vị trí đọc qua cùng viewport. Dùng Tool và Reasoning trên Trace, giữ thứ tự hoạt động trong lượt.
- **Rationale** · Tài liệu Message Scroller có cấu hình list ảo. Hội thoại Herdsman đã có đo kích thước theo hàng, render theo row và ghim tin gần nhất.
- **Alternatives considered** · Hai vùng cuộn cạnh tranh anchor và phím điều hướng. Render toàn bộ lịch sử không đáp ứng hiến pháp cho trên 5.000 tin.

## Form và điều khiển phiên

- **Decision** · Dùng Prompt Input và Model Selector với draft, trạng thái tùy chọn và callback hiện tại. Queue hiển thị tin người dùng đang chờ qua cấu trúc danh sách của mẫu. Questionnaire chuyển từng câu ở view và gửi một lần theo hợp đồng đã có.
- **Rationale** · Tách điều hướng câu hỏi và thu gọn danh sách khỏi thao tác gửi. Dữ liệu lời nhắn, quyết định cấp quyền và replay tiếp tục do phiên quản lý.
- **Alternatives considered** · Dùng trực tiếp model dữ liệu ví dụ của AI Elements sẽ đưa ngữ nghĩa todo và chat SDK vào luồng gửi của Herdsman.
