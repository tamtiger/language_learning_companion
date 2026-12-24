# Hủy import lỗi và lưu câu chuyện đã bị xóa ở tab khác không khôi phục dữ liệu cũ

- **ID:** 20261224-073953-cancel-failed-import-and-deleted-story-save
- **Mode:** lite
- **Status:** completed/finishing
- **Created:** 2026-12-24 07:39:53 +07:00
- **Updated:** 2026-12-24 07:44:46 +07:00

**Verdict:** PASS — all acceptance criteria met or waived

## Summary

| Item | Progress | Details |
| --- | --- | --- |
| Acceptance criteria | 100% | 2/2 met or waived |
| Required checks | 100% | 3/3 passed |

## Goal

Người học không bị đè tiến độ cũ sau khi nhập backup lỗi, và không làm sống lại chữ STAR đã xóa.

## Code impact

| File | Status | Changes |
| --- | --- | --- |
| `CHANGELOG.md` | modified | +15 / -0 |
| `package-lock.json` | modified | +2 / -2 |
| `package.json` | modified | +1 / -1 |
| `src/app/ExportReminder.tsx` | modified | +8 / -1 |
| `src/domain/progress/srs.ts` | modified | +18 / -3 |
| `src/features/practice/deck/CustomDeckModal.tsx` | modified | +16 / -3 |
| `src/features/practice/deck/CustomMaterialSession.tsx` | modified | +9 / -1 |
| `src/features/settings/Settings.tsx` | modified | +29 / -6 |
| `src/features/settings/WeeklyGoalField.tsx` | modified | +4 / -1 |
| `src/features/today/StoryBankPanel.tsx` | modified | +55 / -13 |
| `src/infrastructure/storage/learnerPreferences.ts` | modified | +4 / -1 |
| `src/shared/hooks/useAppStore.ts` | modified | +92 / -23 |
| `tests/app/ExportReminder.test.tsx` | modified | +13 / -0 |
| `tests/conventions/changelogEntry.test.ts` | modified | +8 / -3 |
| `tests/domain/progress/srs.test.ts` | modified | +27 / -0 |
| `tests/features/practice/deck/deckLimit.test.tsx` | added | - |
| `tests/features/settings/importWriteFailure.test.tsx` | added | - |
| `tests/features/settings/quarantinedExport.test.tsx` | added | - |
| `tests/features/settings/settingsMinorFixes.test.tsx` | added | - |
| `tests/features/today/starCrossTabPanel.test.tsx` | added | - |
| `tests/features/today/storyWriteFailure.test.tsx` | added | - |
| `tests/shared/hooks/learnerPrefsCrossTab.test.ts` | added | - |
| `tests/shared/hooks/starCrossTab.test.ts` | added | - |
| `vitest.config.ts` | modified | +3 / -1 |

## Acceptance criteria

- [x] `ac-1` (met): Nhập backup mà không ghi được thì tiến độ đang có trong tab được giữ nguyên, kể cả khi dữ liệu đang cách ly.
- [x] `ac-2` (met): Lưu nháp của câu chuyện đã bị xóa ở tab khác thì không tạo lại câu chuyện; chữ trong nháp vẫn trên màn hình.

## Required checks

- [x] `check-lint` (full): Lint của dự án phải xanh — pass (2026-12-24 07:41:20 +07:00)
- [x] `check-suite` (full): Toàn bộ test của dự án phải xanh — pass (2026-12-24 07:44:39 +07:00)
- [x] `chk-fix` (focused): chk-fix — pass (2026-12-24 07:41:19 +07:00)

## Evidence

- `chk-fix` — pass (2026-12-24 07:41:19 +07:00): npx vitest run tests/features/settings tests/features/today — exit 0
- `check-lint` — pass (2026-12-24 07:41:20 +07:00): npm lint — exit 0
- `check-suite` — pass (2026-12-24 07:44:39 +07:00): npm test — exit 0
