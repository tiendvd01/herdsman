# Files Contract

Files hiển thị checkout của workspace đang chọn. Khi chỉ chọn project hoặc chọn workspace dùng chung thư mục project, gốc là thư mục project. Chuyển checkout khởi tạo cây và tìm kiếm trong ngữ cảnh mới.

Các lệnh liệt kê, tìm, đọc, lưu, trạng thái Git và tải Markdown nhận thêm `workspaceId` tùy chọn. Khi có ID, backend kiểm tra workspace thuộc project và dùng thư mục worktree. Đường dẫn tương đối vẫn được giới hạn trong thư mục đó. Tìm và mở theo đường dẫn tuyệt đối dùng luồng hiện có.
