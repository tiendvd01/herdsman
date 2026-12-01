# Question Contract

`permission_request` với tool `UserQuestion` chứa `input.questions`. Mỗi câu có `id`, `question`, `options` gồm `label` và `description`, và có thể có `multiSelect` và `isSecret`.

Gửi qua `permission_response` với `decision: "allow"` và `updated_input.answers` là map từ ID sang mảng chuỗi. Bỏ qua gửi `decision: "deny"`. Yêu cầu đóng dùng `permission_resolved` như hiện tại.
