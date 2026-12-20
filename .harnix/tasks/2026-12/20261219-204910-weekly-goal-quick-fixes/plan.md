# Implementation Plan: Mục tiêu tuần và sửa nhỏ

Mỗi lát: viết test thất bại trước (RED, chạy và thấy đỏ), sửa tối thiểu (GREEN), chạy lại check hẹp. Dùng `harnix repo-map --refs <symbol>` trước khi tìm bằng grep.

## Execution Slices

- [x] [chk-goal-pref] Slice 1: preference `weeklyGoalMinutes` (ac-1, ac-2)
- [x] [chk-goal-settings] Slice 2: ô nhập trong Cài đặt (ac-3, ac-4)
- [x] [chk-today-goal] Slice 3: Today hiện X/mục tiêu (ac-5, ac-6, ac-7)
- [x] [chk-attempt-streak] Slice 4: ghi streak trong store (ac-8, ac-9, ac-10, ac-11)
- [x] [chk-today-streak] Slice 5: Today hiện chuỗi ngày sau mission (ac-12)
- [x] [chk-export-reminder] Slice 6: ẩn nhắc backup ở Cài đặt (ac-13, ac-14)
- [x] [chk-retry-label] Slice 7: nhãn bài lượt trước và nhãn mẫu ở retry (ac-15, ac-16, ac-17, ac-19)
- [x] [chk-streak-flows] Slice 8: Mock T7, phiên nhanh và thời gian học tính ngày học (ac-20, ac-21, ac-22)
- [x] [chk-exercise-ui] Slice 9: kịch bản trình duyệt thật `weekly-goal` (ac-23)
- [x] [check-suite] Slice 10: chạy toàn bộ test, lint, typecheck (ac-18)

### Slice 1: preference mục tiêu tuần
- RED: tạo `tests/infrastructure/storage/weeklyGoalPreference.test.ts`: dữ liệu mới trả 240; bảng giá trị hỏng (`"abc"`, 0, -5, 12.5, 1201, null) đều trả 240 với `testedOutLevels: ['B1']` và `preferredTrack: 'core-80-20'` còn nguyên; giá trị 300 hợp lệ được giữ.
- GREEN: `src/infrastructure/storage/learnerPreferences.ts`: thêm `weeklyGoalMinutes: number` vào `LearnerPreferences`, `DEFAULT_LEARNER_PREFERENCES` (240), schema `z.number().int().min(30).max(1200).catch(240).default(240)`; xuất hằng `WEEKLY_GOAL_MIN`, `WEEKLY_GOAL_MAX`, `DEFAULT_WEEKLY_GOAL_MINUTES`. Sửa mọi chỗ dựng `LearnerPreferences` theo lỗi `npx tsc -b`.
- Chứng minh: ac-1, ac-2.

### Slice 2: Cài đặt
- RED: `tests/features/settings/weeklyGoalSettings.test.tsx` render `Settings`, nhập 300, bấm Lưu, đọc `loadLearnerPreferences()`; bảng giá trị không hợp lệ (rỗng, 29, 1201, 12.5, "abc") hiện lỗi chứa "30" và "1200", preference không đổi.
- GREEN: `src/features/settings/Settings.tsx` thêm ô số có nhãn "Mục tiêu học mỗi tuần (phút)" và nút Lưu gọi `updateLearnerPreferences({ weeklyGoalMinutes })` chỉ khi hợp lệ (dùng hằng của Slice 1; lỗi qua vùng `role="status"` hiện có). Giữ file dưới giới hạn hợp lý, tách `WeeklyGoalField.tsx` trong `src/features/settings/` nếu Settings.tsx phình thêm hơn 40 dòng.
- Chứng minh: ac-3, ac-4.

### Slice 3: Today hiện X/mục tiêu
- RED: `tests/features/today/weeklyGoalMinutes.test.tsx` (fake timers giữa tuần, ví dụ thứ Tư): `study-minutes` chứa "tuần này 0/240 phút"; sau `addStudyMinutes(95, now)` chứa "95/240 phút"; sau `updateLearnerPreferences({ weeklyGoalMinutes: 300 })` chứa "/300 phút" và không chứa "/240".
- GREEN: `TodayPage.tsx` dòng hiển thị phút: đọc `learnerPreferences.weeklyGoalMinutes`, in "Học thật: tuần này {sumThisWeek}/{goal} phút · 7 ngày gần nhất {m} phút". Giữ `data-testid="study-minutes"`.
- Test cũ phải đổi theo đặc tả: kiểm tra `grep` "tuần này" trong `tests/features/today/` và `tests/shared/hooks/useStudyTimer.test.tsx`; chỉ cập nhật chuỗi kỳ vọng, ghi lại trong báo cáo verify.
- Chứng minh: ac-5, ac-6, ac-7.

### Slice 4: streak trong store
- RED: `tests/shared/hooks/attemptStreak.test.ts` dùng `useAppStore.getState().recordCapabilityAttempt` với attempt baseline có `attemptedAt` cố định: `currentDays` 1, `lastStudyDate` đúng ngày địa phương, `activeWeekDates` chứa ngày; hai lượt cùng ngày vẫn 1; lượt ngày liền sau 2; transfer với contract làm `qualifies` false vẫn 1.
- GREEN: `useAppStore.ts` trong `recordCapabilityAttempt`: cùng lệnh `set` cập nhật `dailyStreak: recordStudyDate(state.dailyStreak, new Date(attempt.attemptedAt))`. Không đổi chữ ký hàm công khai.
- Chứng minh: ac-8, ac-9, ac-10, ac-11. Chạy toàn bộ `tests/shared` và `tests/infrastructure` ngay sau slice để bắt test cũ.

### Slice 5: Today sau mission
- RED: `tests/features/today/streakAfterMission.test.tsx`: lưu một attempt qua store rồi render `TodayPage`, kỳ vọng "1 ngày liên tiếp", không còn "0 ngày liên tiếp".
- GREEN: không cần sửa UI nếu Slice 4 xong; nếu đỏ vì `useNow`, sửa test dùng fake timers, không sửa mã sản phẩm.
- Chứng minh: ac-12.

### Slice 6: nhắc backup
- RED: thêm ca vào `tests/app/ExportReminder.test.tsx` (file đã import `App`): có tiến độ, chưa xuất, điều hướng sang Cài đặt thì `queryByTestId('export-reminder')` null; ở Today và Tiến bộ thì có; từ Cài đặt về Today thì hiện lại.
- GREEN: `src/app/App.tsx` dòng 193: chỉ render `ExportReminder` khi `page !== 'settings'`.
- Chứng minh: ac-13, ac-14.

### Slice 7: nhãn retry
- RED: `tests/features/practice/task/retryOutputLabel.test.tsx`: dùng helper `tests/helpers/flow.ts` đi hết performance → tự đánh giá → retry cho bài viết A2 (`workplace-ask-for-help-a2`): ở tự đánh giá có "Output của bạn", không có "Bài lượt trước"; ở retry có "Bài lượt trước (đề khác)", không còn "Output của bạn". Thêm ca cấp component `LearnerOutput` với snapshot nói cho ac-17.
- Thêm RED (ac-19): ở retry có "Mẫu của đề lượt trước (để đối chiếu)" và không còn "Model để đối chiếu".
- GREEN: `LearnerOutput.tsx` thêm prop `label` (mặc định "Output của bạn"); `AttemptPhase.tsx` dòng 50 truyền `label="Bài lượt trước (đề khác)"`; hậu tố "· chỉ trong phiên này" giữ nguyên.
- GREEN thêm: `AttemptPhase.tsx` dòng 52 đổi nhãn khối mẫu thành "Mẫu của đề lượt trước (để đối chiếu)".
- Chứng minh: ac-15, ac-16, ac-17, ac-19.

### Slice 8: các luồng học tính ngày học
- RED: `tests/shared/hooks/studyActivityStreak.test.ts`: `recordInterviewMock` với một `InterviewMock` hợp lệ cho `currentDays` 1 và `activeWeekDates` chứa ngày địa phương (ac-20); `addStudyMinutes(2, now)` cho `activeWeekDates` chứa ngày đó, `addStudyMinutes(0, now)` thì không đổi (ac-22). `tests/app/quickSessionStreak.test.tsx`: render `App`, mở một phiên nhanh bài nói, mock `GuidedShadowing` để gọi `onComplete`, kỳ vọng `currentDays` 1 và Today hiện "1 ngày liên tiếp" (ac-21). `tests/features/today/streakConsistency.test.tsx`: sau `addStudyMinutes(12, now)` Today không hiện "0 ngày liên tiếp" cạnh "tuần này 12" (ac-22).
- GREEN: `useAppStore.ts`: `recordInterviewMock` và `addStudyMinutes` (khi phút lớn hơn 0) cập nhật `dailyStreak` bằng `recordStudyDate` trong cùng `set`; `App.tsx`: `onComplete` của `GuidedShadowing` gọi `recordDailyStudyActivity`. Không đổi `useStudyTimer`.
- Chạy toàn bộ `tests/shared`, `tests/infrastructure`, `tests/app` ngay sau lát này để bắt test cũ (tripwire `r-streak-hidden-test`).
- Chứng minh: ac-20, ac-21, ac-22.

### Slice 9: trình duyệt thật
- Tạo `e2e/_helpers.mjs` (dùng chung cả epic): `BASE` ("http://127.0.0.1:5183"); `watch(page)` gắn listener `console` (type error), `pageerror` và `response` (status từ 400, bỏ favicon) và trả về `assertClean()` ném lỗi liệt kê vấn đề; `shot(page, name)` ghi ảnh vào `.harnix/tmp/e2e/`; `runClock(page, ms)` gọi `page.clock.runFor` từng nhịp tối đa 2000 ms (không `fastForward`); `saveBaseline(page, text)` bấm nút lưu lượt đầu theo tên khớp cả "Lưu baseline" lẫn "Lưu lượt đầu (baseline)" để task C đổi nhãn mà không phải sửa kịch bản. `openQuickGroup(page)` mở `<details>` nhóm Phiên nhanh khi có và đang đóng (không làm gì khi không có), để task C thu gọn bố cục mà các kịch bản trước vẫn chạy.
- Kịch bản `e2e/weekly-goal.mjs`, `export default async ({ page }) => {...}`, cài `page.clock.install` trước khi mở trang, chờ theo điều kiện (`waitFor`, `expect`-kiểu poll), không sleep cố định: đường chính: Today có "tuần này 0/240 phút"; Cài đặt nhập 300 rồi Lưu; Today có "/300 phút"; bắt đầu mission, gõ bài, `saveBaseline`, quay lại Today thấy "1 ngày liên tiếp"; ở Cài đặt không có `export-reminder`, ở Today có; trong bài chạy `runClock` 120 giây rồi rời bài, Today có số phút lớn hơn 0. Biên: nhập 1200 hợp lệ và 1201 bị từ chối. Lỗi: nhập 29 hiện thông báo chứa "30" và "1200", mục tiêu vẫn 300. Chụp ảnh ở Today đầu và sau baseline. `assertClean()` cuối.
- Lệnh check: `harnix tool with-server --server "npm run dev -- --port 5183 --strictPort --host 127.0.0.1" --port 5183 -- harnix tool e2e-all --dir e2e --helpers _helpers --only weekly-goal`. Dev server không cần build. Lặp 3 lần trước khi tin; báo mức `full`, `partial` hay `code-only`.
- Chứng minh: ac-23.

### Slice 10: cổng cuối
- Chạy `npx vitest run tests/conventions` (kiểm cấu trúc, store selector, hygiene `.harnix`), rồi `npm run test`, `npm run lint`, `npx tsc -b`; mỗi lệnh cần exit 0 mới ghi evidence.
- Chứng minh: ac-18.

## Patterns to Mirror
- `src/infrastructure/storage/learnerPreferences.ts` (schema có mặc định, `loadLearnerPreferences`), `tests/infrastructure/storage/legacyKey.test.ts` (kiểu test storage).
- `tests/features/today/newcomerSrsLabel.test.tsx` (render `TodayPage` với `resetProgress`).
- `tests/app/ExportReminder.test.tsx` (đã có `withProgress`, `LAST_EXPORT_KEY`).

## NOT Building
- Không sửa lưu việc bấm "Để sau" của nhắc backup; không sửa `useStudyTimer`.
- Không backup/`weeklySummary`/story bank (task B); không gọn Today, tự kiểm rubric, định vị lần đầu, đổi nhãn (task C).
- Không thông báo đạt mục tiêu, không đồng bộ mục tiêu sang hub.
- Không sửa CHANGELOG và không đổi version (task C làm một lần cho cả epic, theo `docs/RELEASE.md` mục 10).

## Guardrails & Invariants
- Backup v7 và `ProgressEnvelopeSchema` không đổi; bản học cũ đọc `learnerPreferences` không có `weeklyGoalMinutes` vẫn chạy.
- Test cũ chỉ đổi khi đặc tả đổi, và chỉ ở: chuỗi "tuần này" (Slice 3). Không có thay đổi test cũ nào khác được phép; một test cũ khác đỏ là tripwire của `r-streak-hidden-test`.
- Không `useAppStore()` không selector; không comment chứa id tiêu chí.

## Verification Matrix
| Criterion | Check ID | Command | Scope |
|---|---|---|---|
| ac-1, ac-2 | chk-goal-pref | `npx vitest run tests/infrastructure/storage/weeklyGoalPreference.test.ts` | focused |
| ac-3, ac-4 | chk-goal-settings | `npx vitest run tests/features/settings/weeklyGoalSettings.test.tsx` | focused |
| ac-5, ac-6, ac-7 | chk-today-goal | `npx vitest run tests/features/today/weeklyGoalMinutes.test.tsx` | focused |
| ac-8, ac-9, ac-10, ac-11 | chk-attempt-streak | `npx vitest run tests/shared/hooks/attemptStreak.test.ts` | focused |
| ac-12 | chk-today-streak | `npx vitest run tests/features/today/streakAfterMission.test.tsx` | focused |
| ac-13, ac-14 | chk-export-reminder | `npx vitest run tests/app/ExportReminder.test.tsx` | focused |
| ac-15, ac-16, ac-17, ac-19 | chk-retry-label | `npx vitest run tests/features/practice/task/retryOutputLabel.test.tsx` | focused |
| ac-20, ac-21, ac-22 | chk-streak-flows | `npx vitest run tests/shared/hooks/studyActivityStreak.test.ts tests/app/quickSessionStreak.test.tsx tests/features/today/streakConsistency.test.tsx` | focused |
| ac-23 | chk-exercise-ui | `harnix tool with-server ... -- harnix tool e2e-all --dir e2e --helpers _helpers --only weekly-goal` | focused |
| ac-1 đến ac-23 | check-suite | `npm run test` | full |
| ac-18 | chk-lint | `npm run lint` | full |
| ac-18 | chk-typecheck | `npx tsc -b` | full |
