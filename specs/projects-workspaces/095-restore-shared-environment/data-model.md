# Data Model

- **Kho dùng chung** – một thư mục dữ liệu chứa `herdsman.db`, `sessions/`, `sock/`, theme và thư mục dự phòng cho worktree. Project, workspace và session giữ quan hệ và ID hiện có.
- **MCP credential** – giữ Keychain service và khóa theo ID server hiện có. App tiếp tục lưu tên khóa trong SQLite.
- **Terminal và tác vụ** – terminal dùng nhãn Herdsman hiện có và nhãn project, workspace hoặc session tương ứng. Tác vụ CodeGraph được tìm theo checkout.
- **Worktree** – workspace tham chiếu một checkout. Quy tắc bảo vệ checkout có thay đổi áp dụng cho cả hai cách khởi động.
- **Hồ sơ dev cũ** – giữ nguyên tại vị trí cũ. Không có chuyển đổi DB, credential hay nhãn tiến trình khi khởi động.
