# Cuộn đầu phần khi đổi bước học và xếp Catalog theo level

- **ID:** 20261212-162240-stage-scroll-catalog-order
- **Mode:** lite
- **Status:** completed/finishing
- **Created:** 2026-12-12 16:22:40 +07:00
- **Updated:** 2026-12-12 16:34:50 +07:00

**Verdict:** PASS — all acceptance criteria met or waived

## Summary

| Item | Progress | Details |
| --- | --- | --- |
| Acceptance criteria | 100% | 2/2 met or waived |
| Required checks | 100% | 2/2 passed |

## Goal

Khi chuyển Phần x/y trong bài học có hướng dẫn, trang cuộn tới đầu phần mới (hiện tiêu đề bị cắt); Catalog mặc định xếp A2 trước B2/C1 để người mới thấy bài lối vào trước. Không đổi logic học, SRS hay dữ liệu lưu.

## Code impact

| File | Status | Changes |
| --- | --- | --- |
| `src/features/catalog/CatalogPage.tsx` | modified | +8 / -1 |
| `src/features/practice/task/InputPhase.tsx` | modified | +10 / -1 |
| `tests/features/catalog/CatalogPage.test.tsx` | modified | +16 / -0 |
| `tests/features/practice/task/sectionScroll.test.tsx` | added | - |

## Acceptance criteria

- [x] `ac-1` (met): Khi sectionIndex đổi ở InputPhase, tiêu đề "Phần x/y" được đưa vào vùng nhìn thấy (scrollIntoView) và có test chứng minh; không cuộn ở lần hiển thị đầu.
- [x] `ac-2` (met): Catalog với bộ lọc level "Tất cả" liệt kê bài theo thứ tự level tăng dần A2, B1, B2, C1 (ổn định trong cùng level) và có test.

## Required checks

- [x] `check-suite` (full): Toàn bộ test của dự án phải xanh — pass (2026-12-12 16:34:33 +07:00)
- [x] `chk-ui` (focused): chk-ui — pass (2026-12-12 16:32:38 +07:00)

## Evidence

- `chk-ui` — pass (2026-12-12 16:32:38 +07:00): npx vitest run tests/features/catalog tests/features/practice/task/sectionScroll.test.tsx — exit 0
- `check-suite` — pass (2026-12-12 16:34:33 +07:00): npm test — exit 0
