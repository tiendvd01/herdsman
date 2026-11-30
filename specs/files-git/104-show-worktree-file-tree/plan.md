# Implementation Plan — Hiển thị cây file của worktree

**Branch** `master` | **Date** 2026-11-30 | **Spec** [spec.md](spec.md)

## Summary

Dùng worktree của workspace đang chọn làm gốc của Files. Giữ ngữ cảnh của file trong tab từ lúc mở đến khi lưu.

## Technical Context

React, TypeScript, TanStack Query, Zustand, Tauri và Rust. Dùng danh sách workspace hiện có và bộ đọc/ghi file dùng chung. Không đổi dữ liệu lưu trữ hoặc thêm dependency. Xác minh bằng Vitest, Rust và bài kiểm tra desktop trong quickstart.

## Constitution Check

- I, II, III và V — Nằm trong luồng Files hiện tại. Không đổi tiến trình, hội thoại, quyền agent hoặc giao thức engine.
- IV — Dùng lại cây ảo hóa, phân tách dữ liệu theo worktree và dùng trạng thái tải/lỗi hiện có. Giữ token giao diện sáng/tối cho mục đang chọn và lỗi, với chữ và biểu tượng đi kèm màu. Kiểm tra bằng quickstart.
- VI — Workspace quyết định checkout, project là ngữ cảnh mặc định. Không thêm tầng tổ chức.

Thiết kế qua các cổng kiểm tra. Không có độ phức tạp cần ngoại lệ.

## Project Structure

- `src/components/panels/RightPanel.tsx` và `src/components/files/FileTree.tsx` chọn ngữ cảnh và tải cây.
- `src/stores/useFileStore.ts` và `src/components/files/FileEditor.tsx` giữ ngữ cảnh file.
- `src/lib/api.ts`, `src/lib/devMock.ts` và `src-tauri/src/commands/files.rs` truyền và xác thực phạm vi.
- `tests/unit/fileTreeSearch.test.tsx` kiểm tra chuyển checkout, tìm và lưu.

## Design Artifacts

[Research](research.md) · [Data model](data-model.md) · [Files contract](contracts/files.md) · [Quickstart](quickstart.md)
