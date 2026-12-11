# Sửa rò mic, đồng hồ học, prune studyLog và ràng buộc schema mock

- **ID:** 20261211-193451-fix-timer-mic-prune-schema
- **Mode:** lite
- **Follow-up of:** 20261211-185405-study-time-and-t7-mock
- **Status:** completed/finishing
- **Created:** 2026-12-11 19:34:51 +07:00
- **Updated:** 2026-12-11 19:39:29 +07:00

**Verdict:** PASS — all acceptance criteria met or waived

## Summary

| Item | Progress | Details |
| --- | --- | --- |
| Acceptance criteria | 100% | 5/5 met or waived |
| Required checks | 100% | 3/3 passed |

## Goal

Sửa 5 lỗi review: rò micro ở Mock T7, làm tròn sai ở useStudyTimer, prune xóa ngày tương lai, cảnh báo hạ cấp, aria-live và ràng buộc InterviewMockSchema.

## Code impact

| File | Status | Changes |
| --- | --- | --- |
| `CHANGELOG.md` | modified | +15 / -0 |
| `package-lock.json` | modified | +2 / -2 |
| `package.json` | modified | +1 / -1 |
| `src/app/App.tsx` | modified | +25 / -2 |
| `src/domain/learning/interviewMock.ts` | added | - |
| `src/domain/progress/studyTime.ts` | added | - |
| `src/features/practice/spoken/InterviewMockSession.tsx` | added | - |
| `src/features/today/TodayPage.tsx` | modified | +15 / -1 |
| `src/infrastructure/storage/progressStorage.ts` | modified | +33 / -1 |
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

- [x] `ac-1` (met): InterviewMockSession không rò micro: bấm đúp chỉ bắt đầu một lần, gỡ component khi đang chờ micro thì dispose session ngay.
- [x] `ac-2` (met): useStudyTimer giữ phần dư giây xuyên các lần ẩn/hiện tab và chỉ commit phút nguyên; chuyển tab 25s/35s lặp lại cho tổng gần thời gian thật.
- [x] `ac-3` (met): pruneStudyLog chỉ cắt ngày cũ hơn 90 ngày, giữ khóa ngày tương lai, kể cả khi restoreEnvelope.
- [x] `ac-4` (met): CHANGELOG 2.1.0 ghi cảnh báo hạ cấp (xuất backup trước, bản cũ không đọc được); không đổi storageVersion.
- [x] `ac-5` (met): Vùng thông báo và đổi câu STAR có aria-live; InterviewMockSchema ràng buộc rubricTotal <= rubricMax, passed khớp ngưỡng 7 và durationSec <= 10800; backup cũ vẫn nhập được.

## Required checks

- [x] `check-suite` (full): Toàn bộ test của dự án phải xanh — pass (2026-12-11 19:39:28 +07:00)
- [x] `chk-fix` (focused): chk-fix — pass (2026-12-11 19:36:51 +07:00)
- [x] `chk-docs` (focused): chk-docs — pass (2026-12-11 19:36:53 +07:00)

## Evidence

- `chk-fix` — pass (2026-12-11 19:36:51 +07:00): npx vitest run tests/domain/progress/studyTime.test.ts tests/shared/hooks/useStudyTimer.test.tsx tests/features/practice/spoken/InterviewMockSession.test.tsx tests/infrastructure/storage/backupStud... — exit 0
- `chk-docs` — pass (2026-12-11 19:36:53 +07:00): npm check:changelog — exit 0
- `check-suite` — pass (2026-12-11 19:39:28 +07:00): npm test — exit 0
