# Mục tiêu tuần và sửa nhỏ: phút/240, streak mission, nhắc backup, nhãn retry

- **ID:** 20261219-204910-weekly-goal-quick-fixes
- **Mode:** full
- **Epic:** 20261219-204909-weekly-goal-star-prep
- **Status:** completed/finishing
- **Created:** 2026-12-19 20:49:10 +07:00
- **Updated:** 2026-12-20 08:34:17 +07:00

**Verdict:** PASS — all acceptance criteria met or waived

## Summary

| Item | Progress | Details |
| --- | --- | --- |
| Acceptance criteria | 100% | 23/23 met or waived |
| Required checks | 100% | 13/13 passed |
| Residual risks | 7 | r-streak-hidden-test: medium, r-prefs-wipe: medium, r-time-flaky: low, r-e2e-environment: medium, r-e2e-clock: medium, r-streak-mock-test-weight: medium, r-e2e-note: low |

## Goal

Mục tiêu tuần và sửa nhỏ: phút/240, streak mission, nhắc backup, nhãn retry

## Non-goals

- Không đổi storageVersion, envelope hay backup; không đưa weeklyGoalMinutes vào backup
- Không đổi cách đếm phút (useStudyTimer) và streak của SRS, phản xạ, tài liệu riêng
- Không thêm thông báo đạt mục tiêu; không gợi ý bài theo mục tiêu (task B); không gọn Today (task C)
- Không đổi isExportOverdue, không ẩn nhắc backup trong flow tập trung
- Không sửa CHANGELOG và version (task C phát hành một lần)

## Relevant paths

- `e2e/_helpers.mjs`
- `e2e/weekly-goal.mjs`
- `src/app/App.tsx`
- `src/app/ExportReminder.tsx`
- `src/features/practice/task/AttemptPhase.tsx`
- `src/features/practice/task/FeedbackPhase.tsx`
- `src/features/practice/task/LearnerOutput.tsx`
- `src/features/settings/Settings.tsx`
- `src/features/today/TodayPage.tsx`
- `src/infrastructure/storage/learnerPreferences.ts`
- `src/shared/hooks/useAppStore.ts`

## Relevant specs

- `docs/ARCHITECTURE.md`
- `docs/PRODUCT.md`

## Artifacts

- [`prd.md`](./prd.md) — outcome, scope, acceptance criteria narrative.
- [`plan.md`](./plan.md) — implementation checklist and slices.

## Code impact

| File | Status | Changes |
| --- | --- | --- |
| `e2e/_helpers.mjs` | added | - |
| `e2e/weekly-goal.mjs` | added | - |
| `src/app/App.tsx` | modified | +6 / -2 |
| `src/features/practice/task/AttemptPhase.tsx` | modified | +2 / -2 |
| `src/features/practice/task/LearnerOutput.tsx` | modified | +2 / -2 |
| `src/features/settings/Settings.tsx` | modified | +3 / -0 |
| `src/features/settings/WeeklyGoalField.tsx` | added | - |
| `src/features/today/TodayPage.tsx` | modified | +1 / -1 |
| `src/infrastructure/storage/learnerPreferences.ts` | modified | +9 / -2 |
| `src/shared/hooks/useAppStore.ts` | modified | +7 / -3 |
| `tests/app/ExportReminder.test.tsx` | modified | +17 / -0 |
| `tests/app/quickSessionStreak.test.tsx` | added | - |
| `tests/features/practice/spoken/InterviewMockSession.test.tsx` | modified | +1 / -1 |
| `tests/features/practice/task/retryOutputLabel.test.tsx` | added | - |
| `tests/features/settings/weeklyGoalSettings.test.tsx` | added | - |
| `tests/features/today/streakAfterMission.test.tsx` | added | - |
| `tests/features/today/streakConsistency.test.tsx` | added | - |
| `tests/features/today/weeklyGoalMinutes.test.tsx` | added | - |
| `tests/infrastructure/storage/weeklyGoalPreference.test.ts` | added | - |
| `tests/shared/hooks/attemptStreak.test.ts` | added | - |
| `tests/shared/hooks/studyActivityStreak.test.ts` | added | - |

## Acceptance criteria

- [x] `ac-1` (met): Khi trình duyệt chưa lưu cấu hình người học, `loadLearnerPreferences()` trả `weeklyGoalMinutes` bằng 240.
- [x] `ac-2` (met): Khi `weeklyGoalMinutes` đã lưu không hợp lệ (chuỗi chữ, 0, số âm, số thập phân, lớn hơn 1200), `loadLearnerPreferences()` trả 240 cho trường đó và vẫn giữ nguyên `testedOutLevels` và `preferredTrack` đã lưu cùng chỗ.
- [x] `ac-3` (met): Trong Cài đặt, nhập 300 vào ô có nhãn "Mục tiêu học mỗi tuần (phút)" rồi bấm Lưu thì `loadLearnerPreferences().weeklyGoalMinutes` bằng 300 và ô vẫn hiện 300 sau khi mở lại Cài đặt.
- [x] `ac-4` (met): Trong Cài đặt, nhập giá trị không hợp lệ (rỗng, 29, 1201, 12.5, chữ) rồi bấm Lưu thì không lưu: hiện thông báo lỗi có chứa "30" và "1200" và preference giữ giá trị trước đó.
- [x] `ac-5` (met): Với dữ liệu mới, phần tử `data-testid="study-minutes"` trên Today chứa đúng cụm "tuần này 0/240 phút".
- [x] `ac-6` (met): Sau khi store ghi 95 phút học trong tuần hiện tại, phần tử `study-minutes` trên Today chứa "95/240 phút".
- [x] `ac-7` (met): Sau khi đặt mục tiêu tuần là 300, phần tử `study-minutes` chứa "/300 phút" và không còn chứa "/240".
- [x] `ac-8` (met): Sau khi `recordCapabilityAttempt` lưu một lượt baseline, `dailyStreak.currentDays` bằng 1, `lastStudyDate` bằng ngày địa phương của `attemptedAt` và `activeWeekDates` chứa ngày đó.
- [x] `ac-9` (met): Hai lượt luyện lưu trong cùng một ngày địa phương giữ `dailyStreak.currentDays` bằng 1.
- [x] `ac-10` (met): Một lượt luyện lưu vào ngày địa phương liền sau lượt trước làm `dailyStreak.currentDays` bằng 2.
- [x] `ac-11` (met): Một lượt transfer không đạt (`assessment.qualifies` là false) vẫn được tính là ngày học: `dailyStreak.currentDays` bằng 1 sau khi lưu.
- [x] `ac-12` (met): Sau khi lưu một lượt luyện, Today hiển thị chuỗi "1 ngày liên tiếp" thay cho "0 ngày liên tiếp".
- [x] `ac-13` (met): Khi App đang ở trang Cài đặt, có tiến độ và chưa từng xuất backup, phần tử `data-testid="export-reminder"` không có trong DOM.
- [x] `ac-14` (met): Với cùng điều kiện (có tiến độ, chưa từng xuất), `export-reminder` vẫn hiển thị ở Today và ở Tiến bộ, và hiện lại khi người học từ Cài đặt quay về Today.
- [x] `ac-15` (met): Ở bước retry của bài viết, khối bài cũ của người học có nhãn "Bài lượt trước (đề khác)" và trang không còn chữ "Output của bạn".
- [x] `ac-16` (met): Ở bước tự đánh giá (FeedbackPhase), khối bài của người học vẫn có nhãn "Output của bạn" và không có chữ "Bài lượt trước".
- [x] `ac-17` (met): Với bài nói ở bước retry, khối bản ghi cũ cũng có nhãn "Bài lượt trước (đề khác)".
- [x] `ac-18` (met): Sau khi hoàn tất, `npm run test`, `npm run lint` và `npx tsc -b` đều kết thúc với exit code 0, và mọi thay đổi ở test cũ nằm trong danh sách thay đổi theo đặc tả của plan.md.
- [x] `ac-19` (met): Ở bước retry của bài viết, khối mẫu đối chiếu của đề lượt trước có nhãn "Mẫu của đề lượt trước (để đối chiếu)" và trang không còn chữ "Model để đối chiếu".
- [x] `ac-20` (met): Sau khi `recordInterviewMock` lưu một lượt Mock T7, `dailyStreak.currentDays` bằng 1 và `activeWeekDates` chứa ngày địa phương của lượt đó.
- [x] `ac-21` (met): Khi người học hoàn thành một phiên nhanh (bài nói qua `GuidedShadowing` mở từ Today) trong `App`, `dailyStreak.currentDays` bằng 1 và Today hiện "1 ngày liên tiếp" khi quay lại.
- [x] `ac-22` (met): Mỗi lần `addStudyMinutes` ghi số phút lớn hơn 0, `activeWeekDates` chứa ngày địa phương của lần ghi; Today không còn hiện đồng thời "tuần này {n} phút" với n lớn hơn 0 và "0 ngày liên tiếp".
- [x] `ac-23` (met): Chạy thật trên trình duyệt (cổng 5183, localStorage trống): Today hiện "tuần này 0/240 phút"; đặt mục tiêu 300 ở Cài đặt rồi Today hiện "/300 phút"; nhập 29 bị từ chối với thông báo chứa "30" và "1200" và mục tiêu vẫn 300; lưu một lượt baseline thì Today hiện "1 ngày liên tiếp", nhắc backup không hiện ở Cài đặt nhưng hiện ở Today; sau 2 phút mô phỏng (`page.clock.runFor`, mỗi nhịp 2 giây) trong bài Today hiện số phút lớn hơn 0; suốt luồng không có `console.error`, không có `pageerror` và không có response 4xx hay 5xx.

## Required checks

- [x] `check-suite` (full): Toàn bộ test của dự án phải xanh — pass (2026-12-20 08:32:14 +07:00)
- [x] `chk-goal-pref` (focused): Test thất bại viết trước cho preference mục tiêu tuần (mặc định, giá trị hỏng, giữ trường khác) — pass (2026-12-20 08:32:51 +07:00)
- [x] `chk-goal-settings` (focused): Test ô mục tiêu tuần trong Cài đặt: lưu hợp lệ và từ chối không hợp lệ — pass (2026-12-20 08:12:48 +07:00)
- [x] `chk-today-goal` (focused): Test Today hiện phút tuần trên mục tiêu (240 mặc định, 95/240, đổi 300) — pass (2026-12-20 08:13:45 +07:00)
- [x] `chk-attempt-streak` (focused): Test store: lượt luyện được tính vào chuỗi ngày (một ngày, hai ngày liền, lượt không đạt) — pass (2026-12-20 08:33:14 +07:00)
- [x] `chk-today-streak` (focused): Test Today hiện 1 ngày liên tiếp sau khi lưu một lượt luyện — pass (2026-12-20 08:33:28 +07:00)
- [x] `chk-export-reminder` (focused): Test nhắc backup ẩn ở Cài đặt và còn ở các trang khác — pass (2026-12-20 08:33:38 +07:00)
- [x] `chk-retry-label` (focused): Test nhãn khối bài cũ ở retry (viết, nói) và ở tự đánh giá — pass (2026-12-20 08:18:38 +07:00)
- [x] `chk-lint` (full): Lint chỉ đọc (oxlint) từ verify-plan — pass (2026-12-20 08:33:54 +07:00)
- [x] `chk-typecheck` (full): Typecheck (tsc -b, noEmit) vì vitest không kiểm kiểu; không nằm trong verify-plan — pass (2026-12-20 08:28:36 +07:00)
- [x] `chk-conventions` (focused): Test quy ước dự án (store selector, hygiene, cấu trúc file) chạy hẹp trước khi chạy cả bộ — pass (2026-12-20 08:22:45 +07:00)
- [x] `chk-streak-flows` (focused): Mọi luồng học (mission, phiên nhanh, Mock T7, thời gian học) đều tính ngày học và Today nhất quán — pass (2026-12-20 08:33:53 +07:00)
- [x] `chk-exercise-ui` (focused): Chạy thật trên trình duyệt (with-server cổng 5183 và e2e-all, script weekly-goal): luồng chính, một biên, một lỗi, không console.error, pageerror hay 4xx/5xx — pass (2026-12-20 08:21:42 +07:00)

## Decisions

- **d-scope-verified** — Phạm vi task A chỉ gồm E1, E4, E6, E7 đã được xác minh trong mã (TodayPage.tsx dòng 293-295, SrsReviewSession/FluencyDrillSession/CustomMaterialSession là nơi duy nhất gọi recordDailyStudyActivity, App.tsx:193 render ExportReminder không theo trang, LearnerOutput.tsx:7 dùng chung cho retry và FeedbackPhase).
  - _Why:_ Nguyên nhân người dùng nêu chưa kiểm chứng nên mỗi mục được đối chiếu với mã trước khi thành tiêu chí.
- **d-goal-in-prefs** — weeklyGoalMinutes nằm trong learnerPreferences (khóa localStorage riêng, không nằm trong envelope hay backup), mặc định 240, khoảng 30 đến 1200 phút, số nguyên; dùng .catch(240) riêng cho trường này.
  - _Why:_ loadLearnerPreferences trả toàn bộ mặc định khi safeParse lỗi; .catch từng trường tránh một giá trị hỏng xóa testedOutLevels và preferredTrack. Không đụng backup nên không cần migration.
- **d-streak-in-store** — Streak được ghi trong recordCapabilityAttempt của store (một chỗ), dùng ngày địa phương của attemptedAt; mọi lượt đã lưu (kể cả baseline và transfer chưa đạt) đều tính là ngày học.
  - _Why:_ Mission thật sự là học thật (đồng hồ phút đã chạy trong flow tập trung), một chỗ ghi tránh bỏ sót đường vào mới; lượt không đạt vẫn là một ngày có luyện.
- **d-reminder-by-page** — App chỉ render ExportReminder khi trang hiện tại khác Cài đặt; không đổi quy tắc isExportOverdue và không ẩn trong flow tập trung.
  - _Why:_ Cài đặt đã có nút xuất và dòng Lần xuất cuối nên banner thừa ở đó; giữ nguyên phần còn lại để không phát sinh thay đổi ngoài yêu cầu.
- **d-retry-label** — LearnerOutput nhận prop nhãn; retry dùng "Bài lượt trước (đề khác)", FeedbackPhase và InteractionPhase giữ "Output của bạn".
  - _Why:_ Chỉ retry hiển thị bài của lượt trước với dữ kiện practiceContexts.retry khác (mọi bài trong content/missions có performanceTask đều khai báo retry context riêng).
- **d-release** — Task A không tăng version và không sửa CHANGELOG; task C (cuối epic) viết một entry 2.2.0 gom cả ba task.
  - _Why:_ docs/RELEASE.md mục 10: task giữa epic không tự phát hành, task cuối tăng version một lần; check:changelog đòi heading mới nhất khớp package.json nên không dùng bản dev-pre-release.
- **d-streak-all-flows** — Mọi luồng học tính ngày học: mission qua `recordCapabilityAttempt` (đã có từ Slice 4), phiên nhanh qua `onComplete` của `GuidedShadowing` trong `App.tsx` gọi `recordDailyStudyActivity`, Mock T7 qua `recordInterviewMock` cập nhật `dailyStreak` cùng lệnh `set`, và `addStudyMinutes` với phút lớn hơn 0 cũng ghi ngày học.
  - _Why:_ Vòng 2 quan sát Today hiện "tuần này 12 phút" cạnh "0 ngày liên tiếp"; mã cho thấy chỉ SRS, phản xạ và tài liệu riêng gọi `recordDailyStudyActivity`. Lấy thời gian học thật làm nguồn chung giữ hai số nhất quán cho mọi luồng sau này.
- **d-reminder-session-dismiss** — "Để sau" của nhắc backup tiếp tục chỉ có hiệu lực trong phiên (state cục bộ); task này không lưu việc bỏ qua vào localStorage.
  - _Why:_ Vòng 2 chỉ quan sát hành vi này, chưa yêu cầu đổi; lưu việc bỏ qua cần khóa mới và quyết định riêng. Ghi nhận để người dùng quyết định sau.
- **d-e2e-convention** — Thư mục `e2e/` ở gốc repo chứa `_helpers.mjs` (watch, assertClean, shot, runClock, mở trang) và mỗi task một kịch bản `.mjs`; check chạy `harnix tool with-server` bọc `harnix tool e2e-all --dir e2e --helpers _helpers --only <tên>` trên cổng 5183 với `--host 127.0.0.1`. `watch` bắt `console.error`, `pageerror`, response 4xx và 5xx (bỏ favicon) và `assertClean` ném lỗi. Giả lập thời gian chỉ bằng `page.clock.install` rồi `page.clock.runFor` từng nhịp tối đa 2000 ms, không `fastForward`. Ảnh ghi vào `.harnix/tmp/e2e/` (bị ignore).
  - _Why:_ Bộ đếm thời gian học giới hạn mỗi nhịp 2 giây nên nhảy thời gian một lần sẽ không cộng phút; Vite không nghe IPv4 nếu thiếu `--host` nên with-server báo server-timeout.
- **d-test-change-log** — Test cũ thay đổi theo đặc tả: tests/features/practice/spoken/InterviewMockSession.test.tsx (chuỗi kỳ vọng của study-minutes đổi thành 'tuần này 25/240 phút · 7 ngày gần nhất 25 phút', thuộc Slice 3); tests/app/ExportReminder.test.tsx chỉ thêm một ca mới (Slice 6). Không test cũ nào khác đổi.
  - _Why:_ Khai báo để thay đổi test không bị đọc thành nới lỏng kỳ vọng hành vi.

## Residual risks

- **r-streak-hidden-test** (medium) — Premortem: thêm ghi streak vào recordCapabilityAttempt làm vỡ test cũ giả định dailyStreak bằng 0 hoặc thay đổi snapshot store. Tripwire: tests/shared/hooks/useAppStore.test.ts, tests/domain/capabilityIds.test.ts hoặc test attempt đỏ ngay sau khi sửa store. Mitigation: viết test attemptStreak.test.ts trước, chạy toàn bộ tests/shared và tests/infrastructure trước khi sang UI. Stop: quá 3 test cũ đỏ vì cùng một lý do thì dừng, replan thay vì sửa test cũ.
- **r-prefs-wipe** (medium) — Premortem: thêm trường vào LearnerPreferencesSchema làm mất testedOutLevels hoặc preferredTrack của người đang dùng. Tripwire: test ac-2 đỏ hoặc Settings.test.tsx đổi kết quả. Mitigation: .catch riêng cho trường mới, test dữ liệu hỏng chung với dữ liệu hợp lệ khác. Stop: loadLearnerPreferences trả mặc định toàn bộ với dữ liệu có một trường hợp lệ thì dừng.
- **r-time-flaky** (low) — Premortem: test streak và phút tuần phụ thuộc đồng hồ nên chập chờn quanh nửa đêm hoặc Chủ nhật. Tripwire: test đỏ ngẫu nhiên khi chạy lặp. Mitigation: dùng vi.useFakeTimers với ngày cố định giữa tuần và truyền Date vào store. Stop: một lần đỏ không tái lập thì chạy lặp 10 lần trước khi tiếp tục.
- **r-e2e-environment** (medium) — Premortem: check chạy trình duyệt thật phụ thuộc Chrome hoặc Edge và Playwright của Harnix. Tripwire: e2e-all báo không mở được trình duyệt hoặc with-server báo server-timeout. Mitigation: kiểm `harnix tool browser text` trước; ghi mức `partial` hoặc `code-only` trong báo cáo, không coi là pass. Stop: không có trình duyệt thì dừng và hỏi người dùng.
- **r-e2e-clock** (medium) — Premortem: `page.clock.install` làm Date và timer giả khiến kịch bản treo hoặc phút không cộng. Tripwire: phút vẫn 0 sau 2 phút mô phỏng. Mitigation: dùng `runFor` từng nhịp 2000 ms, chờ điều kiện sau mỗi nhịp, rời bài rồi kiểm Today. Stop: hai lần cùng kết quả thì dừng, ghi `partial` và replan.
- **r-streak-mock-test-weight** (medium) — Premortem: kiểm Mock T7 và phiên nhanh qua `App` cần mock micro và nhịp bài nói nên test nặng hoặc flaky. Tripwire: test mất quá nửa phút hoặc lệch giữa các lần chạy. Mitigation: kiểm `recordInterviewMock` ở cấp store; phiên nhanh kiểm bằng cách gọi `onComplete` của `GuidedShadowing` đã mock. Stop: không mock được thì hạ ac-21 xuống cấp store và báo.
- **r-e2e-note** (low) — Check exercise chạy mức full (Chrome/Edge thật, Vite dev cổng 5183, phiên tạm); RED xác nhận bằng cách tạm bỏ thay đổi src thì kịch bản đỏ; 3/3 lần xanh. Chưa kiểm thủ công trên Safari/Firefox.

## Evidence

- skipped (2026-12-19 22:34:31 +07:00): Task contract revised at persisted replan: Vòng dùng thử 2: E4 xác nhận một phần (chuỗi ngày vẫn 0 sau mission, phiên nhanh và Mock T7 không tăng chuỗi, Today hiện 12 phút nhưng 0 ngày), E7 còn nhãn Model đề cũ; thêm check chạy thật trên trình duyệt. Gộp một lượt replan.
- `chk-goal-pref` — pass (2026-12-20 08:32:51 +07:00): npx vitest run tests/infrastructure/storage/weeklyGoalPreference.test.ts — exit 0 _(1 earlier rerun not shown; see task.json for full history)_
- `chk-goal-settings` — pass (2026-12-20 08:12:48 +07:00): npx vitest run tests/features/settings/weeklyGoalSettings.test.tsx — exit 0
- `chk-today-goal` — pass (2026-12-20 08:13:45 +07:00): npx vitest run tests/features/today/weeklyGoalMinutes.test.tsx — exit 0
- `chk-attempt-streak` — pass (2026-12-20 08:33:14 +07:00): npx vitest run tests/shared/hooks/attemptStreak.test.ts — exit 0 _(1 earlier rerun not shown; see task.json for full history)_
- `chk-today-streak` — pass (2026-12-20 08:33:28 +07:00): npx vitest run tests/features/today/streakAfterMission.test.tsx — exit 0 _(1 earlier rerun not shown; see task.json for full history)_
- `chk-export-reminder` — pass (2026-12-20 08:33:38 +07:00): npx vitest run tests/app/ExportReminder.test.tsx — exit 0 _(1 earlier rerun not shown; see task.json for full history)_
- `chk-retry-label` — pass (2026-12-20 08:18:38 +07:00): npx vitest run tests/features/practice/task/retryOutputLabel.test.tsx — exit 0
- `chk-streak-flows` — pass (2026-12-20 08:33:53 +07:00): npx vitest run tests/shared/hooks/studyActivityStreak.test.ts tests/app/quickSessionStreak.test.tsx tests/features/today/streakConsistency.test.tsx — exit 0 _(1 earlier rerun not shown; see task.json for full history)_
- `chk-exercise-ui` — pass (2026-12-20 08:21:42 +07:00): harnix tool with-server --server npm run dev -- --port 5183 --strictPort --host 127.0.0.1 --port 5183 -- harnix tool e2e-all --dir e2e --helpers _helpers --only weekly-goal — exit 0
- `chk-conventions` — pass (2026-12-20 08:22:45 +07:00): npx vitest run tests/conventions — exit 0
- `chk-lint` — pass (2026-12-20 08:33:54 +07:00): npm lint — exit 0 _(1 earlier rerun not shown; see task.json for full history)_
- `chk-typecheck` — pass (2026-12-20 08:28:36 +07:00): npx tsc -b — exit 0 _(1 earlier rerun not shown; see task.json for full history)_
- `check-suite` — pass (2026-12-20 08:32:14 +07:00): npm test — exit 0
