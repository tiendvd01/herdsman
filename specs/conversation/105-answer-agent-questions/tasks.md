# Tasks: Trả lời câu hỏi của agent

## Form chung

- [ ] T001 [US1] Thêm form chọn và nhập đáp án trong `src/components/permission/QuestionCard.tsx` và kết nối qua `src/lib/api.ts`.
- [ ] T002 [US1] Tích hợp AskUserQuestion trong `sidecar/src/engines/claude.mjs`.

## Codex

- [ ] T003 [US2] Tích hợp requestUserInput và hủy yêu cầu trong `sidecar/src/engines/codex.mjs`.

## Kiểm thử

- [ ] T004 [US1] Kiểm thử form và ánh xạ Claude trong `tests/unit/questionCard.test.tsx` và `sidecar/test/claude-model.contract.test.mjs`.
- [ ] T005 [US2] Kiểm thử kết nối lại và gửi Codex trong `sidecar/test/codex.contract.test.mjs`.
