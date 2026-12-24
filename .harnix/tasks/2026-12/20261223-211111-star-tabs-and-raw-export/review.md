# Không mất nội dung STAR khi mở hai tab và giữ được dữ liệu đang cách ly

- **ID:** 20261223-211111-star-tabs-and-raw-export
- **Mode:** full
- **Epic:** 20261223-211110-en-data-safety
- **Status:** completed/finishing
- **Created:** 2026-12-23 21:11:10 +07:00
- **Updated:** 2026-12-24 06:44:13 +07:00

**Verdict:** PASS — all acceptance criteria met or waived

## Summary

| Item | Progress | Details |
| --- | --- | --- |
| Acceptance criteria | 100% | 6/6 met or waived |
| Required checks | 100% | 4/4 passed |
| Residual risks | 3 | r-1: medium, r-2: low, r-story-label: low |

## Goal

Người học không mất chữ STAR hay dữ liệu gốc khi mở nhiều tab hoặc khi dữ liệu lưu không đọc được.

## Non-goals

- Không đổi storageVersion hay định dạng backup
- Không thêm tính năng mới
- Không đưa chữ STAR vào backup
- Không gộp hai bản sửa của cùng một câu chuyện: lần lưu sau thắng

## Relevant paths

- `src/features/settings/Settings.tsx`
- `src/features/today/StoryBankPanel.tsx`
- `src/shared/hooks/useAppStore.ts`
- `tests/features`

## Artifacts

- [`prd.md`](./prd.md) — outcome, scope, acceptance criteria narrative.
- [`plan.md`](./plan.md) — implementation checklist and slices.

## Code impact

| File | Status | Changes |
| --- | --- | --- |
| `CHANGELOG.md` | modified | +2 / -0 |
| `src/features/settings/Settings.tsx` | modified | +21 / -5 |
| `src/features/today/StoryBankPanel.tsx` | modified | +45 / -13 |
| `src/shared/hooks/useAppStore.ts` | modified | +23 / -2 |
| `tests/features/settings/quarantinedExport.test.tsx` | added | - |
| `tests/features/today/starCrossTabPanel.test.tsx` | added | - |
| `tests/shared/hooks/starCrossTab.test.ts` | added | - |
| `vitest.config.ts` | modified | +3 / -1 |

## Acceptance criteria

- [x] `ac-1` (met): Lưu hoặc xóa một câu chuyện ở tab B không làm mất chữ STAR của câu chuyện khác đã lưu ở tab A.
- [x] `ac-2` (met): Tab đang mở hiện chữ STAR do tab khác lưu mà không cần tải lại.
- [x] `ac-3` (met): Bản nháp STAR đang sửa dở không bị đồng bộ ghi đè.
- [x] `ac-4` (met): Sau khi xóa toàn bộ tiến độ ở một tab, lưu ở tab kia không khôi phục chữ STAR đã xóa.
- [x] `ac-5` (met): Khi dữ liệu đang cách ly, file tải về chứa đúng nguyên chuỗi dữ liệu đã lưu.
- [x] `ac-6` (met): Khi dữ liệu đang cách ly, tải file không cập nhật ngày Lần xuất cuối.

## Required checks

- [x] `chk-export` (focused): Test xuất dữ liệu khi cách ly — pass (2026-12-23 21:42:04 +07:00)
- [x] `chk-lint` (full): Lint — pass (2026-12-23 22:16:18 +07:00)
- [x] `chk-star` (focused): Test hai tab cho STAR — pass (2026-12-23 21:41:53 +07:00)
- [x] `chk-suite-config` (full): Replacement for chk-suite-full — pass (2026-12-24 06:44:10 +07:00)

## Decisions

- **d-1** — Đọc lại map STAR từ localStorage ngay trước khi ghi và nghe sự kiện storage của khóa STAR.
  - _Why:_ Sửa đúng chỗ ghi đè, không đổi định dạng lưu.

## Residual risks

- **r-1** (medium) — Đồng bộ nhầm ghi đè nháp đang gõ: giữ test starDraftKeep xanh; test đỏ thì dừng.
- **r-2** (low) — File dữ liệu cách ly không nhập lại được bằng nút Import; chỉ dùng để giữ dữ liệu.
- **r-story-label** (low) — Nếu lưu trước khi sự kiện storage của tab kia tới, nhãn câu chuyện của tab kia trong storyBank có thể mất dù chữ STAR còn. Lưu từ nháp sau khi tab kia xóa toàn bộ tiến độ sẽ tạo lại câu chuyện.

## Evidence

- `chk-star` — pass (2026-12-23 21:41:53 +07:00): npx vitest run tests/features/today tests/shared/hooks — exit 0
- `chk-export` — pass (2026-12-23 21:42:04 +07:00): npx vitest run tests/features/settings — exit 0
- `chk-suite` — fail (2026-12-23 21:54:14 +07:00): npm test — exit 1 _(1 earlier rerun not shown; see task.json for full history)_
- skipped (2026-12-23 22:16:14 +07:00): Task contract revised at persisted replan: Người dùng duyệt 23/12: npm run test hỏng 2 lần do test khác nhau quá hạn 5000ms khi máy chậm; 153 file pass với timeout 30000ms.
- `chk-lint` — pass (2026-12-23 22:16:18 +07:00): npm lint — exit 0
- `chk-suite-timeout` — pass (2026-12-23 22:19:25 +07:00): npx vitest run --maxWorkers=4 --testTimeout=30000 — exit 0
- skipped (2026-12-23 22:19:53 +07:00): Task contract revised at persisted replan: Người dùng duyệt nới timeout 30000ms; dùng npm run test để đúng lệnh test của dự án, không sửa cấu hình repo.
- `chk-suite-full` — pass (2026-12-23 22:25:27 +07:00): npm test -- --testTimeout=30000 — exit 0
- skipped (2026-12-24 06:41:27 +07:00): Task contract revised at persisted replan: Người dùng duyệt thêm testTimeout 30000 vào vitest.config.ts; check trở lại đúng lệnh test của dự án.
- `chk-suite-config` — pass (2026-12-24 06:44:10 +07:00): npm test — exit 0
