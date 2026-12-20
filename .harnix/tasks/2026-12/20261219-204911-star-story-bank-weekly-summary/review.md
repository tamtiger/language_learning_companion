# STAR, story bank, tóm tắt tuần và backup tương thích

- **ID:** 20261219-204911-star-story-bank-weekly-summary
- **Mode:** full
- **Epic:** 20261219-204909-weekly-goal-star-prep
- **Status:** completed/finishing
- **Created:** 2026-12-19 20:49:11 +07:00
- **Updated:** 2026-12-20 09:05:48 +07:00

**Verdict:** PASS — all acceptance criteria met or waived

## Summary

| Item | Progress | Details |
| --- | --- | --- |
| Acceptance criteria | 100% | 35/35 met or waived |
| Required checks | 100% | 21/21 passed |
| Residual risks | 10 | r-downgrade: high, r-parse-strict-strip: high, r-star-privacy-leak: high, r-docs-contract: medium, r-orphan-text: low, r-today-overlap: medium, r-hub-week: medium, r-bundle-size: low, r-e2e-environment: medium, r-e2e-download: medium |

## Goal

STAR, story bank, tóm tắt tuần và backup tương thích

## Non-goals

- Không đưa văn bản STAR vào backup, envelope hay khóa persist của store
- Không nâng storageVersion, không đổi ProgressEnvelopeSchema
- Không AI chấm hay sinh STAR, không ghi âm, không dùng văn bản STAR trong Mock T7
- Không gắn tag vào schema nội dung, không sửa nội dung bài
- Không sửa hub (web/signals.py), không tự động chuyển backup sang hub
- Không thêm hơn 2 ô câu chuyện, không xuất câu chuyện ra file riêng
- Không gọn Today hay đổi nhãn (task C); không sửa CHANGELOG và version

## Relevant paths

- `docs/ARCHITECTURE.md`
- `docs/PRODUCT.md`
- `e2e/star-story.mjs`
- `src/domain/learning/weeklyGoal.ts`
- `src/domain/progress/srs.ts`
- `src/domain/progress/storyBank.ts`
- `src/domain/progress/weeklySummary.ts`
- `src/features/practice/spoken/InterviewMockSession.tsx`
- `src/features/progress/ProgressPage.tsx`
- `src/features/settings/Settings.tsx`
- `src/features/today/StoryBankPanel.tsx`
- `src/features/today/TodayPage.tsx`
- `src/features/today/WeeklyFocusCard.tsx`
- `src/infrastructure/storage/learnerPreferences.ts`
- `src/infrastructure/storage/progressStorage.ts`
- `src/infrastructure/storage/starStoryText.ts`
- `src/shared/hooks/useAppStore.ts`

## Relevant specs

- `docs/ARCHITECTURE.md`
- `docs/PRODUCT.md`
- `docs/RELEASE.md`

## Artifacts

- [`prd.md`](./prd.md) — outcome, scope, acceptance criteria narrative.
- [`plan.md`](./plan.md) — implementation checklist and slices.

## Code impact

| File | Status | Changes |
| --- | --- | --- |
| `docs/ARCHITECTURE.md` | modified | +2 / -0 |
| `docs/PRODUCT.md` | modified | +2 / -1 |
| `e2e/_helpers.mjs` | added | - |
| `e2e/star-story.mjs` | added | - |
| `e2e/weekly-goal.mjs` | added | - |
| `src/app/App.tsx` | modified | +6 / -2 |
| `src/domain/learning/weeklyGoal.ts` | added | - |
| `src/domain/progress/srs.ts` | modified | +5 / -0 |
| `src/domain/progress/starStories.ts` | added | - |
| `src/domain/progress/weeklySummary.ts` | added | - |
| `src/features/practice/task/AttemptPhase.tsx` | modified | +2 / -2 |
| `src/features/practice/task/LearnerOutput.tsx` | modified | +2 / -2 |
| `src/features/progress/ProgressPage.tsx` | modified | +2 / -0 |
| `src/features/progress/WeekBlock.tsx` | added | - |
| `src/features/settings/Settings.tsx` | modified | +11 / -1 |
| `src/features/settings/WeeklyGoalField.tsx` | added | - |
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
| `tests/domain/learning/weeklyGoal.test.ts` | added | - |
| `tests/domain/progress/weeklySummary.test.ts` | added | - |
| `tests/features/practice/spoken/InterviewMockSession.test.tsx` | modified | +1 / -1 |
| `tests/features/practice/spoken/interviewMockStoryHint.test.tsx` | added | - |
| `tests/features/practice/task/retryOutputLabel.test.tsx` | added | - |
| `tests/features/progress/weekBlock.test.tsx` | added | - |
| `tests/features/settings/weeklyGoalSettings.test.tsx` | added | - |
| `tests/features/settings/weeklySummarySettings.test.tsx` | added | - |
| `tests/features/today/storyBankPanel.test.tsx` | added | - |
| `tests/features/today/streakAfterMission.test.tsx` | added | - |
| `tests/features/today/streakConsistency.test.tsx` | added | - |
| `tests/features/today/weeklyFocus.test.tsx` | added | - |
| `tests/features/today/weeklyGoalMinutes.test.tsx` | added | - |
| `tests/infrastructure/storage/backupOptionalFields.test.ts` | added | - |
| `tests/infrastructure/storage/starStoryPrivacy.test.ts` | added | - |
| `tests/infrastructure/storage/starStoryText.test.ts` | added | - |
| `tests/infrastructure/storage/weeklyFocusPreference.test.ts` | added | - |
| `tests/infrastructure/storage/weeklyGoalPreference.test.ts` | added | - |
| `tests/infrastructure/storage/weeklySummaryBackup.test.ts` | added | - |
| `tests/shared/hooks/attemptStreak.test.ts` | added | - |
| `tests/shared/hooks/starStories.test.ts` | added | - |
| `tests/shared/hooks/studyActivityStreak.test.ts` | added | - |

## Acceptance criteria

- [x] `ac-1` (met): `loadLearnerPreferences().weeklyFocus` mặc định là "general"; khi giá trị đã lưu không thuộc {"general", "star-interview"} thì trả "general" và vẫn giữ `weeklyGoalMinutes`, `testedOutLevels`, `preferredTrack` hợp lệ đã lưu cùng chỗ.
- [x] `ac-2` (met): Với focus "star-interview" và hàng đợi không có mục review hay resume, `prioritizeForFocus` đặt `interview-behavioral-story-bank-b2` ở vị trí 1, `behavioral-interview-ownership-b2` ở vị trí 2 và giữ nguyên thứ tự tương đối của các mục còn lại.
- [x] `ac-3` (met): Với focus "star-interview", mọi mục review và resume vẫn đứng trước hai bài STAR trong hàng đợi.
- [x] `ac-4` (met): Với focus "general", `prioritizeForFocus` trả đúng hàng đợi đầu vào (cùng thứ tự, cùng phần tử).
- [x] `ac-5` (met): Khi cả hai bài STAR không còn trong hàng đợi (đã hoàn thành), focus "star-interview" trả hàng đợi đầu vào không đổi.
- [x] `ac-6` (met): Hai mã bài STAR dùng làm mục tiêu tồn tại trong `allLessons`, có `performanceTask` và capability `international-interview` (test này đỏ nếu nội dung bị đổi tên).
- [x] `ac-7` (met): Trên Today, bấm nút "Chuẩn bị 2 câu STAR" (aria-pressed chuyển thành true) thì khối "Nhiệm vụ hôm nay" hiện tiêu đề bài "Pick a story from your story bank (B2)"; khi chưa bấm, khối đó không hiện tiêu đề này.
- [x] `ac-8` (met): Sau khi chọn "Chuẩn bị 2 câu STAR", render lại Today (hoặc đọc lại `loadLearnerPreferences()`) vẫn thấy nút ở trạng thái aria-pressed true.
- [x] `ac-9` (met): `loadStarStoryTexts()` trả `{}` và không ném lỗi khi khóa trống, JSON sai cú pháp, một phần dài hơn 600 ký tự, hoặc thiếu một trong bốn phần situation, task, action, result.
- [x] `ac-10` (met): `saveStarStory` với nhãn 1 đến 60 ký tự, một năng lực trong STORY_COMPETENCIES và bốn phần mỗi phần 1 đến 600 ký tự tạo đúng một `StoryEntry` trong `storyBank` (nhãn, năng lực, không chứa nội dung) và ghi bốn phần vào khóa localStorage riêng `language-companion-star-story-text-v1` theo id.
- [x] `ac-11` (met): `saveStarStory` với nhãn rỗng hoặc dài hơn 60, thiếu năng lực, một phần rỗng hoặc dài hơn 600 ký tự trả lỗi tiếng Việt và không làm đổi `storyBank` lẫn khóa văn bản.
- [x] `ac-12` (met): Lưu lại cùng id cập nhật nhãn và văn bản mà không tạo thêm entry: `storyBank.length` vẫn bằng 1.
- [x] `ac-13` (met): `removeStory(id)` xóa cả `StoryEntry` lẫn văn bản STAR của id đó khỏi khóa localStorage.
- [x] `ac-14` (met): `resetProgress()` xóa khóa văn bản STAR khỏi localStorage.
- [x] `ac-15` (met): `restoreEnvelope` (nhập backup) không xóa văn bản STAR đã lưu của id còn có trong `storyBank` mới.
- [x] `ac-16` (met): `countPreparedStories(storyBank, texts)` chỉ đếm entry có trong `storyBank` và đủ bốn phần không rỗng sau trim; entry thiếu một phần, hoặc văn bản mồ côi không có entry, không được đếm.
- [x] `ac-17` (met): Khối "Mục tiêu tuần" trên Today hiện "STAR 0/2" khi chưa có câu nào, "STAR 1/2" sau khi lưu một câu đủ bốn phần, "STAR 2/2" sau hai câu.
- [x] `ac-18` (met): Bấm "Soạn câu chuyện STAR" ở khối Mục tiêu tuần mở panel có đúng 2 ô câu chuyện; điền nhãn, chọn năng lực, điền bốn phần rồi bấm Lưu một ô thì khối hiện "STAR 1/2" và panel giữ nội dung đã lưu khi mở lại.
- [x] `ac-19` (met): Panel nêu đúng câu "Nội dung STAR chỉ nằm trong trình duyệt này và không có trong backup; nhãn câu chuyện thì có trong backup."
- [x] `ac-20` (met): Chuỗi JSON của backup tạo bởi `createCapabilityBackup` và `serializeBackup` sau khi lưu câu STAR chứa nhãn câu chuyện nhưng không chứa bất kỳ phần văn bản S, T, A, R nào.
- [x] `ac-21` (met): Giá trị localStorage của khóa persist của store (PERSIST_KEY) sau khi lưu câu STAR không chứa bất kỳ phần văn bản S, T, A, R nào.
- [x] `ac-22` (met): `buildWeeklySummary(studyLog, storyBank, texts, now)` trả `weekStart` là thứ Hai địa phương dạng YYYY-MM-DD (đúng khi `now` là Chủ nhật, thứ Hai và thứ Tư), `studyMinutes` bằng tổng phút từ thứ Hai đến hôm nay và `starStories` bằng `countPreparedStories`.
- [x] `ac-23` (met): `createCapabilityBackup` thêm `weeklySummary` dạng {weekStart, studyMinutes, starStories} vào backup, `storageVersion` vẫn là 7, và mọi trường khác bằng đầu ra trước thay đổi.
- [x] `ac-24` (met): Backup v7 không có `weeklySummary` (fixture hiện có) vẫn `parseBackup` thành công.
- [x] `ac-25` (met): Backup v7 có `weeklySummary` hợp lệ `parseBackup` thành công và phần envelope trả về (không có `weeklySummary`) vượt `migrateProgressEnvelope` và `restoreEnvelope` giống hệt bản không có trường này.
- [x] `ac-26` (met): `parseBackup` từ chối `weeklySummary` sai (studyMinutes âm, starStories 1.5, weekStart "2026-13-40" hoặc "14/12/2026", thiếu một khóa, có khóa thừa) với thông báo lỗi chứa đường dẫn `weeklySummary`.
- [x] `ac-27` (met): Backup v3, v4, v5 và hai biến thể v6 trong fixture hiện có vẫn nhập được và migrate lên v7 với kết quả bằng trước thay đổi; state zustand đã lưu bởi bản trước (không có trường mới) vẫn hydrate.
- [x] `ac-28` (met): Trong Cài đặt, chọn file backup có `weeklySummary` hợp lệ hiện bước xác nhận và sau xác nhận không thêm `weeklySummary` vào state; chọn file có `weeklySummary` sai báo lỗi có tên trường và giữ nguyên dữ liệu hiện tại.
- [x] `ac-29` (met): Cài đặt hiện dòng "Tóm tắt tuần sẽ ghi vào backup: tuần bắt đầu {weekStart} · {n} phút · {k} câu STAR" khớp giá trị `buildWeeklySummary` hiện tại.
- [x] `ac-30` (met): Màn Tiến bộ có khối "Tuần này" hiện "{phút}/{mục tiêu} phút" và "STAR {k}/2" theo cùng nguồn với Today (ví dụ "95/240 phút" và "STAR 1/2").
- [x] `ac-31` (met): docs/PRODUCT.md và docs/ARCHITECTURE.md nêu rõ khóa văn bản STAR cục bộ không nằm trong backup, trường tùy chọn `weeklySummary` và rằng bản cũ hơn sẽ từ chối backup có trường này; `npm run check:docs` exit 0.
- [x] `ac-32` (met): Sau khi hoàn tất, `npm run test`, `npm run lint` và `npx tsc -b` đều exit 0, và mọi thay đổi ở test cũ nằm trong danh sách thay đổi theo đặc tả của plan.md.
- [x] `ac-33` (met): Trong Mock T7 loại STAR, ở câu 1 (năng lực `ownership`), sau khi lưu một câu chuyện năng lực `ownership` bằng `saveStarStory` thì màn câu hỏi hiện dòng "Story gợi ý từ story bank: {nhãn}" với đúng nhãn đó; khi kho câu chuyện rỗng dòng này không hiện.
- [x] `ac-34` (met): Backup v7 thiếu `studyLog` và `interviewMocks` (đúng như bản trước) vẫn nhập được với kết quả migrate bằng trước thay đổi, còn backup có khóa lạ ngoài `weeklySummary` (ví dụ `foo`) vẫn bị từ chối với lỗi nêu `foo`.
- [x] `ac-35` (met): Chạy thật trên trình duyệt (cổng 5183, localStorage trống): bấm "Chuẩn bị 2 câu STAR" thì khối "Nhiệm vụ hôm nay" hiện "Pick a story from your story bank (B2)" và vẫn hiện sau khi tải lại trang; lưu câu STAR khi nhãn rỗng hiện lỗi tiếng Việt và không thêm câu nào; điền đủ nhãn, năng lực và bốn phần rồi lưu thì Today và Tiến bộ đều hiện "STAR 1/2"; backup xuất ra có `weeklySummary` với `starStories` bằng 1 và không chứa nội dung bốn phần; suốt luồng không có `console.error`, không có `pageerror` và không có response 4xx hay 5xx.

## Required checks

- [x] `check-suite` (full): Toàn bộ test của dự án phải xanh — pass (2026-12-20 09:04:57 +07:00)
- [x] `chk-focus-pref` (focused): Test preference weeklyFocus (mặc định, giá trị hỏng, giữ trường khác) — pass (2026-12-20 08:50:22 +07:00)
- [x] `chk-focus-queue` (focused): Test thuần sắp xếp hàng đợi theo mục tiêu tuần và chống lệch mã bài — pass (2026-12-20 08:36:36 +07:00)
- [x] `chk-focus-today` (focused): Test Today đổi bài nhiệm vụ khi chọn mục tiêu STAR và nhớ lựa chọn — pass (2026-12-20 08:59:51 +07:00)
- [x] `chk-star-storage` (focused): Test đọc văn bản STAR cục bộ chịu được dữ liệu hỏng — pass (2026-12-20 08:37:15 +07:00)
- [x] `chk-star-store` (focused): Test store: lưu, cập nhật, xóa, reset, import với văn bản STAR — pass (2026-12-20 08:50:39 +07:00)
- [x] `chk-weekly-summary` (focused): Test thuần đếm câu STAR đã chuẩn bị và dựng tóm tắt tuần — pass (2026-12-20 08:50:45 +07:00)
- [x] `chk-star-ui` (focused): Test khối Mục tiêu tuần và panel câu chuyện STAR trên Today — pass (2026-12-20 09:00:08 +07:00)
- [x] `chk-star-privacy` (focused): Test riêng tư: văn bản STAR không vào backup hay khóa persist của store — pass (2026-12-20 08:43:11 +07:00)
- [x] `chk-backup-summary` (focused): Test backup có weeklySummary tùy chọn: xuất, nhập, từ chối giá trị sai — pass (2026-12-20 08:50:52 +07:00)
- [x] `chk-backup-legacy` (focused): Fixture cũ v3 đến v7 và hydrate state cũ vẫn đúng (bộ test migration hiện có, không được sửa) — pass (2026-12-20 08:51:01 +07:00)
- [x] `chk-settings-backup` (focused): Test Cài đặt: nhập backup có weeklySummary, báo lỗi giá trị sai, dòng tóm tắt tuần — pass (2026-12-20 08:48:09 +07:00)
- [x] `chk-progress-week` (focused): Test khối Tuần này trên màn Tiến bộ — pass (2026-12-20 08:47:59 +07:00)
- [x] `chk-privacy-docs` (focused): Test tài liệu riêng tư và kiểm cấu trúc docs — pass (2026-12-20 08:48:34 +07:00)
- [x] `chk-docs-layout` (focused): Kiểm bố cục docs của dự án — pass (2026-12-20 08:48:36 +07:00)
- [x] `chk-lint` (full): Lint chỉ đọc (oxlint) từ verify-plan — pass (2026-12-20 09:04:59 +07:00)
- [x] `chk-typecheck` (full): Typecheck (tsc -b, noEmit) vì vitest không kiểm kiểu; không nằm trong verify-plan — pass (2026-12-20 09:05:13 +07:00)
- [x] `chk-conventions` (focused): Test quy ước dự án (store selector, hygiene, cấu trúc file) chạy hẹp trước khi chạy cả bộ — pass (2026-12-20 08:59:18 +07:00)
- [x] `chk-mock-story-hint` (focused): Mock T7 gợi ý câu chuyện từ story bank sau khi người học lưu câu STAR — pass (2026-12-20 08:59:39 +07:00)
- [x] `chk-backup-optional` (focused): Trường tùy chọn của backup v7 (studyLog, interviewMocks, weeklySummary) và từ chối khóa lạ — pass (2026-12-20 08:49:38 +07:00)
- [x] `chk-exercise-ui` (focused): Chạy thật trên trình duyệt (with-server cổng 5183 và e2e-all, script star-story): luồng chính, một biên, một lỗi, không console.error, pageerror hay 4xx/5xx — pass (2026-12-20 08:59:26 +07:00)

## Decisions

- **d-star-text-local** — Nội dung STAR (bốn phần mỗi câu) được lưu ở khóa localStorage riêng `language-companion-star-story-text-v1`, không nằm trong ProgressEnvelope, không nằm trong khóa persist của zustand và không nằm trong backup. StoryEntry hiện có (nhãn và năng lực, tối đa 60 ký tự) dùng làm chỉ mục và vẫn nằm trong backup như thiết kế v6.
  - _Why:_ Người dùng muốn lưu câu chuyện của chính mình nhưng đã chốt nội dung STAR là dữ liệu riêng tư chỉ ở máy. docs/PRODUCT.md mục Offline-first và docs/ARCHITECTURE.md đang ghi không persist free-text; task này sửa hai mục đó (ac-31). Cách tách khóa giữ envelope và backup nguyên vẹn nên không cần migration, và đổi ý sang chỉ lưu nhãn chỉ cần bỏ một module.
- **d-star-count** — starStories và "STAR n/2" đều bằng số StoryEntry trong storyBank có đủ bốn phần văn bản không rỗng (countPreparedStories). Giao diện có đúng 2 ô; mục tiêu là 2.
  - _Why:_ Hợp đồng d-1 với hub nói số câu STAR đã lưu; đếm theo nội dung đã đủ tránh đếm câu mới đặt nhãn. Hai ô khớp mục tiêu 2 câu STAR của người dùng; không mở rộng thêm.
- **d-weekly-summary-derived** — weeklySummary được tính khi xuất trong createCapabilityBackup và chỉ là trường tùy chọn của ProgressBackupSchema; không nằm trong ProgressEnvelopeSchema, zustand hay localStorage. storageVersion giữ 7. parseBackup tách weeklySummary khỏi envelope trước khi gọi migrateProgressEnvelope (vì schema envelope strict).
  - _Why:_ Hợp đồng d-1 với hub không đổi tên trường và cho phép bản cũ v3 đến v7 nhập ở hub. Giữ ngoài envelope tránh migration và tránh ghi dữ liệu dẫn xuất rồi lệch.
- **d-week-monday** — weekStart là thứ Hai địa phương của tuần chứa thời điểm xuất (cùng logic mondayOfWeek và sumThisWeek hiện có); studyMinutes là sumThisWeek tại thời điểm xuất.
  - _Why:_ Nhất quán với số Today đang hiện. Hub chưa đọc trường này (web/signals.py chưa có), nên định nghĩa tuần phải được xác nhận khi làm phía hub.
- **d-focus-order** — Mục tiêu tuần star-interview chỉ đưa hai bài STAR lên đầu phần baseline và new của hàng đợi; review và resume giữ nguyên ở trước. Hai mã bài là hằng trong src/domain/learning/weeklyGoal.ts, có test đối chiếu catalog.
  - _Why:_ Không bỏ lịch ôn ngắt quãng của người dùng; mã cứng bị test bắt khi nội dung đổi tên. Cách khác là gắn tag nội dung, nhưng đổi schema nội dung vượt phạm vi.
- **d-no-version-bump-storage** — storageVersion giữ 7; không thêm trường vào ProgressEnvelope. Đã chấp nhận rằng bản app cũ (schema strict) từ chối backup có weeklySummary.
  - _Why:_ Tiền lệ studyLog và interviewMocks (CHANGELOG 2.1.0, mục Cảnh báo hạ cấp). Nâng version sẽ buộc hub đổi hợp đồng đã chốt.
- **d-release** — Task B không tăng version và không sửa CHANGELOG; task C viết entry 2.2.0 gồm cả mục Cảnh báo hạ cấp cho weeklySummary.
  - _Why:_ docs/RELEASE.md mục 10: task cuối epic phát hành một lần.
- **d-scope-verified** — Phạm vi task B đã đối chiếu mã: E2 đúng một phần (buildTodayQueue xếp capability rồi level tăng dần; đã có đường tắt Chuẩn bị phỏng vấn); E3 sai vị trí ("Payment rollback" nằm trong content/missions/international-interview/behavioral-interview-ownership-b2.json, practiceContexts.baseline, hiển thị bởi PracticeContextPanel, không phải AttemptPhase.tsx) và story bank đã có ở dạng nhãn nhưng chưa có UI nào gọi addStory; E11 và E12 đúng.
  - _Why:_ Tránh đưa vào tiêu chí điều không đúng; khai báo storyBank.minStories bằng 2 trong content hiện không có mã nào đọc.
- **d-mock-story-hint** — Mock T7 dùng lại dòng gợi ý có sẵn ở `InterviewMockSession.tsx` (`suggestedStory` tìm theo năng lực trong `storyBank`); task chỉ làm cho kho có dữ liệu qua panel STAR và kiểm bằng test, không đổi bộ câu hỏi STAR hay logic Mock.
  - _Why:_ Vòng 2 (N5) thấy Mock hỏi câu STAR chung vì kho luôn rỗng (cùng gốc E3: `addStory` không có UI gọi); panel STAR của task này là nguồn dữ liệu còn thiếu.
- **d-backup-optional-compat** — Hành vi schema backup giữ nguyên: trường tùy chọn thiếu vẫn nhận, khóa lạ vẫn bị từ chối (N4); thêm `weeklySummary` không nới strict. Chỉ thêm tiêu chí khóa hành vi này.
  - _Why:_ Giữ tương thích v3 đến v7 và để bản cũ từ chối đúng cách khi gặp `weeklySummary`.
- **d-e2e-convention** — Check trình duyệt dùng quy ước chung của epic (xem task A): `e2e/_helpers.mjs` do A tạo, kịch bản `e2e/star-story.mjs`, cổng 5183 với `--host 127.0.0.1`, listener console.error, pageerror và 4xx/5xx, `page.clock.runFor` không `fastForward`, ảnh ở `.harnix/tmp/e2e/`.
  - _Why:_ Một quy ước cho cả epic; nếu `e2e/_helpers.mjs` chưa có (A chưa làm) thì dừng và replan.

## Residual risks

- **r-downgrade** (high) — Premortem: người dùng xuất backup bằng bản mới rồi nhập vào bản app cũ còn cache (service worker, trình duyệt khác) và bị từ chối vì schema strict không biết weeklySummary. Tripwire: thông báo "weeklySummary: Unrecognized key" khi nhập vào bản cũ; learning note obs-99386a738d481929 mô tả cùng kiểu lỗi. Mitigation: ghi mục Cảnh báo hạ cấp trong CHANGELOG 2.2.0 (task C) và nhắc ở Cài đặt; không nâng storageVersion. Stop: nếu hub cần nhập được bởi app cũ thì dừng, replan sang cách xuất file tóm tắt riêng.
- **r-parse-strict-strip** (high) — Premortem: parseBackup chuyển weeklySummary vào migrateProgressEnvelope (schema strict) nên mọi backup mới bị từ chối, hoặc restoreEnvelope nhận khóa lạ. Tripwire: ac-25 đỏ hoặc test fixture v7 hiện có đỏ. Mitigation: viết ac-24, ac-25, ac-26 trước khi sửa parseBackup; chạy chk-backup-legacy sau mỗi thay đổi progressStorage.ts. Stop: bất kỳ fixture cũ đỏ nào thì hoàn tác phần progressStorage.ts và replan.
- **r-star-privacy-leak** (high) — Premortem: văn bản STAR (dữ liệu riêng tư) lọt vào backup, khóa persist của zustand hoặc log do thêm vào state được persist. Tripwire: ac-20 hoặc ac-21 đỏ; partialize/PersistedAppState có trường mới. Mitigation: state starTexts chỉ nằm trong AppState, không thêm vào PersistedAppState hay createCapabilityBackup; test privacy dùng chuỗi dấu hiệu riêng. Stop: chuỗi dấu hiệu xuất hiện ở bất kỳ đầu ra nào ngoài khóa riêng thì dừng.
- **r-docs-contract** (medium) — Premortem: người học hoặc người đọc tài liệu vẫn tin app không lưu free-text vì docs/PRODUCT.md và docs/ARCHITECTURE.md không sửa. Tripwire: privacyDocs.test.ts đỏ. Mitigation: sửa hai mục trong cùng task (ac-31). Stop: người dùng không đồng ý lưu văn bản STAR thì bỏ starStoryText.ts và chuyển ac-10 đến ac-21 sang chỉ lưu nhãn.
- **r-orphan-text** (low) — Premortem: văn bản STAR mồ côi tồn tại sau khi nhập backup cũ thiếu entry; có thể tích tụ riêng tư. Tripwire: khóa văn bản có id không có trong storyBank sau import. Mitigation: không đếm mồ côi (ac-16), xóa khi removeStory và resetProgress (ac-13, ac-14). Stop: nếu người dùng muốn tự động dọn thì thêm task riêng.
- **r-today-overlap** (medium) — Premortem: ba task cùng sửa TodayPage.tsx (630 dòng) gây xung đột và C làm vỡ test của B. Tripwire: test Today của B đỏ sau khi C đổi bố cục. Mitigation: B tách WeeklyFocusCard.tsx và StoryBankPanel.tsx thành file riêng; tiêu chí B mô tả theo vai trò và chữ, không theo vị trí. Stop: C buộc đổi chữ của khối Mục tiêu tuần thì quay lại replan B.
- **r-hub-week** (medium) — Premortem: hub hiểu weekStart là Chủ nhật hoặc UTC và so sánh sai với thứ Hai địa phương của app. Tripwire: hub báo tuần lệch khi nhập backup xuất vào Chủ nhật. Mitigation: ghi định nghĩa vào docs/ARCHITECTURE.md (ac-31) và báo người dùng trước khi làm phía hub. Stop: định nghĩa của hub khác thì đổi hằng trong buildWeeklySummary, không đổi tên trường.
- **r-bundle-size** (low) — Premortem: UI mới vượt ngân sách bundle. Tripwire: `npm run check:bundle` đỏ khi verify (không bắt buộc trong check của task). Mitigation: không thêm dependency, dùng lucide-react đã có. Stop: vượt ngân sách thì tách chunk panel bằng lazy import.
- **r-e2e-environment** (medium) — Premortem: check chạy trình duyệt thật phụ thuộc Chrome hoặc Edge và Playwright của Harnix. Tripwire: e2e-all không mở được trình duyệt hoặc with-server báo server-timeout. Mitigation: kiểm `harnix tool browser text` trước; báo mức `partial` hoặc `code-only`, không coi là pass. Stop: không có trình duyệt thì dừng và hỏi người dùng.
- **r-e2e-download** (medium) — Premortem: kiểm backup xuất ra trong trình duyệt phụ thuộc sự kiện tải xuống của Playwright và có thể ghi file ra ngoài thư mục tạm. Tripwire: kịch bản không bắt được `download`. Mitigation: đọc nội dung từ luồng tải xuống trong bộ nhớ, không lưu file; chuỗi dấu hiệu riêng cho bốn phần STAR. Stop: không bắt được thì hạ phần kiểm backup xuống test đơn vị và ghi `partial`.

## Evidence

- skipped (2026-12-19 22:35:45 +07:00): Task contract revised at persisted replan: Vòng dùng thử 2: N5 (Mock T7 tìm storyBank luôn rỗng vì không UI nào thêm câu chuyện, cùng gốc E3), N4 (giữ tương thích trường tùy chọn khi thêm weeklySummary) và thêm check chạy thật trên trình duyệt. Gộp một lượt replan.
- `chk-backup-legacy` — pass (2026-12-20 08:51:01 +07:00): npx vitest run tests/infrastructure/storage/migrationV6.test.ts tests/infrastructure/storage/progressStorage.test.ts tests/infrastructure/storage/backupStudyMock.test.ts tests/infrastructure/storag... — exit 0 _(2 earlier reruns not shown; see task.json for full history)_
- `chk-focus-pref` — pass (2026-12-20 08:50:22 +07:00): npx vitest run tests/infrastructure/storage/weeklyFocusPreference.test.ts — exit 0 _(1 earlier rerun not shown; see task.json for full history)_
- `chk-focus-queue` — pass (2026-12-20 08:36:36 +07:00): npx vitest run tests/domain/learning/weeklyGoal.test.ts — exit 0
- `chk-star-storage` — pass (2026-12-20 08:37:15 +07:00): npx vitest run tests/infrastructure/storage/starStoryText.test.ts — exit 0
- `chk-star-store` — pass (2026-12-20 08:50:39 +07:00): npx vitest run tests/shared/hooks/starStories.test.ts — exit 0 _(1 earlier rerun not shown; see task.json for full history)_
- `chk-weekly-summary` — pass (2026-12-20 08:50:45 +07:00): npx vitest run tests/domain/progress/weeklySummary.test.ts — exit 0 _(1 earlier rerun not shown; see task.json for full history)_
- `chk-backup-summary` — pass (2026-12-20 08:50:52 +07:00): npx vitest run tests/infrastructure/storage/weeklySummaryBackup.test.ts — exit 0 _(1 earlier rerun not shown; see task.json for full history)_
- `chk-star-privacy` — pass (2026-12-20 08:43:11 +07:00): npx vitest run tests/infrastructure/storage/starStoryPrivacy.test.ts — exit 0
- `chk-focus-today` — pass (2026-12-20 08:59:51 +07:00): npx vitest run tests/features/today/weeklyFocus.test.tsx — exit 0 _(3 earlier reruns not shown; see task.json for full history)_
- `chk-star-ui` — pass (2026-12-20 09:00:08 +07:00): npx vitest run tests/features/today/storyBankPanel.test.tsx — exit 0 _(2 earlier reruns not shown; see task.json for full history)_
- `chk-progress-week` — pass (2026-12-20 08:47:59 +07:00): npx vitest run tests/features/progress/weekBlock.test.tsx — exit 0
- `chk-settings-backup` — pass (2026-12-20 08:48:09 +07:00): npx vitest run tests/features/settings/weeklySummarySettings.test.tsx — exit 0
- `chk-privacy-docs` — pass (2026-12-20 08:48:34 +07:00): npx vitest run tests/conventions/privacyDocs.test.ts — exit 0
- `chk-docs-layout` — pass (2026-12-20 08:48:36 +07:00): npm check:docs — exit 0
- `chk-mock-story-hint` — pass (2026-12-20 08:59:39 +07:00): npx vitest run tests/features/practice/spoken/interviewMockStoryHint.test.tsx — exit 0 _(2 earlier reruns not shown; see task.json for full history)_
- `chk-backup-optional` — pass (2026-12-20 08:49:38 +07:00): npx vitest run tests/infrastructure/storage/backupOptionalFields.test.ts — exit 0
- `chk-exercise-ui` — pass (2026-12-20 08:59:26 +07:00): harnix tool with-server --server npm run dev -- --port 5183 --strictPort --host 127.0.0.1 --port 5183 -- harnix tool e2e-all --dir e2e --helpers _helpers --only star-story — exit 0 _(2 earlier reruns not shown; see task.json for full history)_
- `chk-conventions` — pass (2026-12-20 08:59:18 +07:00): npx vitest run tests/conventions — exit 0 _(2 earlier reruns not shown; see task.json for full history)_
- `check-suite` — pass (2026-12-20 09:04:57 +07:00): npm test — exit 0 _(2 earlier reruns not shown; see task.json for full history)_
- `chk-lint` — pass (2026-12-20 09:04:59 +07:00): npm lint — exit 0 _(1 earlier rerun not shown; see task.json for full history)_
- `chk-typecheck` — pass (2026-12-20 09:05:13 +07:00): npx tsc -b — exit 0 _(1 earlier rerun not shown; see task.json for full history)_
