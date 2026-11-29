# Data Model — Tham chiếu tệp và tab Files

- **Tham chiếu tệp** gồm ID phiên, đường dẫn, vị trí dòng/cột tùy chọn và tùy chọn cho phép đích ngoài workspace. Tùy chọn chỉ có hiệu lực với đường dẫn tuyệt đối.
- **Đích đã phân giải** thuộc project của phiên. Đường dẫn tab là đường dẫn tương đối đối với tệp trong workspace dạng project, và đường dẫn tuyệt đối đối với tệp trong worktree hoặc ngoài workspace.
- **Tab Files** được nhận diện bằng project và đường dẫn đã phân giải. Tệp ngoài workspace ở chế độ chỉ đọc. Tab được chọn sau khi đọc thành công, với vị trí dòng/cột nếu có. Lỗi giữ lựa chọn hiện tại.
