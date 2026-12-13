# Màn Hôm nay thân thiện người mới và bố cục Thành phần bắt buộc

- **ID:** 20261213-071740-newcomer-srs-contract-layout
- **Mode:** lite
- **Status:** completed/finishing
- **Created:** 2026-12-13 07:17:40 +07:00
- **Updated:** 2026-12-13 07:34:24 +07:00

**Verdict:** PASS — all acceptance criteria met or waived

## Summary

| Item | Progress | Details |
| --- | --- | --- |
| Acceptance criteria | 100% | 2/2 met or waived |
| Required checks | 100% | 2/2 passed |

## Goal

Người mới chưa học gì vẫn thấy nút "Ôn thẻ SRS (5)" như thể có thẻ phải ôn; và bảng "Thành phần bắt buộc" của Hợp đồng đầu ra cần bố cục dễ đọc trên màn hẹp. Sửa nhãn nút theo ngữ cảnh người mới và bố cục thành phần bắt buộc, không đổi thuật toán SRS.

## Code impact

| File | Status | Changes |
| --- | --- | --- |
| `src/features/practice/task/OutputContractPanel.tsx` | modified | +2 / -2 |
| `src/features/today/TodayPage.tsx` | modified | +1 / -1 |
| `tests/app/App.test.tsx` | modified | +1 / -1 |
| `tests/features/practice/task/outputContractLayout.test.tsx` | added | - |
| `tests/features/today/newcomerSrsLabel.test.tsx` | added | - |

## Acceptance criteria

- [x] `ac-1` (met): Khi hàng đợi SRS dùng thẻ gợi ý (chưa có thẻ đã lưu), nút ghi "Thử ôn thẻ gợi ý (N)" thay vì "Ôn thẻ SRS (N)"; khi có thẻ đã lưu giữ nguyên "Ôn thẻ SRS (N)".
- [x] `ac-2` (met): "Thành phần bắt buộc" hiện một cột trên màn hẹp và hai cột từ ngưỡng sm, mỗi thành phần không bị cắt chữ; có test render khóa số cột lớp CSS.

## Required checks

- [x] `check-suite` (full): Toàn bộ test của dự án phải xanh — pass (2026-12-13 07:34:11 +07:00)
- [x] `chk-ui` (focused): chk-ui — pass (2026-12-13 07:29:21 +07:00)

## Evidence

- `chk-ui` — pass (2026-12-13 07:29:21 +07:00): npx vitest run tests/features/today tests/features/practice/task — exit 0
- `check-suite` — pass (2026-12-13 07:34:11 +07:00): npm test — exit 0 _(1 earlier rerun not shown; see task.json for full history)_
