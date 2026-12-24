# Báo đúng khi ghi lỗi, đọc đúng CSV và nhắc backup đủ loại dữ liệu

- **ID:** 20261223-211112-write-status-csv-reminder
- **Mode:** lite
- **Epic:** 20261223-211110-en-data-safety
- **Status:** completed/finishing
- **Created:** 2026-12-23 21:11:10 +07:00
- **Updated:** 2026-12-24 06:55:12 +07:00

**Verdict:** PASS — all acceptance criteria met or waived

## Summary

| Item | Progress | Details |
| --- | --- | --- |
| Acceptance criteria | 100% | 4/4 met or waived |
| Required checks | 100% | 5/5 passed |
| Residual risks | 1 | r-import-cancel: medium |

## Goal

Ứng dụng không báo thành công khi chưa lưu, không tách sai CSV và nhắc xuất backup cho mọi dữ liệu học.

## Non-goals

- Không đổi storageVersion hay định dạng backup
- Không thêm tính năng mới

## Relevant paths

- `src/app/ExportReminder.tsx`
- `src/domain/progress/srs.ts`
- `src/features/settings/Settings.tsx`
- `src/shared/hooks/useAppStore.ts`

## Code impact

| File | Status | Changes |
| --- | --- | --- |
| `CHANGELOG.md` | modified | +5 / -0 |
| `src/app/ExportReminder.tsx` | modified | +8 / -1 |
| `src/domain/progress/srs.ts` | modified | +13 / -3 |
| `src/features/settings/Settings.tsx` | modified | +26 / -5 |
| `src/features/today/StoryBankPanel.tsx` | modified | +49 / -13 |
| `src/shared/hooks/useAppStore.ts` | modified | +23 / -2 |
| `tests/app/ExportReminder.test.tsx` | modified | +13 / -0 |
| `tests/domain/progress/srs.test.ts` | modified | +18 / -0 |
| `tests/features/settings/importWriteFailure.test.tsx` | added | - |
| `tests/features/settings/quarantinedExport.test.tsx` | added | - |
| `tests/features/today/starCrossTabPanel.test.tsx` | added | - |
| `tests/features/today/storyWriteFailure.test.tsx` | added | - |
| `tests/shared/hooks/starCrossTab.test.ts` | added | - |
| `vitest.config.ts` | modified | +3 / -1 |

## Acceptance criteria

- [x] `ac-1` (met): Khi ghi dữ liệu chính thất bại lúc nhập backup, ứng dụng không báo đã import.
- [x] `ac-2` (met): Khi ghi dữ liệu chính thất bại lúc lưu câu chuyện, ứng dụng không báo đã lưu.
- [x] `ac-3` (met): Dòng CSV có trường trong ngoặc kép chứa dấu phẩy được tách đúng hai mặt thẻ.
- [x] `ac-4` (met): Người học chỉ có dữ liệu ôn thẻ, bộ thẻ, mock, giờ học hoặc câu chuyện vẫn được nhắc xuất backup.

## Required checks

- [x] `chk-write` (focused): Test ghi thất bại — pass (2026-12-24 06:52:01 +07:00)
- [x] `chk-csv` (focused): Test nhập bộ thẻ — pass (2026-12-24 06:52:08 +07:00)
- [x] `chk-reminder` (focused): Test nhắc backup — pass (2026-12-24 06:52:18 +07:00)
- [x] `chk-suite` (full): Toàn bộ test — pass (2026-12-24 06:55:04 +07:00)
- [x] `chk-lint` (full): Lint — pass (2026-12-24 06:55:05 +07:00)

## Residual risks

- **r-import-cancel** (medium) — Nhập backup ghi lỗi rồi bấm Hủy: tiến độ trong bộ nhớ tab đã bị thay bằng dữ liệu nhập.

## Evidence

- `chk-write` — pass (2026-12-24 06:52:01 +07:00): npx vitest run tests/features/settings tests/features/today — exit 0
- `chk-csv` — pass (2026-12-24 06:52:08 +07:00): npx vitest run tests/domain/progress — exit 0
- `chk-reminder` — pass (2026-12-24 06:52:18 +07:00): npx vitest run tests/app/ExportReminder.test.tsx — exit 0
- `chk-suite` — pass (2026-12-24 06:55:04 +07:00): npm test — exit 0
- `chk-lint` — pass (2026-12-24 06:55:05 +07:00): npm lint — exit 0
