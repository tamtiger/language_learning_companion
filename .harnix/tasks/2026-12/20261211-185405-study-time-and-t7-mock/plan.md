# Implementation Plan: Thống kê thời gian học thật và mock cổng T7 có bấm giờ + rubric

## Execution Slices

- [x] [chk-study] Slice 1 (RED rồi GREEN): `src/domain/progress/studyTime.ts` (addStudyMinutes, tổng 7 ngày và tuần này, cắt 90 ngày) kèm `tests/domain/progress/studyTime.test.ts`.
- [x] [chk-mock] Slice 2: `src/domain/learning/interviewMock.ts` (hằng số loại mock, rubric 5 tiêu chí 0-2, ngưỡng đạt 7/10, buildMockResult, appendInterviewMock tối đa 100) kèm test.
- [x] [chk-backup] Slice 3: schema `studyLog` và `interviewMocks` (default rỗng, không đổi storageVersion 7) trong `progressStorage.ts`; nối vào `useAppStore.ts` (state, persist, partialize, restore, reset, backup, storage event) kèm test round-trip và backup cũ.
- [x] [chk-timer] Slice 4: hook `useStudyTimer` (chỉ đếm khi tab visible và đang ở màn học) gắn vào `App.tsx`; thẻ thời gian học trên Today.
- [x] [chk-mock] Slice 5: màn `InterviewMockSession` (chọn loại, đếm ngược, ghi âm tùy chọn bằng mediaRecorder.ts, tự chấm) lazy trong App, lối vào từ Today.
- [x] [chk-gates] Slice 6: CHANGELOG `[Unreleased]` + bump version theo docs/RELEASE.md; chạy lint, build, check:changelog, check:release.
- [x] [check-suite] Toàn bộ test của dự án xanh (`npm run test`).

## Patterns to Mirror
- `src/domain/progress/storyBank.ts` và `srs.ts` (hàm thuần + giới hạn kích thước); `src/features/practice/fluency/FluencyDrillSession.tsx` (lazy session); `mediaRecorder.ts` (ghi âm cục bộ).

## NOT Building
- Không nâng storageVersion; không lưu nội dung trả lời hoặc audio; không chấm tự động; không sửa hub; không thêm thư viện; không UI quản lý story bank.

## Guardrails & Invariants
- Duy trì tính tương thích ngược 100% (Backward Compatibility).
- Tuân thủ các quy ước kiến trúc và giới hạn của dự án (AGENTS.md, .harnix/spec/guides/).

## Verification Matrix
| Criterion | Check ID | Command | Scope |
|---|---|---|---|
| ac-1 | chk-study | `npx vitest run tests/domain/progress/studyTime.test.ts` | focused |
| ac-2 | chk-timer | `npx vitest run tests/shared/hooks/useStudyTimer.test.tsx` | focused |
| ac-3, ac-4 | chk-mock | `npx vitest run tests/domain/learning/interviewMock.test.ts` | focused |
| ac-5 | chk-backup | `npx vitest run tests/infrastructure/storage/backupStudyMock.test.ts` | focused |
| ac-6 | chk-gates | lint + build + check:changelog + check:release | focused |
| ac-1..ac-6 | check-suite | `npm run test` | full |
