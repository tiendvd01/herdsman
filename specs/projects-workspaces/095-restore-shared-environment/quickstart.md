# Quickstart

## Kiểm thử tự động

```sh
pnpm test
pnpm build
pnpm --dir sidecar test
cargo test --manifest-path src-tauri/Cargo.toml
pnpm tauri dev --help
```

Cài hc và Node trước khi chạy bài kiểm thử tích hợp. Kiểm tra luồng nối lại phiên chờ duyệt, terminal và khám phá worktree theo [đặc tả](spec.md).

## Kết quả ngày 2026-11-28

- Frontend 365 test, sidecar 44 test và Rust 76 test đạt. Cargo bỏ qua 4 test được đánh dấu `#[ignore]` theo mặc định.
- `pnpm build` và `pnpm tauri dev --help` chạy thành công.
- Bản dev và bản macOS `.app` từ `pnpm tauri build --debug --bundles app` cùng mở một kho tạm qua `HERDSMAN_DATA_DIR`. Bản đóng gói đọc project có sẵn và tìm lại worktree từ đường dẫn dev cũ. Tệp đánh dấu của kho dev cũ giữ nguyên.
- Kiểm tra desktop dùng hồ sơ tạm. Thông tin xác thực thật trong Keychain cần được kiểm tra riêng khi xác nhận thủ công.

## Kiểm tra hai cách mở trên macOS

1. Mở bản cài đặt được dựng từ cùng phiên bản mã nguồn. Trên tài khoản thử, tạo project, workspace, lịch sử phiên, một cài đặt riêng và MCP với thông tin xác thực thử.
2. Mở terminal workspace và terminal nổi. Trong project Git, tạo worktree và chạy lập chỉ mục CodeGraph. Dùng một phiên đang chờ người dùng duyệt để kiểm tra nối lại.
3. Đóng app và mở `pnpm tauri dev`. Kiểm tra dữ liệu, thông tin xác thực MCP, terminal đang chạy, worktree, trạng thái lập chỉ mục và yêu cầu duyệt. Kiểm tra thông báo hoàn thành và tên cửa sổ.
4. Đóng bản dev rồi mở bản cài đặt để kiểm tra chiều còn lại. Lặp lại với cùng một giá trị `HERDSMAN_DATA_DIR` khi muốn kiểm tra thư mục tùy chỉnh.
5. Nếu tài khoản từng chạy bản dev cô lập, ghi nhận tệp mẫu của kho cũ trước và sau khi thử. Đối chiếu với [hợp đồng](contracts/shared-environment.md) và `SC-005`.
