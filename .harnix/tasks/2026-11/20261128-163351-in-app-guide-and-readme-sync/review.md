# Thêm hướng dẫn sử dụng nhanh trên trang và đồng bộ README.md

- **ID:** 20261128-163351-in-app-guide-and-readme-sync
- **Mode:** lite
- **Status:** completed/finishing
- **Created:** 2026-11-28 16:33:51 +07:00
- **Updated:** 2026-11-28 16:34:52 +07:00

**Verdict:** PASS — all acceptance criteria met or waived

## Summary

| Item | Progress | Details |
| --- | --- | --- |
| Acceptance criteria | 100% | 2/2 met or waived |
| Required checks | 100% | 3/3 passed |

## Goal

Thêm nút '? Cách học' gọn, không chắn màn hình ngay trên TodayPage kèm lối tắt tới Định vị, SRS, Tài liệu, Cài đặt, đồng thời cập nhật README.md đầy đủ hướng dẫn sử dụng và sửa các đoạn cũ về storage v6, 80/20 track và opt-in STT, AI Coach.

## Relevant paths

- `README.md`
- `src/app/App.test.tsx`
- `src/app/App.tsx`
- `src/features/today/QuickGuidePanel.tsx`
- `src/features/today/TodayPage.test.tsx`
- `src/features/today/TodayPage.tsx`

## Relevant specs

- `PRODUCT.md`

## Code impact

| File | Status | Changes |
| --- | --- | --- |
| `README.md` | modified | +37 / -25 |
| `src/app/App.tsx` | modified | +1 / -0 |
| `src/features/today/QuickGuidePanel.tsx` | added | - |
| `src/features/today/TodayPage.test.tsx` | modified | +24 / -0 |
| `src/features/today/TodayPage.tsx` | modified | +53 / -21 |

## Acceptance criteria

- [x] `ac-1` (met): TodayPage có nút '? Cách học' mặc định đóng, bấm mở bảng hướng dẫn 3 kịch bản (Lần đầu 2 phút, Rảnh 3-5 phút, Rảnh 10-15 phút + AI Coach) kèm lối tắt hoạt động và giữ 0 lỗi WCAG AA.
- [x] `ac-2` (met): README.md có mục Hướng dẫn sử dụng nhanh đầy đủ và sửa hết các đoạn cũ về nội dung 80/20, privacy opt-in STT, AI Coach và kiến trúc storage v6; lint, build và toàn bộ test pass.

## Required checks

- [x] `check-suite` (full): Toàn bộ test của dự án phải xanh — pass (2026-11-28 16:34:50 +07:00)
- [x] `chk-guide-focused` (focused): chk-guide-focused — pass (2026-11-28 16:34:08 +07:00)
- [x] `chk-build-lint` (focused): chk-build-lint — pass (2026-11-28 16:34:00 +07:00)

## Evidence

- `chk-build-lint` — pass (2026-11-28 16:34:00 +07:00): lint, build, check-release pass cleanly
- `chk-guide-focused` — pass (2026-11-28 16:34:08 +07:00): TodayPage and App accessibility/guide tests pass
- `check-suite` — pass (2026-11-28 16:34:50 +07:00): Full vitest test suite passed cleanly
