# Data Model

- Project giữ ID và đường dẫn thư mục project.
- Workspace thuộc một project và có một thư mục làm việc. Worktree là workspace có checkout riêng. Workspace không thuộc project hoặc worktree đã bị gỡ khiến thao tác trả lỗi.
- File tab có project ID, đường dẫn và workspace ID tùy chọn. Workspace ID được cố định khi mở file và nhận diện bản tương đối trong worktree. Tab cũ không có workspace ID giữ định danh hiện tại.
