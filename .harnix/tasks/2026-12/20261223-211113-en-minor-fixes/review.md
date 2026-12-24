# Sửa chọn lại file, tên file backup, đồng bộ tùy chọn và giới hạn thẻ

- **ID:** 20261223-211113-en-minor-fixes
- **Mode:** lite
- **Epic:** 20261223-211110-en-data-safety
- **Status:** completed/finishing
- **Created:** 2026-12-23 21:11:10 +07:00
- **Updated:** 2026-12-24 07:08:53 +07:00

**Verdict:** PASS — all acceptance criteria met or waived

## Summary

| Item | Progress | Details |
| --- | --- | --- |
| Acceptance criteria | 100% | 4/4 met or waived |
| Required checks | 100% | 5/5 passed |
| Residual risks | 2 | r-goal-false-success: low, r-story-resurrect: low |

## Goal

Các thao tác phụ trong Cài đặt và bộ thẻ cho kết quả đúng như người học thấy.

## Non-goals

- Không đổi storageVersion hay định dạng backup
- Không thêm tính năng mới

## Relevant paths

- `src/features/settings/Settings.tsx`
- `src/shared/hooks/useAppStore.ts`

## Code impact

| File | Status | Changes |
| --- | --- | --- |
| `CHANGELOG.md` | modified | +13 / -0 |
| `package-lock.json` | modified | +2 / -2 |
| `package.json` | modified | +1 / -1 |
| `src/app/ExportReminder.tsx` | modified | +8 / -1 |
| `src/domain/progress/srs.ts` | modified | +18 / -3 |
| `src/features/practice/deck/CustomDeckModal.tsx` | modified | +16 / -3 |
| `src/features/practice/deck/CustomMaterialSession.tsx` | modified | +9 / -1 |
| `src/features/settings/Settings.tsx` | modified | +29 / -5 |
| `src/features/settings/WeeklyGoalField.tsx` | modified | +4 / -1 |
| `src/features/today/StoryBankPanel.tsx` | modified | +49 / -13 |
| `src/infrastructure/storage/learnerPreferences.ts` | modified | +4 / -1 |
| `src/shared/hooks/useAppStore.ts` | modified | +63 / -22 |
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

- [x] `ac-1` (met): Sau khi Hủy, chọn lại cùng file backup vẫn hiện bước xác nhận.
- [x] `ac-2` (met): Tên file backup dùng ngày địa phương.
- [x] `ac-3` (met): Mục tiêu tuần và test-out đổi ở một tab không bị tab khác ghi đè bằng giá trị cũ.
- [x] `ac-4` (met): Khi nhập bộ thẻ vượt hạn mức 5000, người học được báo số thẻ bị bỏ.

## Required checks

- [x] `chk-settings` (focused): Test Cài đặt — pass (2026-12-24 07:03:55 +07:00)
- [x] `chk-prefs` (focused): Test đồng bộ hai tab — pass (2026-12-24 07:04:02 +07:00)
- [x] `chk-deck` (focused): Test bộ thẻ — pass (2026-12-24 07:04:13 +07:00)
- [x] `chk-suite` (full): Toàn bộ test — pass (2026-12-24 07:06:57 +07:00)
- [x] `chk-lint` (full): Lint — pass (2026-12-24 07:06:58 +07:00)

## Residual risks

- **r-goal-false-success** (low) — Ô mục tiêu tuần vẫn báo đã lưu khi trình duyệt từ chối ghi tùy chọn.
- **r-story-resurrect** (low) — Tab A đang sửa một câu chuyện mà tab B đã xóa: bấm Lưu ở tab A sẽ tạo lại câu chuyện đó.

## Evidence

- `chk-settings` — pass (2026-12-24 07:03:55 +07:00): npx vitest run tests/features/settings — exit 0
- `chk-prefs` — pass (2026-12-24 07:04:02 +07:00): npx vitest run tests/shared/hooks — exit 0
- `chk-deck` — pass (2026-12-24 07:04:13 +07:00): npx vitest run tests/domain/progress tests/shared/hooks — exit 0
- `chk-suite` — pass (2026-12-24 07:06:57 +07:00): npm test — exit 0
- `chk-lint` — pass (2026-12-24 07:06:58 +07:00): npm lint — exit 0
