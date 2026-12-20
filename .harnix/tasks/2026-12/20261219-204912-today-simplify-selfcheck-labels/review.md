# Làm gọn Today, tự kiểm rubric, định vị lần đầu, nhãn dễ hiểu

- **ID:** 20261219-204912-today-simplify-selfcheck-labels
- **Mode:** full
- **Epic:** 20261219-204909-weekly-goal-star-prep
- **Status:** completed/finishing
- **Created:** 2026-12-19 20:49:12 +07:00
- **Updated:** 2026-12-20 09:51:49 +07:00

**Verdict:** PASS — all acceptance criteria met or waived

## Summary

| Item | Progress | Details |
| --- | --- | --- |
| Acceptance criteria | 100% | 28/28 met or waived |
| Required checks | 100% | 16/16 passed |
| Residual risks | 8 | r-details-a11y: medium, r-today-b-overlap: medium, r-label-rename-wide: medium, r-selfcheck-privacy: medium, r-release-gate: low, r-e2e-environment: medium, r-e2e-prior-scripts-break: medium, r-warning-noise: low |

## Goal

Làm gọn Today, tự kiểm rubric, định vị lần đầu, nhãn dễ hiểu

## Non-goals

- Không tự chấm rubric, không lưu nội dung bài viết, không đổi schema lưu trữ hay backup
- Không đổi nội dung bài học, không đổi định danh mã hay tên test
- Không đổi khối Mục tiêu tuần và panel STAR của task B, không đổi logic hàng đợi
- Không đổi nhãn đã có chú giải ở bảng thuật ngữ Tiến bộ
- Không đánh giá độ khó từ vựng, không sửa hub

## Relevant paths

- `CHANGELOG.md`
- `e2e/today-simplify.mjs`
- `package-lock.json`
- `package.json`
- `src/app/App.tsx`
- `src/domain/learning/selfCheck.ts`
- `src/domain/progress/rubricTrend.ts`
- `src/features/catalog/CatalogPage.tsx`
- `src/features/practice/task/AttemptPhase.tsx`
- `src/features/practice/task/CompletedView.tsx`
- `src/features/practice/task/RubricEditor.tsx`
- `src/features/practice/task/SelfCheckLine.tsx`
- `src/features/today/PlacementPrompt.tsx`
- `src/features/today/QuickSessionGroup.tsx`
- `src/features/today/TodayPage.tsx`

## Relevant specs

- `docs/PRODUCT.md`
- `docs/RELEASE.md`

## Artifacts

- [`prd.md`](./prd.md) — outcome, scope, acceptance criteria narrative.
- [`plan.md`](./plan.md) — implementation checklist and slices.

## Code impact

| File | Status | Changes |
| --- | --- | --- |
| `CHANGELOG.md` | modified | +29 / -0 |
| `docs/ARCHITECTURE.md` | modified | +2 / -0 |
| `docs/PRODUCT.md` | modified | +2 / -1 |
| `e2e/_helpers.mjs` | added | - |
| `e2e/import-labels.mjs` | added | - |
| `e2e/star-story.mjs` | added | - |
| `e2e/today-simplify.mjs` | added | - |
| `e2e/weekly-goal.mjs` | added | - |
| `package-lock.json` | modified | +2 / -2 |
| `package.json` | modified | +1 / -1 |
| `src/app/App.tsx` | modified | +10 / -2 |
| `src/domain/learning/aiCoachFeedback.ts` | modified | +21 / -5 |
| `src/domain/learning/selfCheck.ts` | added | - |
| `src/domain/learning/weeklyGoal.ts` | added | - |
| `src/domain/progress/rubricTrend.ts` | added | - |
| `src/domain/progress/srs.ts` | modified | +5 / -0 |
| `src/domain/progress/starStories.ts` | added | - |
| `src/domain/progress/weeklySummary.ts` | added | - |
| `src/features/catalog/CatalogPage.tsx` | modified | +1 / -1 |
| `src/features/practice/fluency/FluencyDrillSession.tsx` | modified | +4 / -5 |
| `src/features/practice/fluency/PromptGroupOptions.tsx` | added | - |
| `src/features/practice/fluency/promptGroups.ts` | added | - |
| `src/features/practice/task/AttemptPhase.tsx` | modified | +12 / -6 |
| `src/features/practice/task/CompletedView.tsx` | modified | +4 / -1 |
| `src/features/practice/task/LearnerOutput.tsx` | modified | +2 / -2 |
| `src/features/practice/task/RubricEditor.tsx` | modified | +1 / -1 |
| `src/features/practice/task/SelfCheckLine.tsx` | added | - |
| `src/features/progress/ProgressPage.tsx` | modified | +2 / -0 |
| `src/features/progress/WeekBlock.tsx` | added | - |
| `src/features/settings/LanguageSettings.tsx` | added | - |
| `src/features/settings/Settings.tsx` | modified | +16 / -58 |
| `src/features/settings/WeeklyGoalField.tsx` | added | - |
| `src/features/settings/backupErrorMessages.ts` | added | - |
| `src/features/today/PlacementPrompt.tsx` | added | - |
| `src/features/today/QuickSessionGroup.tsx` | added | - |
| `src/features/today/StoryBankPanel.tsx` | added | - |
| `src/features/today/TodayPage.tsx` | modified | +65 / -120 |
| `src/features/today/WeeklyFocusCard.tsx` | added | - |
| `src/infrastructure/storage/learnerPreferences.ts` | modified | +14 / -3 |
| `src/infrastructure/storage/progressStorage.ts` | modified | +21 / -5 |
| `src/infrastructure/storage/starStoryText.ts` | added | - |
| `src/shared/hooks/useAppStore.ts` | modified | +61 / -7 |
| `tests/app/ExportReminder.test.tsx` | modified | +17 / -0 |
| `tests/app/quickSessionStreak.test.tsx` | added | - |
| `tests/conventions/changelogEntry.test.ts` | added | - |
| `tests/conventions/privacyDocs.test.ts` | added | - |
| `tests/domain/learning/aiCoachMatching.test.ts` | added | - |
| `tests/domain/learning/selfCheck.test.ts` | added | - |
| `tests/domain/learning/weeklyGoal.test.ts` | added | - |
| `tests/domain/progress/rubricTrend.test.ts` | added | - |

_(39 more files not shown)_

## Acceptance criteria

- [x] `ac-1` (met): Khi mở Today lần đầu, tám nút Ôn thẻ SRS (hoặc Thử ôn thẻ gợi ý), Bộ thẻ, Bắt đầu phiên nhanh, Phản xạ 60–45–30s, Tra cứu 1–4 từ, Định vị / Vượt cấp, Học từ tài liệu của bạn và Mock T7 đều nằm trong một phần tử `<details>` có `open` bằng false.
- [x] `ac-2` (met): Vùng "Nhiệm vụ hôm nay" có đúng một nút hành động chính (tên theo Ôn lại ngay, Tiếp tục bài đang dở, Bắt đầu lượt thử hoặc Mở bài), nằm ngoài mọi `<details>`, và bấm vào gọi `onStartLesson` với bài của nhiệm vụ.
- [x] `ac-3` (met): Dòng tóm tắt (summary) của nhóm thu gọn hiển thị số thẻ đến hạn, ví dụ "3 thẻ đến hạn", hoặc số cụm gợi ý khi chưa lưu thẻ nào.
- [x] `ac-4` (met): Sau khi mở nhóm thu gọn, tám nút vẫn giữ tên cũ và mỗi nút gọi đúng handler cũ của nó (onStartSrsReview, onStartQuickPractice, onStartFluencyDrill, onStartCustomMaterial, onStartInterviewMock; Bộ thẻ, Tra cứu, Định vị mở đúng panel).
- [x] `ac-5` (met): Tiêu đề "Phiên nhanh 3–5 phút" là heading cấp 3 nằm trong nhóm thu gọn; chỉ "Nhiệm vụ hôm nay" còn là heading cấp 2 trong vùng đầu trang.
- [x] `ac-6` (met): Với `currentCefrLevel` null, `testedOutLevels` rỗng và không bài nào có lượt luyện, Today hiển thị khối chứa chữ "Làm Định vị 2 phút" và một nút có tên "Làm định vị 2 phút".
- [x] `ac-7` (met): Bấm nút "Làm định vị 2 phút" mở hộp thoại có tiêu đề "Định vị trình độ & Kiểm tra vượt cấp".
- [x] `ac-8` (met): Khối định vị lần đầu biến mất khi đúng một trong ba điều kiện thành đúng: `currentCefrLevel` khác null, `testedOutLevels` không rỗng, hoặc một bài có `attemptCount` lớn hơn 0.
- [x] `ac-9` (met): Bấm "Để sau" ẩn khối định vị lần đầu trong phiên hiện tại và không lưu gì vào localStorage.
- [x] `ac-10` (met): Ở bài viết có `outputContract.minWords` và `maxWords`, dưới ô nháp có dòng "Tự kiểm: N từ (cần 40–60)" cập nhật theo nội dung đang gõ; với bài A2 hỏi đồng nghiệp, ô trống hiện "0 từ (cần 40–60)".
- [x] `ac-11` (met): Với bài có phần tử yêu cầu chứa chữ "question" trong `requiredElements`, dòng tự kiểm hiện "Dấu hỏi: 0" khi chưa có và "Dấu hỏi: 1" sau khi gõ một ký tự "?"; bài không có phần tử đó không hiện "Dấu hỏi".
- [x] `ac-12` (met): Dòng tự kiểm chỉ là gợi ý: gõ bài đạt đủ số từ và dấu hỏi không làm đổi trạng thái chấm nào của rubric (các nút Đạt và Chưa đạt giữ aria-pressed false).
- [x] `ac-13` (met): Sau khi lưu lượt baseline, không khóa localStorage nào chứa nội dung bài nháp đã gõ (thiết kế riêng tư giữ nguyên).
- [x] `ac-14` (met): `summarizeRubricByPhase(attempts, taskId)` trả, cho từng phase performance, retry và transfer, số tiêu chí `met` trên tổng số tiêu chí của lượt mới nhất của task đó, bỏ qua lượt của task khác và tính `not-rated` là chưa đạt.
- [x] `ac-15` (met): Màn Mission hoàn thành hiện dòng "Rubric theo lượt" liệt kê các lượt đã có, ví dụ "Lượt chính 2/4 · Làm lại 3/4 · Tình huống mới 4/4"; lượt chưa có không xuất hiện.
- [x] `ac-16` (met): Ô streak trên Today có nhãn "Ngày có học" và không còn chuỗi "Ôn thẻ / bài".
- [x] `ac-17` (met): Bộ lọc trong Catalog có nhãn "Kỹ năng" và không còn nhãn "Capability".
- [x] `ac-18` (met): Các nút bước thực hành có tên "Lưu lượt đầu (baseline)", "Sang tình huống mới (transfer)", "Hoàn thành tình huống mới (transfer)" và "Lưu lượt ôn lại (review)"; không còn tên cũ "Lưu baseline", "Sang transfer", "Hoàn thành transfer", "Lưu review".
- [x] `ac-19` (met): Nhóm chấm rubric có chú thích "Tự chấm theo tiêu chí (self-rubric)" và không còn "Self-rubric" đứng một mình.
- [x] `ac-20` (met): `package.json` và `package-lock.json` cùng version 2.2.0, CHANGELOG.md có mục `## [2.2.0] - <ngày>` ngay dưới `[Unreleased]` liệt kê các thay đổi của cả bốn task trong epic (A, B, D, C) và có tiêu đề con "### Cảnh báo hạ cấp" nhắc `weeklySummary`; `npm run check:changelog` và `npm run check:release` exit 0.
- [x] `ac-21` (met): Sau khi hoàn tất, `npm run test`, `npm run lint` và `npx tsc -b` đều exit 0, và mọi thay đổi ở test cũ nằm trong danh sách thay đổi theo đặc tả của plan.md.
- [x] `ac-22` (met): Trên Today, mở một trong bốn panel (Bộ thẻ, Tra cứu 1–4 từ, Định vị / Vượt cấp, Cách học) thì mọi panel còn lại đóng: không lúc nào có hai panel mở cùng lúc.
- [x] `ac-23` (met): Bấm phím Esc khi một panel trên Today đang mở thì đóng panel đó và đưa focus về nút đã mở nó; Esc khi không có panel nào mở không làm gì.
- [x] `ac-24` (met): Bấm nút "Today" trên thanh điều hướng khi đang ở Today với một panel đang mở thì đóng panel đó.
- [x] `ac-25` (met): Khi người học chấm "Đạt" mọi tiêu chí rubric trong lúc dòng tự kiểm báo lệch (số từ nằm ngoài khoảng cần, hoặc "Dấu hỏi: 0" ở bài cần dấu hỏi), hiện một cảnh báo `role="status"` nêu lý do lệch và nói người học vẫn có thể lưu.
- [x] `ac-26` (met): Khi cảnh báo ac-25 đang hiện ở lượt có bảng rubric (retry, transfer hoặc review), nút lưu lượt vẫn bấm được và lưu thành công lượt đó với đúng điểm tự chấm của người học (không bị đổi hay chặn); lượt baseline không có bảng rubric nên không hiện cảnh báo.
- [x] `ac-27` (met): Khi dòng tự kiểm không báo lệch (đủ số từ và đủ dấu hỏi) hoặc người học chưa chấm "Đạt" mọi tiêu chí thì không hiện cảnh báo ở ac-25.
- [x] `ac-28` (met): Chạy thật trên trình duyệt (cổng 5183, localStorage trống), toàn bộ kịch bản `e2e/` của epic (weekly-goal, star-story, import-labels, today-simplify) cùng đạt: Today lần đầu có nhóm thu gọn đóng và mở nhóm làm số nút nhìn thấy trong `main` tăng ít nhất 8; khối "Làm định vị 2 phút" hiện và bấm mở hộp thoại; mở "Tra cứu 1–4 từ" rồi "Bộ thẻ" thì chỉ còn một panel mở và Esc đóng nó; trong bài viết A2 dòng "Tự kiểm: 0 từ (cần 40–60)" cập nhật khi gõ, chấm Đạt hết khi chưa đủ từ hiện cảnh báo mà vẫn lưu được; nhãn "Ngày có học" hiện; suốt luồng không có `console.error`, không có `pageerror` và không có response 4xx hay 5xx.

## Required checks

- [x] `check-suite` (full): Toàn bộ test của dự án phải xanh — pass (2026-12-20 09:51:05 +07:00)
- [x] `chk-quick-group` (focused): Test nhóm Phiên nhanh thu gọn, một nút chính, tóm tắt, tám handler, cấp heading — pass (2026-12-20 09:47:06 +07:00)
- [x] `chk-placement-prompt` (focused): Test khối định vị lần đầu — pass (2026-12-20 09:47:13 +07:00)
- [x] `chk-selfcheck-domain` (focused): Test thuần tự kiểm: số từ, khoảng yêu cầu, đếm dấu hỏi, tóm tắt rubric theo lượt — pass (2026-12-20 09:30:49 +07:00)
- [x] `chk-selfcheck-ui` (focused): Test dòng tự kiểm khi viết và riêng tư của bản nháp — pass (2026-12-20 09:47:21 +07:00)
- [x] `chk-rubric-trend-ui` (focused): Test dòng Rubric theo lượt ở màn Mission hoàn thành — pass (2026-12-20 09:47:28 +07:00)
- [x] `chk-plain-labels` (focused): Test nhãn dễ hiểu ở Today, Catalog và bước thực hành — pass (2026-12-20 09:47:36 +07:00)
- [x] `chk-changelog-rule` (focused): Quy tắc changelog và version của dự án — pass (2026-12-20 09:41:25 +07:00)
- [x] `chk-release` (focused): Version, lock và heading CHANGELOG khớp nhau — pass (2026-12-20 09:41:27 +07:00)
- [x] `chk-changelog-entry` (focused): Test nội dung mục 2.2.0: cảnh báo hạ cấp và weeklySummary — pass (2026-12-20 09:41:32 +07:00)
- [x] `chk-lint` (full): Lint chỉ đọc (oxlint) từ verify-plan — pass (2026-12-20 09:51:06 +07:00)
- [x] `chk-typecheck` (full): Typecheck (tsc -b, noEmit) vì vitest không kiểm kiểu; không nằm trong verify-plan — pass (2026-12-20 09:51:14 +07:00)
- [x] `chk-conventions` (focused): Test quy ước dự án (store selector, hygiene, cấu trúc file) chạy hẹp trước khi chạy cả bộ — pass (2026-12-20 09:47:43 +07:00)
- [x] `chk-today-panels` (focused): Panel Today mở độc quyền, Esc và nút Today đóng panel — pass (2026-12-20 09:47:52 +07:00)
- [x] `chk-selfcheck-warning` (focused): Cảnh báo khi tự chấm Đạt hết mâu thuẫn với dòng tự kiểm, không chặn lưu — pass (2026-12-20 09:40:31 +07:00)
- [x] `chk-exercise-ui` (focused): Chạy thật trên trình duyệt (with-server cổng 5183 và e2e-all cả thư mục e2e, kể cả today-simplify): luồng chính, một biên, một lỗi, không console.error, pageerror hay 4xx/5xx — pass (2026-12-20 09:48:13 +07:00)

## Decisions

- **d-scope-verified** — Phạm vi task C sau khi đối chiếu mã: E5 đúng (khối phải có 8 nút, "Phiên nhanh" là h2 ngang "Nhiệm vụ hôm nay" ở TodayPage.tsx dòng 356 và 445); E8 sửa lại (số từ đã hiện ở AttemptPhase.tsx; điểm rubric từng lượt ĐÃ được lưu trong AttemptEvidence.rubric, recentAttempts tối đa 50, nên chỉ thiếu phần hiển thị so sánh và dòng dấu hỏi); E9 đúng một phần (nút Định vị / Vượt cấp và QuickGuidePanel đã có, thiếu gợi ý lần đầu; nhận định từ vựng A2 quá dễ là chủ quan nên không đưa vào tiêu chí); E10 giới hạn ở nhãn Today, Catalog, nút bước thực hành và chú thích rubric.
  - _Why:_ Chỉ đưa vào tiêu chí điều quan sát được trong mã; mục sai hoặc đã làm một phần được thu hẹp.
- **d-collapse-whole-card** — Cả thẻ "Phiên nhanh 3–5 phút" (tám nút) vào một <details> đóng mặc định với summary nêu số thẻ đến hạn; nút chính của nhiệm vụ là nút duy nhất ngoài nhóm.
  - _Why:_ Người dùng cần một nút chính; summary giữ thông tin thẻ đến hạn để không mất thói quen ôn.
- **d-selfcheck-hints-only** — Tự kiểm chỉ hiển thị gợi ý (số từ so với minWords và maxWords, số dấu hỏi khi có phần tử question), không tự chấm rubric và không lưu nội dung bài; so sánh rubric từng lượt dùng dữ liệu đã lưu sẵn.
  - _Why:_ Giữ thiết kế riêng tư (bài viết chỉ ở phiên) và nguyên tắc người học tự chấm.
- **d-labels-vi-first** — Nhãn chuyển sang tiếng Việt trước, giữ thuật ngữ gốc trong ngoặc; không đổi định danh mã, tên test, hay thuật ngữ đã có chú giải ở bảng thuật ngữ màn Tiến bộ.
  - _Why:_ Tránh phình phạm vi; bảng thuật ngữ đã giải thích Baseline và Transfer.
- **d-release** — Task C là task cuối epic nên tăng version lên 2.2.0 (MINOR: thêm khả năng tương thích ngược, trường backup tùy chọn) một lần bằng `npm version 2.2.0 --no-git-tag-version` và viết một mục CHANGELOG gom cả A, B, C, kèm mục Cảnh báo hạ cấp.
  - _Why:_ docs/RELEASE.md mục 4, 6, 10, 12; check:changelog đòi heading mới nhất khớp package.json nên A và B không phát hành.
- **d-test-changes** — Test cũ được phép đổi vì đặc tả đổi, và chỉ các test sau: tests/features/today/TodayPage.test.tsx và tests/features/today/newcomerSrsLabel.test.tsx (nút nằm trong nhóm thu gọn, cấp heading), tests/features/catalog/CatalogPage.test.tsx (nhãn Kỹ năng), tests/features/lesson/LessonFlow.test.tsx và các test khác tìm nút theo tên cũ (lưu baseline, sang transfer, hoàn thành transfer, lưu review, theo kết quả grep khi implement).
  - _Why:_ Khai báo trước để thay đổi test không bị đọc thành nới lỏng; mỗi thay đổi chỉ cập nhật tên hoặc thao tác mở nhóm, không đổi kỳ vọng hành vi.
- **d-selfcheck-warn-not-block** — E8 là quyết định sản phẩm nhỏ đã chọn: KHÔNG chặn lưu. Khi người học chấm "Đạt" mọi tiêu chí trong lúc dòng tự kiểm cục bộ báo lệch, chỉ hiện cảnh báo `role="status"` nói rõ lý do lệch và rằng vẫn lưu được; điểm tự chấm giữ nguyên. Nguồn lệch là dòng tự kiểm của task này (số từ so với khoảng, dấu hỏi), không phải phản hồi AI Coach của member D.
  - _Why:_ Người học tự chấm là nguyên tắc của app; gợi ý cục bộ chỉ là heuristic nên không được quyết định thay người học. Vòng 2 thấy người học bấm Đạt đủ bốn tiêu chí dù gợi ý báo chạm 0/3 và vẫn lưu được; cảnh báo làm mâu thuẫn hiện ra mà không đổi quyền quyết định.
- **d-esc-scope** — Esc và tính độc quyền chỉ áp dụng cho bốn panel nằm ngay trên Today (Bộ thẻ, Tra cứu, Định vị / Vượt cấp, Cách học). Phiên ôn thẻ SRS (`SrsReviewSession`) là một màn riêng có nút Quay lại, không đóng bằng Esc.
  - _Why:_ Esc thoát nhầm một phiên ôn đang dở làm mất trạng thái phiên; vòng 2 nêu panel Tra cứu/SRS nhưng chỉ Tra cứu thực sự là panel chồng. Ghi rõ để người dùng quyết định nếu muốn Esc cho cả SRS.
- **d-e2e-convention** — Check trình duyệt dùng quy ước chung của epic (xem task A): `e2e/_helpers.mjs`, cổng 5183 với `--host 127.0.0.1`, listener console.error, pageerror và 4xx/5xx, `page.clock.runFor` không `fastForward`, ảnh ở `.harnix/tmp/e2e/`. Task cuối chạy cả thư mục `e2e/` (không `--only`) để bắt hồi quy của A, B, D sau khi C đổi bố cục và nhãn; helper `openQuickGroup` mở nhóm thu gọn khi có.
  - _Why:_ C là task đổi bố cục Today và tên nút, nên là chỗ dễ làm vỡ kịch bản của task trước.
- **d-release-all-members** — Mục CHANGELOG 2.2.0 gom thay đổi của cả bốn member (A mục tiêu tuần, streak, nhắc backup, nhãn retry; B STAR, tóm tắt tuần, backup `weeklySummary`; D gợi ý chấm, lỗi nhập, nhóm chủ đề, nhãn ngôn ngữ; C Today gọn, tự kiểm, định vị, nhãn) và nêu cảnh báo hạ cấp.
  - _Why:_ Member D được thêm sau vòng dùng thử 2 nhưng chạy trước C; C vẫn là member cuối nên phát hành một lần.

## Residual risks

- **r-details-a11y** (medium) — Premortem: thu gọn thành <details> làm test cũ tìm nút theo role không thấy hoặc ngược lại thấy cả khi đóng, và người dùng bàn phím mất đường tắt. Tripwire: TodayPage.test.tsx hoặc newcomerSrsLabel.test.tsx đỏ ngay sau khi đổi bố cục, hoặc axe đỏ (tests/app/axeMatrix.test.tsx). Mitigation: viết quickSessionGroup.test.tsx trước và kiểm `details.open`; summary là phần tử có thể focus. Stop: quá 5 test cũ đỏ vì cùng lý do ngoài danh sách d-test-changes thì dừng và replan.
- **r-today-b-overlap** (medium) — Premortem: sửa bố cục Today làm vỡ khối Mục tiêu tuần và panel STAR của task B. Tripwire: test của B (weeklyFocus, storyBankPanel) đỏ khi chạy lại ở C. Mitigation: B nằm trong file riêng và C chỉ bọc thẻ Phiên nhanh; chạy lại test B trước khi sửa. Stop: C buộc đổi chữ hay vị trí khối của B thì quay lại replan.
- **r-label-rename-wide** (medium) — Premortem: đổi tên nút thực hành vỡ nhiều test và axe vì tên nút là hợp đồng với test cũ. Tripwire: grep tên cũ trong tests cho kết quả ngoài LessonFlow.test.tsx. Mitigation: đếm trước bằng `harnix repo-map --refs` hoặc grep và cập nhật theo danh sách d-test-changes. Stop: danh sách thay đổi test vượt 6 file thì dừng, thu hẹp ac-18.
- **r-selfcheck-privacy** (medium) — Premortem: tính số từ hoặc dấu hỏi kéo theo việc ghi bản nháp vào store hoặc localStorage. Tripwire: ac-13 đỏ. Mitigation: hàm selfCheck thuần nhận chuỗi từ state cục bộ của component, không gọi store. Stop: cần lưu nháp để hiển thị thì bỏ tiêu chí.
- **r-release-gate** (low) — Premortem: tăng version làm check:release hoặc check:changelog đỏ vì lock lệch hoặc thiếu heading. Tripwire: hai lệnh đó exit khác 0. Mitigation: dùng npm version rồi viết mục CHANGELOG; không sửa mục cũ (RELEASE.md mục 11). Stop: lệnh đỏ hai lần cùng thông báo thì dừng báo lỗi.
- **r-e2e-environment** (medium) — Premortem: check chạy trình duyệt thật phụ thuộc Chrome hoặc Edge và Playwright của Harnix, và chạy cả bốn kịch bản nên lâu hơn. Tripwire: e2e-all báo không mở được trình duyệt hoặc quá thời gian mỗi kịch bản. Mitigation: kiểm `harnix tool browser text` trước; báo mức `partial` hoặc `code-only`, không coi là pass. Stop: không có trình duyệt thì dừng và hỏi người dùng.
- **r-e2e-prior-scripts-break** (medium) — Premortem: đổi bố cục và nhãn ở C làm vỡ kịch bản e2e của A, B, D (nút bị thu gọn, đổi tên). Tripwire: chạy cả thư mục e2e đỏ ở kịch bản không phải today-simplify. Mitigation: helper `saveBaseline` và `openQuickGroup` đã chịu cả hai trạng thái; sửa kịch bản của task trước chỉ ở C và ghi trong báo cáo. Stop: phải đổi kỳ vọng hành vi của kịch bản trước thì replan.
- **r-warning-noise** (low) — Premortem: cảnh báo tự chấm hiện quá nhiều làm người học bỏ qua hoặc khó chịu. Tripwire: ac-27 đỏ hoặc phản hồi dùng thử. Mitigation: chỉ hiện khi chấm Đạt mọi tiêu chí và có lệch cụ thể; có thể đổi điều kiện sau. Stop: không có.

## Evidence

- skipped (2026-12-19 22:37:02 +07:00): Task contract revised at persisted replan: Vòng dùng thử 2: E5 (panel Today mở chồng, Esc và nút Today không đóng), E8 (tự chấm Đạt hết dù gợi ý cục bộ báo lệch; chỉ cảnh báo, không chặn lưu), N7 (Esc cho panel); phát hành gom thêm member D; check chạy thật trên trình duyệt chạy lại cả bộ kịch bản của epic. Gộp một lượt replan.
- `chk-quick-group` — pass (2026-12-20 09:47:06 +07:00): npx vitest run tests/features/today/quickSessionGroup.test.tsx — exit 0 _(1 earlier rerun not shown; see task.json for full history)_
- `chk-placement-prompt` — pass (2026-12-20 09:47:13 +07:00): npx vitest run tests/features/today/placementPrompt.test.tsx — exit 0 _(1 earlier rerun not shown; see task.json for full history)_
- `chk-selfcheck-domain` — pass (2026-12-20 09:30:49 +07:00): npx vitest run tests/domain/learning/selfCheck.test.ts tests/domain/progress/rubricTrend.test.ts — exit 0
- skipped (2026-12-20 09:31:16 +07:00): Task contract revised at persisted replan: ac-26 nói 'lượt baseline' nhưng ở mã nguồn lượt baseline không có bảng rubric (RubricEditor chỉ hiện ở retry, transfer và review), nên người học không thể chấm Đạt trong lượt baseline. Sửa ac-26 sang các lượt có chấm (retry, transfer, review); ac-25 và ac-27 không đổi.
- `chk-selfcheck-ui` — pass (2026-12-20 09:47:21 +07:00): npx vitest run tests/features/practice/task/selfCheckHints.test.tsx — exit 0 _(1 earlier rerun not shown; see task.json for full history)_
- `chk-rubric-trend-ui` — pass (2026-12-20 09:47:28 +07:00): npx vitest run tests/features/practice/task/completedRubricTrend.test.tsx — exit 0 _(1 earlier rerun not shown; see task.json for full history)_
- `chk-plain-labels` — pass (2026-12-20 09:47:36 +07:00): npx vitest run tests/features/practice/task/plainLabels.test.tsx — exit 0 _(1 earlier rerun not shown; see task.json for full history)_
- `chk-today-panels` — pass (2026-12-20 09:47:52 +07:00): npx vitest run tests/features/today/panelExclusive.test.tsx — exit 0 _(1 earlier rerun not shown; see task.json for full history)_
- `chk-selfcheck-warning` — pass (2026-12-20 09:40:31 +07:00): npx vitest run tests/features/practice/task/selfCheckConflictWarning.test.tsx — exit 0
- `chk-changelog-rule` — pass (2026-12-20 09:41:25 +07:00): npm check:changelog — exit 0
- `chk-release` — pass (2026-12-20 09:41:27 +07:00): npm check:release — exit 0
- `chk-changelog-entry` — pass (2026-12-20 09:41:32 +07:00): npx vitest run tests/conventions/changelogEntry.test.ts — exit 0
- `chk-conventions` — pass (2026-12-20 09:47:43 +07:00): npx vitest run tests/conventions — exit 0
- `chk-exercise-ui` — pass (2026-12-20 09:48:13 +07:00): harnix tool with-server --server npm run dev -- --port 5183 --strictPort --host 127.0.0.1 --port 5183 -- harnix tool e2e-all --dir e2e --helpers _helpers — exit 0
- `check-suite` — pass (2026-12-20 09:51:05 +07:00): npm test — exit 0
- `chk-lint` — pass (2026-12-20 09:51:06 +07:00): npm lint — exit 0
- `chk-typecheck` — pass (2026-12-20 09:51:14 +07:00): npx tsc -b — exit 0
