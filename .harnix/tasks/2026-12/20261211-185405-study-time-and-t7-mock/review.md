# Thống kê thời gian học thật và mock cổng T7 có bấm giờ + rubric

- **ID:** 20261211-185405-study-time-and-t7-mock
- **Mode:** full
- **Status:** completed/finishing
- **Created:** 2026-12-11 18:54:05 +07:00
- **Updated:** 2026-12-11 19:07:57 +07:00

**Verdict:** PASS — all acceptance criteria met or waived

## Summary

| Item | Progress | Details |
| --- | --- | --- |
| Acceptance criteria | 100% | 6/6 met or waived |
| Required checks | 100% | 6/6 passed |
| Residual risks | 1 | r-rollback: low |

## Goal

Đo thời gian học thực theo ngày (studyLog), thêm chế độ Mock T7 (star-20, design-10) lưu interviewMocks, và xuất/nhập hai trường này trong backup mà không đổi storageVersion 7.

## Artifacts

- [`prd.md`](./prd.md) — outcome, scope, acceptance criteria narrative.
- [`plan.md`](./plan.md) — implementation checklist and slices.

## Code impact

| File | Status | Changes |
| --- | --- | --- |
| `CHANGELOG.md` | modified | +11 / -0 |
| `package-lock.json` | modified | +2 / -2 |
| `package.json` | modified | +1 / -1 |
| `src/app/App.tsx` | modified | +25 / -2 |
| `src/domain/learning/interviewMock.ts` | added | - |
| `src/domain/progress/studyTime.ts` | added | - |
| `src/features/practice/spoken/InterviewMockSession.tsx` | added | - |
| `src/features/today/TodayPage.tsx` | modified | +15 / -1 |
| `src/infrastructure/storage/progressStorage.ts` | modified | +23 / -1 |
| `src/shared/hooks/useAppStore.ts` | modified | +50 / -9 |
| `src/shared/hooks/useStudyTimer.ts` | added | - |
| `tests/domain/learning/interviewMock.test.ts` | added | - |
| `tests/domain/progress/studyTime.test.ts` | added | - |
| `tests/features/practice/spoken/InterviewMockSession.test.tsx` | added | - |
| `tests/infrastructure/storage/backupStudyMock.test.ts` | added | - |
| `tests/infrastructure/storage/migrationV6.test.ts` | modified | +1 / -1 |
| `tests/shared/hooks/useAppStore.test.ts` | modified | +3 / -1 |
| `tests/shared/hooks/useStudyTimer.test.tsx` | added | - |

## Acceptance criteria

- [x] `ac-1` (met): Store có studyLog dạng {YYYY-MM-DD: phút nguyên >= 0}, chỉ giữ 90 ngày gần nhất, cộng dồn theo ngày và làm tròn phút; hàm thuần được kiểm thử.
- [x] `ac-2` (met): Chỉ tính thời gian khi tab đang hiển thị và người dùng ở màn học/luyện; Today hiển thị 'tuần này X phút / 7 ngày gần nhất Y phút'.
- [x] `ac-3` (met): Mock T7 có hai loại star-20 (20 phút, 8 câu STAR) và design-10 (10 phút), đồng hồ đếm ngược, ghi âm tùy chọn, rubric cố định 5 tiêu chí 0-2 điểm và ngưỡng đạt là hằng số.
- [x] `ac-4` (met): Kết quả mock lưu vào interviewMocks (tối đa 100 mục mới nhất) với đúng các trường id, kind, at, durationSec, rubricTotal, rubricMax, passed, recorded; không lưu nội dung câu trả lời hay audio.
- [x] `ac-5` (met): Backup xuất ra có studyLog và interviewMocks; backup cũ thiếu hai trường vẫn nhập được với mặc định rỗng; round-trip xuất rồi nhập giữ nguyên; storageVersion vẫn là 7.
- [x] `ac-6` (met): npm test, npm run lint, npm run build và các check changelog/release thành công; CHANGELOG và version theo quy ước repo.

## Required checks

- [x] `check-suite` (full): Toàn bộ test của dự án phải xanh — pass (2026-12-11 19:07:09 +07:00)
- [x] `chk-backup` (focused): Backup xuất nhập studyLog và interviewMocks — pass (2026-12-11 18:59:53 +07:00)
- [x] `chk-gates2` (focused): Replacement for chk-gates — pass (2026-12-11 19:07:27 +07:00)
- [x] `chk-mock2` (focused): Replacement for chk-mock — pass (2026-12-11 19:07:51 +07:00)
- [x] `chk-study` (focused): Hàm thuần studyLog và store — pass (2026-12-11 18:59:36 +07:00)
- [x] `chk-timer` (focused): Bộ đếm giờ học và hiển thị Today — pass (2026-12-11 19:07:56 +07:00)

## Decisions

- **d-no-version-bump** — Thêm studyLog và interviewMocks như trường tùy chọn có default ở schema version 7, không nâng storageVersion.
  - _Why:_ Zod default giúp backup cũ nhập được; yêu cầu hub giữ version 7.

## Residual risks

- **r-rollback** (low) — Bản app cũ (schema strict) có thể từ chối dữ liệu localStorage đã chứa hai trường mới nếu hạ cấp.

## Evidence

- `chk-study` — pass (2026-12-11 18:59:36 +07:00): npx vitest run tests/domain/progress/studyTime.test.ts — exit 0
- `chk-timer` — pass (2026-12-11 19:07:56 +07:00): npx vitest run tests/shared/hooks/useStudyTimer.test.tsx — exit 0 _(1 earlier rerun not shown; see task.json for full history)_
- `chk-mock` — pass (2026-12-11 18:59:47 +07:00): npx vitest run tests/domain/learning/interviewMock.test.ts — exit 0
- `chk-backup` — pass (2026-12-11 18:59:53 +07:00): npx vitest run tests/infrastructure/storage/backupStudyMock.test.ts — exit 0
- skipped (2026-12-11 19:00:05 +07:00): Task contract revised at persisted replan: Lệnh khai báo ban đầu bị đổi thành 'npm lint'; dùng bash -c để chạy chuỗi lệnh đúng
- `chk-gates2` — pass (2026-12-11 19:07:27 +07:00): bash -c npm run lint && npm run build && npm run check:changelog && npm run check:release — exit 0 _(1 earlier rerun not shown; see task.json for full history)_
- `check-suite` — pass (2026-12-11 19:07:09 +07:00): npm test — exit 0 _(1 earlier rerun not shown; see task.json for full history)_
- skipped (2026-12-11 19:07:35 +07:00): Task contract revised at persisted replan: Component chuyển sang src/features/practice/spoken để khớp quy ước cấu trúc thư mục; đường dẫn input cũ không còn tồn tại
- `chk-mock2` — pass (2026-12-11 19:07:51 +07:00): npx vitest run tests/domain/learning/interviewMock.test.ts tests/features/practice/spoken/InterviewMockSession.test.tsx — exit 0
