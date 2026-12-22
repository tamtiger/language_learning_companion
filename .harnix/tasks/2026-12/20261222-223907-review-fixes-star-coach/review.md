# Sửa lỗi review: nháp STAR, nhập backup, khớp AI Coach, ghi localStorage

- **ID:** 20261222-223907-review-fixes-star-coach
- **Mode:** lite
- **Status:** completed/finishing
- **Created:** 2026-12-22 22:39:07 +07:00
- **Updated:** 2026-12-22 22:51:14 +07:00

**Verdict:** PASS — all acceptance criteria met or waived

## Summary

| Item | Progress | Details |
| --- | --- | --- |
| Acceptance criteria | 100% | 5/5 met or waived |
| Required checks | 100% | 5/5 passed |

## Goal

Sửa 5 lỗi từ review độc lập, mỗi lỗi có test hồi quy, không mất dữ liệu STAR của người học.

## Code impact

| File | Status | Changes |
| --- | --- | --- |
| `CHANGELOG.md` | modified | +6 / -1 |
| `src/domain/learning/aiCoachFeedback.ts` | modified | +3 / -3 |
| `src/features/settings/Settings.tsx` | modified | +1 / -1 |
| `src/features/today/StoryBankPanel.tsx` | modified | +9 / -0 |
| `src/features/today/TodayPage.tsx` | modified | +7 / -1 |
| `src/infrastructure/storage/starStoryText.ts` | modified | +10 / -5 |
| `src/shared/hooks/useAppStore.ts` | modified | +11 / -12 |
| `tests/domain/learning/aiCoachMatching.test.ts` | modified | +26 / -0 |
| `tests/features/today/starDraftKeep.test.tsx` | added | - |
| `tests/infrastructure/storage/starStoryText.test.ts` | modified | +5 / -0 |
| `tests/shared/hooks/starStories.test.ts` | modified | +37 / -4 |

## Acceptance criteria

- [x] `ac-1` (met): Esc không đóng panel khi đang gõ hoặc đang soạn IME, và rời Today khi còn nháp STAR chưa lưu bị chặn/cảnh báo; bấm lại tab Today không làm mất nháp.
- [x] `ac-2` (met): Nhập backup không xóa nội dung STAR cục bộ của id không còn trong story bank; hộp xác nhận nói rõ điều này.
- [x] `ac-3` (met): aiCoachFeedback: 'I have a bug' và 'run the tests' không tính là đã nêu việc đã thử; phần tử khớp mọi khái niệm của nó.
- [x] `ac-4` (met): removeStory giữ nguyên state và không xóa story khi ghi localStorage thất bại.
- [x] `ac-5` (met): loadStarStoryTexts giữ các mục hợp lệ khi một mục lỗi.

## Required checks

- [x] `check-suite` (full): Toàn bộ test của dự án phải xanh — pass (2026-12-22 22:50:26 +07:00)
- [x] `chk-star-draft` (focused): chk-star-draft — pass (2026-12-22 22:46:49 +07:00)
- [x] `chk-import` (focused): chk-import — pass (2026-12-22 22:46:55 +07:00)
- [x] `chk-coach` (focused): chk-coach — pass (2026-12-22 22:47:02 +07:00)
- [x] `chk-load` (focused): chk-load — pass (2026-12-22 22:47:07 +07:00)

## Evidence

- `chk-star-draft` — pass (2026-12-22 22:46:49 +07:00): npx vitest run tests/features/today/starDraftKeep.test.tsx — exit 0
- `chk-import` — pass (2026-12-22 22:46:55 +07:00): npx vitest run tests/shared/hooks/starStories.test.ts — exit 0
- `chk-coach` — pass (2026-12-22 22:47:02 +07:00): npx vitest run tests/domain/learning/aiCoachMatching.test.ts — exit 0
- `chk-load` — pass (2026-12-22 22:47:07 +07:00): npx vitest run tests/infrastructure/storage/starStoryText.test.ts — exit 0
- `check-suite` — pass (2026-12-22 22:50:26 +07:00): npm test — exit 0
