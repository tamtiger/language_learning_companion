# Báo đã lưu baseline và bước tiếp theo sau khi lưu lượt đầu

- **ID:** 20261213-165359-baseline-saved-feedback
- **Mode:** lite
- **Status:** completed/finishing
- **Created:** 2026-12-13 16:53:59 +07:00
- **Updated:** 2026-12-13 17:00:43 +07:00

**Verdict:** PASS — all acceptance criteria met or waived

## Summary

| Item | Progress | Details |
| --- | --- | --- |
| Acceptance criteria | 100% | 1/1 met or waived |
| Required checks | 100% | 2/2 passed |

## Goal

Khi học thật, sau khi bấm "Lưu baseline" ở nhiệm vụ viết, app chuyển ngay sang bước "Học có hướng dẫn" mà không báo gì: người học không biết lượt đầu đã được lưu và vì sao màn hình đổi. Thêm một thông báo trạng thái ngắn ở màn học có hướng dẫn ngay sau khi lưu baseline. Không đổi logic lưu hay luồng các chặng.

## Code impact

| File | Status | Changes |
| --- | --- | --- |
| `AGENTS.md` | modified | +2 / -2 |
| `src/features/practice/task/AttemptPhase.tsx` | modified | +2 / -1 |
| `src/features/practice/task/InputPhase.tsx` | modified | +6 / -1 |
| `src/features/practice/task/useTaskState.ts` | modified | +4 / -0 |
| `tests/features/practice/task/baselineSavedNotice.test.tsx` | added | - |

## Acceptance criteria

- [x] `ac-1` (met): Sau khi lưu baseline, màn "Học có hướng dẫn" hiển thị thông báo (role=status) nêu đã lưu lượt đầu và bước tiếp theo; thông báo không hiện khi vào chặng này theo cách khác (mở lại bài đang học dở) và không chứa nội dung câu trả lời.

## Required checks

- [x] `check-suite` (full): Toàn bộ test của dự án phải xanh — pass (2026-12-13 17:00:26 +07:00)
- [x] `chk-baseline` (focused): chk-baseline — pass (2026-12-13 16:58:38 +07:00)

## Evidence

- `chk-baseline` — pass (2026-12-13 16:58:38 +07:00): npx vitest run tests/features/practice/task/baselineSavedNotice.test.tsx — exit 0
- `check-suite` — pass (2026-12-13 17:00:26 +07:00): npm test — exit 0
