# Research — Tóm tắt hoạt động agent

## Thành phần giao diện

- **Decision** — Áp dụng bố cục shadcn Chain of Thought bằng `Trace`, các dòng Trace và `Badge` hiện có. Dùng disclosure điều khiển được ở cấp nhóm theo mẫu `details`/`summary` trong `Reasoning.tsx`. Tái sử dụng phần trình bày chi tiết của ToolCard và Reasoning.
- **Rationale** — Mẫu Base UI dùng một dòng tóm tắt, các bước có trạng thái và nhãn tên miền. Repo đã có các primitive phục vụ bố cục này và theme Herdsman. Nhóm cần giữ lựa chọn của người dùng khi nội dung bị tháo bởi virtualizer.
- **Alternatives considered** — Cài cả registry Base UI sẽ đưa vào một bộ primitive chồng lên Trace hiện tại. Cài AI SDK sẽ thêm tầng chuyển đổi qua kiểu dữ liệu thứ hai. [Mẫu Chain of Thought](https://ui.shadcn.com/docs/ai-elements/base/chain-of-thought)

## Dữ liệu và thứ tự

- **Decision** — Chiếu danh sách hàng giao diện từ `Item` của store. Tách ở user message, lời nhắn assistant, thông báo, kết thúc lượt và dấu mốc permission replay. Tách riêng block suy luận đã được hiển thị khỏi block văn bản trong assistant item hỗn hợp theo thứ tự block.
- **Rationale** — Store đã hợp nhất kết quả và delta theo ID; `Item.key` có thể làm khóa ổn định. `permission_request` được xử lý theo thứ tự sự kiện nhưng `pending` chỉ giữ yêu cầu hiện tại. Tạo dấu mốc UI theo thứ tự replay tại `permission_request` (bao gồm câu hỏi) để yêu cầu đã xử lý vẫn là ranh giới của nhóm. Thẻ thao tác tiếp tục ở vị trí hiện tại trong SessionView.
- **Alternatives considered** — Suy ranh giới từ `pending` sẽ làm hai nhóm nhập lại sau khi xử lý yêu cầu. Nhóm toàn bộ lượt sẽ di chuyển bước qua lời nhắn xen giữa.

## Trạng thái và chi tiết

- **Decision** — Chuẩn hoá nhãn từ dữ liệu công cụ, shell, activity status và kết quả hiện có. Giữ cờ complete của activity_text trong phép chiếu frontend và dùng kết thúc lượt để xử lý bước thiếu kết quả. Dùng tín hiệu stream có văn bản để đóng nhóm mặc định trước khi assistant item hoàn chỉnh xuất hiện. Dùng liên kết HTTP(S) được cung cấp cho bước tìm kiếm và nhãn hostname.
- **Rationale** — `ToolCard.tsx` đã xử lý lệnh đầy đủ, file, diff và đầu ra trực tiếp hoặc lưu trữ. `codex-activity.mjs` truyền cả truy vấn và action khi có. Chỉ dữ liệu được xác định là nguồn tìm kiếm mới tạo badge.
- **Alternatives considered** — Quét URL từ tất cả tool output có thể nhầm URL minh hoạ với kết quả tìm kiếm. Suy thành công từ việc lượt đã kết thúc có thể báo sai trạng thái từng bước.

## Hiệu năng và vòng đời

- **Decision** — Duy trì virtualizer, khoá theo item hoặc bước đầu nhóm, theo dõi kích thước hàng và giữ trạng thái mở ở cấp MessageList theo khóa ổn định. Duy trì subscription cục bộ cho delta. Tính lại bố cục nhóm khi thứ tự hoặc loại hàng thay đổi.
- **Rationale** — `MessageList` đang dựa trên index cho cả virtualizer và nút nhảy đến tin nhắn. Cùng một phép chiếu hàng phải phục vụ cả hai để giữ đúng đích. State ở cấp danh sách sống qua việc hàng rời viewport và tự hết khi đổi phiên.
- **Alternatives considered** — Giữ chi tiết của mọi nhóm luôn mount sẽ tăng chi phí transcript dài. Đặt state trong từng hàng làm mất lựa chọn khi cuộn.
