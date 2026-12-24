# Nháp của câu chuyện đã bị xóa, sau khi xóa trống thì hiện lại nội dung đang lưu

- **ID:** 20261224-074607-emptied-orphan-draft-shows-stored-story
- **Mode:** lite
- **Status:** completed/finishing
- **Created:** 2026-12-24 07:46:07 +07:00
- **Updated:** 2026-12-24 07:50:52 +07:00

**Verdict:** PASS — all acceptance criteria met or waived

## Summary

| Item | Progress | Details |
| --- | --- | --- |
| Acceptance criteria | 100% | 1/1 met or waived |
| Required checks | 100% | 3/3 passed |

## Goal

Người học làm theo thông báo thì ô STAR dùng lại được.

## Code impact

| File | Status | Changes |
| --- | --- | --- |
| `src/features/today/StoryBankPanel.tsx` | modified | +3 / -3 |
| `tests/features/today/starCrossTabPanel.test.tsx` | modified | +17 / -0 |

## Acceptance criteria

- [x] `ac-1` (met): Sau khi bị chặn lưu vì câu chuyện đã bị xóa ở tab khác, xóa trống các ô thì ô đó hiện câu chuyện đang lưu ở vị trí đó.

## Required checks

- [x] `check-lint` (full): Lint của dự án phải xanh — pass (2026-12-24 07:46:52 +07:00)
- [x] `check-suite` (full): Toàn bộ test của dự án phải xanh — pass (2026-12-24 07:50:45 +07:00)
- [x] `chk-panel` (focused): chk-panel — pass (2026-12-24 07:46:51 +07:00)

## Evidence

- `chk-panel` — pass (2026-12-24 07:46:51 +07:00): npx vitest run tests/features/today — exit 0
- `check-lint` — pass (2026-12-24 07:46:52 +07:00): npm lint — exit 0
- `check-suite` — pass (2026-12-24 07:50:45 +07:00): npm test — exit 0
