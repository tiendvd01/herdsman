# Research

| Quyết định | Lý do | Phương án đã cân nhắc |
| --- | --- | --- |
| Dùng thay đổi ở `b0626b2` làm phạm vi rollback | Commit chỉ ra chính xác CLI, dữ liệu, Keychain, nhãn terminal và worktree đã tách. Reverse patch khớp workspace hiện tại và giữ thay đổi sau commit. | Đưa repository về commit cũ sẽ cuốn theo các thay đổi độc lập. |
| Dùng hồ sơ Herdsman hiện có làm mặc định | Bản cài đặt đã dùng đúng tên app, database, Keychain và nhãn hc trước khi tách. | Gộp hai hồ sơ có thể xung đột project, session, credential và tiến trình. |
| Khôi phục tìm worktree theo Git | Checkout đã đăng ký được khám phá qua project như trước. | Chuyển đường dẫn hoặc đổi tên branch cũ sẽ can thiệp vào công việc của người dùng. |
| Kiểm tra đổi lần chạy trên cùng dữ liệu thử | Đường chạy tuần tự xác nhận luồng trước khi tách mà không sửa dữ liệu thật. | Một bài kiểm tra dùng trực tiếp hồ sơ người dùng sẽ có tác động tới công việc đang chạy. |
