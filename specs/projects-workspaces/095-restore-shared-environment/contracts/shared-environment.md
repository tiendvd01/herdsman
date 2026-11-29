# Shared Environment Contract

| Điểm vào | Danh tính | Nơi lưu mặc định | Kho MCP | Nhãn terminal |
| --- | --- | --- | --- | --- |
| `pnpm tauri dev` | `app.herdsman` | Thư mục dữ liệu của `app.herdsman` | `app.herdsman.mcp` | `herdsman.app=1` |
| Bản cài đặt | `app.herdsman` | Thư mục dữ liệu của `app.herdsman` | `app.herdsman.mcp` | `herdsman.app=1` |

- Cả hai điểm vào dùng `HERDSMAN_DATA_DIR` nếu được cấp khi chạy.
- `app_info` cung cấp dữ liệu kết nối và đường dẫn, bỏ trường môi trường. Tên cửa sổ và tiêu đề thông báo dùng cách trình bày Herdsman chung.
- Tác vụ CodeGraph dùng cùng nhãn tác vụ. Worktree dùng quy tắc tên branch `herdsman/` và thư mục lân cận repo, với thư mục worktree trong dữ liệu app làm dự phòng.
- Session đã tồn tại dùng lại socket, nhật ký và giao thức đang có.
