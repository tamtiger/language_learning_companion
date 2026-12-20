# Gợi ý chấm, lỗi nhập backup, ô chọn chủ đề và nhãn Cài đặt dễ hiểu

- **ID:** 20261219-223129-coach-import-labels-polish
- **Mode:** full
- **Epic:** 20261219-204909-weekly-goal-star-prep
- **Status:** completed/finishing
- **Created:** 2026-12-19 22:31:29 +07:00
- **Updated:** 2026-12-20 09:25:27 +07:00

**Verdict:** PASS — all acceptance criteria met or waived

## Summary

| Item | Progress | Details |
| --- | --- | --- |
| Acceptance criteria | 100% | 12/12 met or waived |
| Required checks | 100% | 9/9 passed |
| Residual risks | 3 | r-coach-concept-false-positive: medium, r-settings-file-size: low, r-e2e-environment: medium |

## Goal

Sửa gợi ý chấm cục bộ so khớp sai theo nhãn, bỏ câu tự thêm vào bản viết lại, đổi lỗi nhập backup sang tiếng Việt, gom ô chọn chủ đề Phản xạ theo loại bài và làm nhãn Cài đặt ngôn ngữ dễ hiểu

## Relevant paths

- `e2e/_helpers.mjs`
- `e2e/import-labels.mjs`
- `src/domain/learning/aiCoachFeedback.ts`
- `src/features/practice/fluency/FluencyDrillSession.tsx`
- `src/features/settings/LanguageSettings.tsx`
- `src/features/settings/Settings.tsx`
- `src/features/settings/backupErrorMessages.ts`

## Artifacts

- [`prd.md`](./prd.md) — outcome, scope, acceptance criteria narrative.
- [`plan.md`](./plan.md) — implementation checklist and slices.

## Code impact

| File | Status | Changes |
| --- | --- | --- |
| `docs/ARCHITECTURE.md` | modified | +2 / -0 |
| `docs/PRODUCT.md` | modified | +2 / -1 |
| `e2e/_helpers.mjs` | added | - |
| `e2e/import-labels.mjs` | added | - |
| `e2e/star-story.mjs` | added | - |
| `e2e/weekly-goal.mjs` | added | - |
| `src/app/App.tsx` | modified | +6 / -2 |
| `src/domain/learning/aiCoachFeedback.ts` | modified | +21 / -5 |
| `src/domain/learning/weeklyGoal.ts` | added | - |
| `src/domain/progress/srs.ts` | modified | +5 / -0 |
| `src/domain/progress/starStories.ts` | added | - |
| `src/domain/progress/weeklySummary.ts` | added | - |
| `src/features/practice/fluency/FluencyDrillSession.tsx` | modified | +4 / -5 |
| `src/features/practice/fluency/PromptGroupOptions.tsx` | added | - |
| `src/features/practice/fluency/promptGroups.ts` | added | - |
| `src/features/practice/task/AttemptPhase.tsx` | modified | +2 / -2 |
| `src/features/practice/task/LearnerOutput.tsx` | modified | +2 / -2 |
| `src/features/progress/ProgressPage.tsx` | modified | +2 / -0 |
| `src/features/progress/WeekBlock.tsx` | added | - |
| `src/features/settings/LanguageSettings.tsx` | added | - |
| `src/features/settings/Settings.tsx` | modified | +16 / -58 |
| `src/features/settings/WeeklyGoalField.tsx` | added | - |
| `src/features/settings/backupErrorMessages.ts` | added | - |
| `src/features/today/StoryBankPanel.tsx` | added | - |
| `src/features/today/TodayPage.tsx` | modified | +8 / -3 |
| `src/features/today/WeeklyFocusCard.tsx` | added | - |
| `src/infrastructure/storage/learnerPreferences.ts` | modified | +14 / -3 |
| `src/infrastructure/storage/progressStorage.ts` | modified | +21 / -5 |
| `src/infrastructure/storage/starStoryText.ts` | added | - |
| `src/shared/hooks/useAppStore.ts` | modified | +61 / -7 |
| `tests/app/ExportReminder.test.tsx` | modified | +17 / -0 |
| `tests/app/quickSessionStreak.test.tsx` | added | - |
| `tests/conventions/privacyDocs.test.ts` | added | - |
| `tests/domain/learning/aiCoachMatching.test.ts` | added | - |
| `tests/domain/learning/weeklyGoal.test.ts` | added | - |
| `tests/domain/progress/weeklySummary.test.ts` | added | - |
| `tests/features/practice/fluency/promptGroups.test.tsx` | added | - |
| `tests/features/practice/spoken/InterviewMockSession.test.tsx` | modified | +1 / -1 |
| `tests/features/practice/spoken/interviewMockStoryHint.test.tsx` | added | - |
| `tests/features/practice/task/retryOutputLabel.test.tsx` | added | - |
| `tests/features/progress/weekBlock.test.tsx` | added | - |
| `tests/features/settings/backupErrorMessages.test.tsx` | added | - |
| `tests/features/settings/languageLabels.test.tsx` | added | - |
| `tests/features/settings/weeklyGoalSettings.test.tsx` | added | - |
| `tests/features/settings/weeklySummarySettings.test.tsx` | added | - |
| `tests/features/today/storyBankPanel.test.tsx` | added | - |
| `tests/features/today/streakAfterMission.test.tsx` | added | - |
| `tests/features/today/streakConsistency.test.tsx` | added | - |
| `tests/features/today/weeklyFocus.test.tsx` | added | - |
| `tests/features/today/weeklyGoalMinutes.test.tsx` | added | - |

_(9 more files not shown)_

## Acceptance criteria

- [x] `ac-1` (met): Với bài viết A2 hỏi đồng nghiệp (`requiredElements`: "problem", "what I tried", "one question") và bản nháp "Hello Mai, my build fails because the config file is missing. The error says app/config.json was not found. I ran npm install and npm start again, but nothing changed. Where can I find a template for the config file?", `buildOfflineCoachFeedback(...).goalAssessment` bắt đầu bằng "Đã phủ 3/3" dù bản nháp không chứa nguyên văn các chữ "problem", "tried" hay "question".
- [x] `ac-2` (met): Với cùng bài, bản nháp "My build fails because app/config.json is missing." (không có dấu hỏi, không nêu việc đã thử) cho `goalAssessment` chứa "Đã chạm 1/3" và liệt kê "what I tried" và "one question" trong phần cần bổ sung.
- [x] `ac-3` (met): Phần tử yêu cầu không thuộc ba khái niệm trên (ví dụ "deadline") vẫn được so khớp theo chữ như trước: bản nháp có chữ "deadline" tính là phủ, bản nháp không có tính là thiếu; test cũ `tests/domain/learning/aiCoachFeedback.test.ts` giữ nguyên và vẫn xanh.
- [x] `ac-4` (met): `personalizedRewrite` của gợi ý cục bộ chỉ gồm nội dung của người học sau khi sửa lỗi theo quy tắc và không còn chứa câu "Next, I will keep the team updated"; với bản nháp "Yesterday I fix the login bug" kết quả bằng "Yesterday I resolved the login bug.".
- [x] `ac-5` (met): Trong Cài đặt, chọn file không phải JSON hiện thông báo tiếng Việt chứa "không phải JSON hợp lệ" và không chứa "Unexpected token"; dữ liệu hiện tại giữ nguyên.
- [x] `ac-6` (met): Trong Cài đặt, chọn backup có `storageVersion` không được hỗ trợ (ví dụ 2) hiện thông báo tiếng Việt nêu đúng số phiên bản đó và không chứa "Unsupported storage version".
- [x] `ac-7` (met): Trong Cài đặt, chọn backup có khóa lạ (`foo`) hoặc sai kiểu (`weeklySummary.studyMinutes` là chữ) hiện thông báo tiếng Việt nêu tên khóa hoặc đường dẫn đó và không chứa "Unrecognized key", "Expected" hay "Required"; dữ liệu hiện tại giữ nguyên.
- [x] `ac-8` (met): Ô "Chọn chủ đề luyện phản xạ" gom lựa chọn bằng `<optgroup>`: nhóm "Bài nói có luyện cụm" chứa đúng các chủ đề của bài nói có `learningLoop`, nhóm "Bài khác (luyện theo cụm ngôn ngữ)" chứa phần còn lại; tổng số `<option>` bằng `buildFluencyPrompts(lessons).length`; chọn một mục ở nhóm thứ hai vẫn đổi chủ đề đang luyện.
- [x] `ac-9` (met): Trong Cài đặt, nhãn nhìn thấy của hai ô ngôn ngữ là "Ngôn ngữ đang học" và "Ngôn ngữ hướng dẫn", không còn chứa chuỗi "targetLanguage" hay "nativeLanguage".
- [x] `ac-10` (met): Trong ô "Ngôn ngữ đang học", mọi ngôn ngữ ngoài tiếng Anh có hậu tố "(chưa có bài học)" và thuộc tính `disabled`, tiếng Anh chọn được; khi preference đã lưu khác tiếng Anh thì mục đó vẫn hiển thị là đang chọn và preference không bị đổi.
- [x] `ac-11` (met): Chạy thật trên trình duyệt (cổng 5183, localStorage trống): Cài đặt không còn chữ "targetLanguage" và "nativeLanguage"; chọn file không phải JSON hiện lỗi tiếng Việt không có "Unexpected token"; chọn backup có khóa lạ hiện lỗi nêu tên khóa; ô chọn chủ đề Phản xạ có `<optgroup>`; suốt luồng không có `console.error`, không có `pageerror` và không có response 4xx hay 5xx.
- [x] `ac-12` (met): Sau khi hoàn tất, `npx vitest run tests/conventions`, `npm run test`, `npm run lint` và `npx tsc -b` đều kết thúc với exit code 0, và không có test cũ nào bị đổi.

## Required checks

- [x] `check-suite` (full): Toàn bộ test của dự án phải xanh — pass (2026-12-20 09:25:01 +07:00)
- [x] `chk-coach-feedback` (focused): Gợi ý chấm cục bộ so khớp theo khái niệm và bản viết lại không thêm câu — pass (2026-12-20 09:06:53 +07:00)
- [x] `chk-backup-errors` (focused): Lỗi nhập backup hiển thị tiếng Việt, nêu tên khóa — pass (2026-12-20 09:11:01 +07:00)
- [x] `chk-fluency-groups` (focused): Ô chọn chủ đề Phản xạ gom theo optgroup — pass (2026-12-20 09:21:58 +07:00)
- [x] `chk-language-labels` (focused): Nhãn và lựa chọn ngôn ngữ trong Cài đặt — pass (2026-12-20 09:10:11 +07:00)
- [x] `chk-exercise-ui` (focused): Chạy thật trên trình duyệt (with-server cổng 5183 và e2e-all, script import-labels): luồng chính, một biên, một lỗi, không console.error, pageerror hay 4xx/5xx — pass (2026-12-20 09:21:44 +07:00)
- [x] `chk-conventions` (focused): Test quy ước dự án (store selector, hygiene, cấu trúc file) chạy hẹp trước khi chạy cả bộ — pass (2026-12-20 09:21:51 +07:00)
- [x] `chk-lint` (full): Lint chỉ đọc (oxlint) từ verify-plan — pass (2026-12-20 09:25:02 +07:00)
- [x] `chk-typecheck` (full): Typecheck (tsc -b, noEmit) vì vitest không kiểm kiểu — pass (2026-12-20 09:25:11 +07:00)

## Decisions

- **d-scope-verified** — Phạm vi member D sau khi đối chiếu mã vòng dùng thử 2: N1 đúng (`aiCoachFeedback.ts` dòng 124-127 so khớp chữ trong nhãn requiredElements với bản nháp, nên "what I tried" và "one question" không bao giờ khớp văn bản tự nhiên); N2 đúng (dòng 68 luôn nối câu "Next, I will keep the team updated…"); N3 đúng (`Settings.tsx` dòng 90 nối nguyên `result.error` của zod); N6 đúng (`FluencyDrillSession.tsx` liệt kê mọi bài có performanceTask trong một ô chọn); N8 đúng (`Settings.tsx` dòng 295-330 hiện `(targetLanguage)` và `(nativeLanguage)`, ô ngôn ngữ đang học liệt kê toàn bộ LANGUAGE_PROFILES).
  - _Why:_ Chỉ đưa vào tiêu chí điều đã đọc thấy trong mã.
- **d-coach-concepts** — So khớp phần tử yêu cầu theo khái niệm: bảng gợi ý chữ cho ba khái niệm của bài hỏi đồng nghiệp (vấn đề: error, fail, missing, not found, issue, bug, problem; việc đã thử: tried, ran, restarted, again, checked; câu hỏi: có dấu "?" hoặc cụm can/could you, where can I) và phần tử khác so theo chữ như cũ.
  - _Why:_ Giữ hành vi cũ cho mọi phần tử chưa có khái niệm, chỉ sửa chỗ so khớp nhãn sai.
- **d-rewrite-no-invention** — Bản viết lại cục bộ không thêm câu mới; chỉ sửa theo quy tắc và thêm dấu chấm cuối nếu thiếu.
  - _Why:_ Mô tả giao diện là "bản viết lại từ ý của bạn", nên không được thêm ý người học chưa nói.
- **d-error-layer** — Việt hóa lỗi nhập ở tầng giao diện bằng hàm thuần `describeBackupError` trong `src/features/settings/backupErrorMessages.ts`; `parseBackup` và chuỗi lỗi gốc của lớp lưu trữ giữ nguyên (tiêu chí của task B vẫn kiểm đường dẫn `weeklySummary` ở lớp lưu trữ).
  - _Why:_ Không đụng lớp lưu trữ và không phá test của B; vẫn nêu tên khóa để người học biết sai ở đâu.
- **d-language-options** — Ngôn ngữ ngoài tiếng Anh trong ô "Ngôn ngữ đang học" bị `disabled` kèm "(chưa có bài học)" thay vì bị xóa; ô "Ngôn ngữ hướng dẫn" giữ nguyên (chỉ bỏ tên trường kỹ thuật).
  - _Why:_ Giữ tương thích dữ liệu đã lưu và cấu hình đa ngôn ngữ trong mã, nhưng không mời người học chọn thứ chưa có nội dung. Là quyết định sản phẩm nhỏ, đảo ngược được.
- **d-fluency-groups** — Ô chọn chủ đề Phản xạ chỉ đổi cách trình bày (optgroup); `buildFluencyPrompts` và thứ tự prompt không đổi.
  - _Why:_ Tránh phá `tests/domain/learning/fluency.test.ts` và dữ liệu phiên.
- **d-no-release** — Member D không đổi version và không sửa CHANGELOG; task C (member cuối) phát hành 2.2.0 một lần và gom thay đổi của A, B, D, C.
  - _Why:_ docs/RELEASE.md: một lần phát hành mỗi epic.

## Residual risks

- **r-coach-concept-false-positive** (medium) — Premortem: bảng khái niệm làm bản nháp thiếu ý vẫn được tính phủ (ví dụ "again" xuất hiện trong câu không nói việc đã thử). Tripwire: ac-2 đỏ hoặc phản hồi dùng thử báo 3/3 cho bản nháp thiếu. Mitigation: bảng chữ gợi ý hẹp, test có ca thiếu từng ý. Stop: hai ca thiếu ý bị tính phủ thì thu hẹp bảng.
- **r-settings-file-size** (low) — Premortem: Settings.tsx vượt giới hạn dòng khi thêm thông báo lỗi và nhãn. Tripwire: tests/conventions đỏ về cỡ file. Mitigation: tách `LanguageSettings.tsx` và `backupErrorMessages.ts`. Stop: vẫn vượt thì tách thêm, không nới giới hạn.
- **r-e2e-environment** (medium) — Premortem: check chạy trình duyệt thật phụ thuộc Chrome hoặc Edge và Playwright của Harnix trên máy. Tripwire: e2e-all báo không mở được trình duyệt. Mitigation: ghi mức `partial` hoặc `code-only` trong báo cáo, không coi là pass. Stop: không có trình duyệt thì dừng và hỏi người dùng.

## Evidence

- `chk-coach-feedback` — pass (2026-12-20 09:06:53 +07:00): npx vitest run tests/domain/learning/aiCoachMatching.test.ts tests/domain/learning/aiCoachFeedback.test.ts — exit 0
- `chk-backup-errors` — pass (2026-12-20 09:11:01 +07:00): npx vitest run tests/features/settings/backupErrorMessages.test.tsx — exit 0 _(1 earlier rerun not shown; see task.json for full history)_
- `chk-fluency-groups` — pass (2026-12-20 09:21:58 +07:00): npx vitest run tests/features/practice/fluency/promptGroups.test.tsx — exit 0 _(2 earlier reruns not shown; see task.json for full history)_
- `chk-language-labels` — pass (2026-12-20 09:10:11 +07:00): npx vitest run tests/features/settings/languageLabels.test.tsx — exit 0
- `chk-exercise-ui` — pass (2026-12-20 09:21:44 +07:00): harnix tool with-server --server npm run dev -- --port 5183 --strictPort --host 127.0.0.1 --port 5183 -- harnix tool e2e-all --dir e2e --helpers _helpers --only import-labels — exit 0 _(3 earlier reruns not shown; see task.json for full history)_
- `chk-conventions` — pass (2026-12-20 09:21:51 +07:00): npx vitest run tests/conventions — exit 0 _(3 earlier reruns not shown; see task.json for full history)_
- `check-suite` — pass (2026-12-20 09:25:01 +07:00): npm test — exit 0 _(2 earlier reruns not shown; see task.json for full history)_
- `chk-lint` — pass (2026-12-20 09:25:02 +07:00): npm lint — exit 0
- `chk-typecheck` — pass (2026-12-20 09:25:11 +07:00): npx tsc -b — exit 0
