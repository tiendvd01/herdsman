# Data Model

- Side question thuộc đúng một phiên, gồm câu hỏi khác rỗng và trạng thái pending, answer hoặc error. Composer giữ nội dung tạm thời.
- Fork tham chiếu phiên nguồn khi tạo. Phiên mới có ID Herdsman và ID Claude riêng, cùng workspace, kế thừa model và chế độ quyền. Chỉ công bố sau khi transcript đã được nhập.
