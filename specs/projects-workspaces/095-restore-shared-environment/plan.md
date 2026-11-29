# Implementation Plan: Khôi phục luồng dùng chung giữa dev và production

**Branch**: `master` | **Date**: 2026-11-28 | **Spec**: [spec.md](spec.md)

## Summary

Đảo các thay đổi cô lập ở `b0626b2` trên mã hiện tại. Khôi phục CLI Tauri trực tiếp, danh tính và đường dẫn dữ liệu chung, Keychain và nhãn terminal cũ, quy tắc worktree và cách hiển thị Herdsman. Giữ dữ liệu bản dev cô lập tại chỗ.

## Technical Context

**Language/Version**: Rust, TypeScript, Node.js và pnpm theo cấu hình dự án  
**Primary Dependencies**: Tauri, React, herdr-core, Keychain  
**Storage**: SQLite và tệp dữ liệu Herdsman, Keychain cho MCP  
**Testing**: Cargo với luồng agent thật qua hc và engine echo, Vitest, Node.js test, Tauri CLI  
**Target Platform**: macOS  
**Project Type**: Tauri desktop app với sidecar  
**Constraints**: Dùng lại dữ liệu Herdsman sẵn có, giữ quyền người dùng và phạm vi project/workspace, bảo toàn kho dev cũ.  
**Scale/Scope**: Lệnh chạy desktop, đường dẫn khởi động, hiển thị tên app, terminal, hoạt động CodeGraph và worktree.

## Constitution Check

| Nguyên tắc | Kiểm tra |
| --- | --- |
| I. Agent sống độc lập | Agent tiếp tục chạy qua hc. Test khởi động lại kiểm tra phiên còn hoạt động. |
| II. Dữ liệu hội thoại | Dùng lại DB, socket và event log chung. Test kiểm tra seq liên tục khi nối lại. |
| III. Quyền người dùng | Luồng duyệt, quyền theo session và yêu cầu xác nhận thay đổi worktree tiếp tục dùng hành vi của ứng dụng. |
| IV. Hiển thị nhanh, giàu thông tin | Bỏ nhãn môi trường. Trạng thái hc dùng văn bản và màu token hiện có trong cả theme sáng lẫn tối. Bố cục và vùng thông báo trạng thái giữ quy ước hiện tại. |
| V. Tương thích hệ sinh thái | Giữ adapter và giao thức hc/socket. Khôi phục nhãn terminal tương thích với bản trước khi tách. |
| VI. Project → Workspace → Session | Dùng lại quy tắc khám phá và quản lý worktree chung, không thêm cấp tổ chức. |

Thiết kế dùng lại cấu trúc, giao thức và lớp lưu trữ hiện có. Không cần ngoại lệ constitution.

## Project Structure

### Documentation (this feature)

- `spec.md`, `plan.md`, `research.md`, `data-model.md`, `quickstart.md`, `tasks.md`
- `contracts/shared-environment.md` và `checklists/requirements.md`

### Source Code (repository root)

- `package.json`, `scripts/`, `src-tauri/tauri.conf.json` cho lệnh chạy desktop.
- `src-tauri/src/` cho startup, Keychain, terminal, CodeGraph và worktree.
- `src/components/layout/StatusBar.tsx`, `src/lib/` cho hiển thị trạng thái, thông báo và kiểu app info.
- `src-tauri/tests/flow.rs`, test Rust nội tuyến và `tests/unit/` cho kiểm thử hồi quy.

## Complexity Tracking

Không thêm tầng hoặc dependency.
