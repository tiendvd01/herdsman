# Tích hợp hàng chờ với Claude và Codex

## Điểm tích hợp trong Herdsman

- [Composer](../../../src/components/composer/Composer.tsx) đã hiện gợi ý về hàng chờ và đổi nút chính thành Stop khi agent đang chạy. Cần có hành động xác nhận tin chờ mà người dùng tìm thấy ngay trong lúc Stop vẫn khả dụng.
- [Sidecar](../../../sidecar/src/index.mjs) nhận prompt, lưu ảnh và phát sự kiện hội thoại. Hai adapter đã có cơ chế tiếp nhận đầu vào riêng. Đặt quyền quyết định tin nào được chuyển tiếp ở sidecar theo session, lưu trạng thái trước khi xác nhận và dùng luồng sự kiện hiện có để đồng bộ giao diện khi kết nối lại.
- Dùng lại xử lý gửi prompt, lưu ảnh và trạng thái tiếp nhận. Chỉ ghi tin vào lịch sử gửi khi có căn cứ chuyển giao tương ứng. Giữ ID ổn định qua việc thử lại yêu cầu đưa vào hàng, và khôi phục tin ở trạng thái chưa rõ bằng cách đối chiếu lịch sử trước khi cho phép gửi lại. Đưa mức suy luận theo tin vào thời điểm chuyển giao, đặc biệt với Claude vì hiện tại mức suy luận được áp dụng trước khi gọi hàm gửi.

## Claude Agent SDK

[Adapter Claude](../../../sidecar/src/engines/claude.mjs) đã dùng `query({ prompt: input })` với `InputQueue` và xử lý sự kiện `result`. Streaming input hỗ trợ nhiều tin và ảnh trong cùng session. Anthropic ghi rõ các tin đẩy trong lúc Claude đang trả lời có thể được xử lý trong cùng một phản hồi. [Streaming input](https://code.claude.com/docs/en/agent-sdk/streaming-vs-single-mode)

Giữ tin chờ ở sidecar. Khi nhận kết quả thành công của lượt người dùng tương ứng, chuyển đúng một tin qua `InputQueue`. Đối chiếu `uuid` và `user_message_uuids` nếu phiên bản cài đặt cung cấp các trường này, đồng thời kiểm tra nguồn của kết quả để hoạt động nền và lần thử lại model ban đầu không làm hàng chờ chạy sớm. Khi Stop, đánh dấu tạm dừng trước khi gọi `Query.interrupt()`. Kiểm tra các tín hiệu này bằng smoke test trên phiên bản SDK của repo. [TypeScript reference](https://code.claude.com/docs/en/agent-sdk/typescript)

## Codex SDK và App Server

Codex TypeScript SDK hỗ trợ gọi tuần tự `thread.run()` hoặc `thread.runStreamed()` trên cùng thread. Với hàm streaming, cần theo dõi kết quả của lượt trước khi bắt đầu lượt kế tiếp. [Codex SDK TypeScript README](https://github.com/openai/codex/blob/main/sdk/typescript/README.md)

[Adapter Codex](../../../sidecar/src/engines/codex.mjs) hiện dùng App Server và đã có chuỗi promise để tuần tự hóa xử lý prompt. Giữ App Server theo kiến trúc hiện tại để dùng lại cơ chế duyệt quyền, khôi phục thread và streaming. Hàng chờ của sidecar giữ các tin còn có thể hủy và chuyển từng tin qua `turn/start` trên cùng thread. Kiểm tra ID lượt và trạng thái trong `turn/completed` trước khi tiếp tục. `turn/steer` có mục đích bổ sung đầu vào cho chính lượt đang chạy. [Codex App Server](https://learn.chatgpt.com/docs/app-server#steer-an-active-turn)

## Kiểm chứng ở bước lập kế hoạch

- Kiểm tra cạnh tranh giữa Stop, hủy tin và sự kiện kết thúc lượt, kể cả khi agent đang chờ quyền.
- Kiểm tra khôi phục khi app thoát và khi sidecar dừng giữa lúc chuyển giao. Xác định tín hiệu dùng để phân biệt tin đã được agent tiếp nhận với tin chưa rõ kết quả.
- Chạy các kịch bản với ảnh, mức suy luận và lỗi khởi động lượt trên cả hai engine. Đối chiếu đường gửi ngoài composer với hàng chờ để tránh chạy hai lượt cùng lúc.
