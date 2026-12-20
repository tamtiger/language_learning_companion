# Implementation Plan: STAR, story bank, tóm tắt tuần và backup tương thích

Mỗi lát: test thất bại trước (RED, chạy thấy đỏ), sửa tối thiểu (GREEN), chạy lại check hẹp. Tuân `harnix skill harnix-migration-safety`. Dùng `harnix repo-map --refs <symbol>` trước grep. Điều kiện bắt đầu: người dùng đã xác nhận lưu văn bản STAR cục bộ (mục 7 của prd.md).

## Execution Slices

- [x] [chk-backup-legacy] Slice 0: chốt đường cơ sở, chạy bộ test migration hiện có (ac-27)
- [x] [chk-focus-pref] Slice 1: preference `weeklyFocus` (ac-1)
- [x] [chk-focus-queue] Slice 2: `prioritizeForFocus` và chống lệch mã bài (ac-2, ac-3, ac-4, ac-5, ac-6)
- [x] [chk-star-storage] Slice 3: khóa văn bản STAR cục bộ (ac-9)
- [x] [chk-star-store] Slice 4: hành động store lưu, xóa, reset, import (ac-10, ac-11, ac-12, ac-13, ac-14, ac-15)
- [x] [chk-weekly-summary] Slice 5: đếm câu đủ bốn phần và `buildWeeklySummary` (ac-16, ac-22)
- [x] [chk-backup-summary] Slice 6: `weeklySummary` tùy chọn trong backup (ac-23, ac-24, ac-25, ac-26)
- [x] [chk-star-privacy] Slice 7: kiểm riêng tư (ac-20, ac-21)
- [x] [chk-focus-today] Slice 8: Today đổi bài nhiệm vụ theo mục tiêu (ac-7, ac-8)
- [x] [chk-star-ui] Slice 9: khối Mục tiêu tuần và panel STAR (ac-17, ac-18, ac-19)
- [x] [chk-settings-backup] Slice 10: Cài đặt nhập và xem trước tóm tắt (ac-28, ac-29)
- [x] [chk-progress-week] Slice 11: khối "Tuần này" ở Tiến bộ (ac-30)
- [x] [chk-privacy-docs] Slice 12: tài liệu riêng tư (ac-31)
- [x] [chk-mock-story-hint] Slice 13: Mock T7 gợi ý câu chuyện (ac-33)
- [x] [chk-backup-optional] Slice 14: khóa tương thích trường tùy chọn của backup (ac-34)
- [x] [chk-exercise-ui] Slice 15: kịch bản trình duyệt thật `star-story` (ac-35)
- [x] [check-suite] Slice 16: cổng cuối test, lint, typecheck (ac-32)

### Slice 0: đường cơ sở
- Chạy `npx vitest run tests/infrastructure/storage tests/shared/hooks` khi chưa sửa gì, ghi số test pass. Không sửa các file này ở bất kỳ lát nào (chỉ thêm file test mới). Chứng minh ac-27 ở đầu và cuối task.

### Slice 1: `weeklyFocus`
- RED: `tests/infrastructure/storage/weeklyFocusPreference.test.ts`: mặc định "general"; giá trị "x", 3, null về "general" mà `weeklyGoalMinutes: 300`, `testedOutLevels: ['B1']`, `preferredTrack: 'core-80-20'` còn nguyên.
- GREEN: `learnerPreferences.ts` thêm `weeklyFocus: z.enum(['general','star-interview']).catch('general').default('general')` và kiểu `WeeklyFocus`.

### Slice 2: sắp xếp hàng đợi
- RED: `tests/domain/learning/weeklyGoal.test.ts` với hàng đợi giả có review, resume, baseline, new: ac-2 (vị trí 1 và 2), ac-3 (review và resume đứng trước), ac-4 (`general` trả nguyên), ac-5 (không còn bài STAR thì trả nguyên); ac-6 import `allLessons` và kiểm hai mã có `performanceTask` và capability `international-interview`.
- GREEN: `src/domain/learning/weeklyGoal.ts`: `STAR_FOCUS_LESSON_IDS = ['interview-behavioral-story-bank-b2','behavioral-interview-ownership-b2']`, `prioritizeForFocus<T extends {lessonId; kind}>(queue, focus)`: tách phần đầu review/resume, đưa mục STAR (theo thứ tự hằng) lên đầu phần còn lại, giữ thứ tự tương đối của phần còn lại; thuần, không đổi đầu vào.

### Slice 3: khóa văn bản STAR
- RED: `tests/infrastructure/storage/starStoryText.test.ts`: khóa trống, JSON sai, phần dài 601 ký tự, thiếu `result` đều trả `{}` không ném lỗi; bản đồ hợp lệ đọc lại đúng; `saveStarStoryTexts` rồi `loadStarStoryTexts` khứ hồi.
- GREEN: `src/infrastructure/storage/starStoryText.ts` theo mẫu `learnerPreferences.ts` (fallback bộ nhớ khi localStorage lỗi; export `getSafeLocalStorage` dùng chung nếu cần thay vì chép). Khóa `language-companion-star-story-text-v1`, schema `z.record(id, {situation,task,action,result})` mỗi phần `trim().min(1).max(600)`, tối đa 30 id.

### Slice 4: hành động store
- RED: `tests/shared/hooks/starStories.test.ts`: ac-10 (một entry, năng lực đúng, văn bản đúng khóa riêng), ac-11 (bảng đầu vào sai, không đổi gì), ac-12 (cùng id cập nhật), ac-13 (`removeStory`), ac-14 (`resetProgress`), ac-15 (`restoreEnvelope` giữ văn bản của id còn trong storyBank).
- GREEN: `useAppStore.ts`: `starTexts` trong `AppState` khởi tạo từ `loadStarStoryTexts()`; KHÔNG thêm vào `PersistedAppState`, `createCapabilityBackup` hay `handleStorageEvent`. Thêm `saveStarStory(input): { ok: true; id } | { ok: false; reason }` dùng `addStoryEntry`/`updateStoryEntry` hiện có và ghi văn bản cùng thao tác (văn bản ghi lỗi thì không thêm entry). `removeStory` và `resetProgress` xóa văn bản. Nếu `useAppStore.ts` phình, tách logic vào `src/domain/progress/starStories.ts`.

### Slice 5: đếm và tóm tắt tuần
- RED: `tests/domain/progress/weeklySummary.test.ts`: `countPreparedStories` (đủ bốn phần, thiếu một phần, mồ côi, phần toàn khoảng trắng); `buildWeeklySummary` với `now` là Chủ nhật 2026-12-20, thứ Hai 2026-12-14, thứ Tư 2026-12-16: `weekStart` luôn `2026-12-14`, `studyMinutes` đúng tổng.
- GREEN: `src/domain/progress/weeklySummary.ts`; xuất hàm thứ Hai hiện có trong `srs.ts` (ví dụ `weekStartKey(date)`) thay vì chép logic.

### Slice 6: backup (migration safety)
- RED: `tests/infrastructure/storage/weeklySummaryBackup.test.ts`: ac-23 (`createCapabilityBackup` có `weeklySummary`, `storageVersion` 7, so sánh các trường khác với kết quả không đổi), ac-24 (fixture v7 không trường), ac-25 (có trường hợp lệ; phần envelope trả về qua `migrateProgressEnvelope` và `restoreEnvelope` bằng bản không có), ac-26 (bảng giá trị sai và có tên `weeklySummary` trong lỗi); thêm ca khứ hồi `serializeBackup` rồi `parseBackup` và nhập hai lần cho state bằng nhau.
- GREEN: `progressStorage.ts`: `WeeklySummarySchema` (strict; `weekStart` regex và ngày hợp lệ; hai số nguyên không âm), `ProgressBackupSchema = ProgressEnvelopeSchema.extend({ exportedAt, weeklySummary: WeeklySummarySchema.optional() }).strict()`; `createBackup(envelope, exportedAt, weeklySummary?)`; `parseBackup` tách `weeklySummary` cùng `exportedAt` trước `migrateProgressEnvelope`, giữ nó trong dữ liệu trả về. Không đổi `ProgressEnvelopeSchema`, các schema v3 đến v6 và `CURRENT_STORAGE_VERSION`. `createCapabilityBackup(source, exportedAt, now = new Date())` tính tóm tắt. Chạy `chk-backup-legacy` ngay sau lát này.

### Slice 7: riêng tư
- RED: `tests/infrastructure/storage/starStoryPrivacy.test.ts` lưu câu với chuỗi dấu hiệu riêng cho S, T, A, R, rồi kiểm `JSON.stringify(createCapabilityBackup(...))`, `serializeBackup` và giá trị localStorage của PERSIST_KEY: có nhãn, không có chuỗi dấu hiệu nào.
- GREEN: chỉ cần đúng quyết định kiến trúc ở Slice 4; sửa nếu đỏ.

### Slice 8: Today theo mục tiêu
- RED: `tests/features/today/weeklyFocus.test.tsx`: mặc định không hiện tiêu đề "Pick a story from your story bank (B2)" ở khối nhiệm vụ; bấm "Chuẩn bị 2 câu STAR" thì có, nút aria-pressed true; render lại vẫn true.
- GREEN: tách `src/features/today/WeeklyFocusCard.tsx`; `TodayPage.tsx` áp `prioritizeForFocus` lên `actionable` trước khi lấy `next`, và cập nhật `quickSpokenLesson`/`workIntentCandidates` nhất quán (không đổi các đường tắt).

### Slice 9: panel STAR
- RED: `tests/features/today/storyBankPanel.test.tsx`: "STAR 0/2", mở panel qua "Soạn câu chuyện STAR" có đúng 2 ô, điền và lưu thì "STAR 1/2", mở lại còn nội dung, hai câu thì "STAR 2/2", có câu nói về phạm vi lưu (ac-19).
- GREEN: `src/features/today/StoryBankPanel.tsx` (form nhãn, năng lực từ `STORY_COMPETENCIES` với nhãn tiếng Việt, bốn textarea có `maxLength` 600, lỗi từ `saveStarStory` qua `role="status"`), mỗi file dưới 300 dòng.

### Slice 10: Cài đặt
- RED: `tests/features/settings/weeklySummarySettings.test.tsx`: nhập file có `weeklySummary` hợp lệ thì xác nhận được và state không có khóa lạ; file có `studyMinutes: -1` báo lỗi nêu `weeklySummary` và giữ dữ liệu; dòng xem trước khớp `buildWeeklySummary`.
- GREEN: `Settings.tsx`: bỏ `weeklySummary` cùng `exportedAt` khi tách envelope; thêm dòng xem trước; sửa câu mô tả backup (không còn nói chỉ "v7 metadata" mà thiếu trường mới, và nêu văn bản STAR không có trong backup).

### Slice 11: Tiến bộ
- RED: `tests/features/progress/weekBlock.test.tsx`: khối "Tuần này" hiện "95/240 phút" và "STAR 1/2".
- GREEN: `src/features/progress/WeekBlock.tsx` dùng `buildWeeklySummary` và `learnerPreferences.weeklyGoalMinutes`; gắn vào `ProgressPage.tsx`.

### Slice 12: tài liệu
- RED: `tests/conventions/privacyDocs.test.ts` kiểm `docs/PRODUCT.md` và `docs/ARCHITECTURE.md` chứa `weeklySummary`, `language-companion-star-story-text-v1` và câu nêu bản cũ từ chối backup có trường mới.
- GREEN: sửa mục "Offline-first và privacy" của PRODUCT.md (ngoại lệ: văn bản STAR cục bộ, không backup) và đoạn storyBank của ARCHITECTURE.md (thêm khóa văn bản, `weeklySummary`, định nghĩa `weekStart`). Chạy `npm run check:docs`.

### Slice 13: Mock T7
- RED: `tests/features/practice/spoken/interviewMockStoryHint.test.tsx` (mẫu: `InterviewMockSession.test.tsx`): lưu câu chuyện năng lực `ownership` qua `saveStarStory`, bắt đầu Mock STAR, ở câu 1 có "Story gợi ý từ story bank: {nhãn}"; kho rỗng thì không có dòng đó (ac-33).
- GREEN: nếu đỏ chỉ vì kho rỗng thì không cần sửa mã Mock; sửa `InterviewMockSession.tsx` chỉ khi test chỉ ra lệch năng lực. Không đổi `STAR_QUESTIONS`.
- Chứng minh: ac-33.

### Slice 14: tương thích trường tùy chọn
- RED: `tests/infrastructure/storage/backupOptionalFields.test.ts`: backup v7 không `studyLog`/`interviewMocks` nhập được và `migrateProgressEnvelope` cho kết quả bằng bản có giá trị mặc định (so với trước thay đổi); khóa `foo` bị từ chối và lỗi nêu `foo`; `weeklySummary` hợp lệ vẫn nhận (ac-34). Chỉ thêm file test, không sửa fixture hiện có.
- GREEN: không đổi schema; nếu đỏ thì sửa lỗi hồi quy ở Slice 6.
- Chứng minh: ac-34.

### Slice 15: trình duyệt thật
- Điều kiện: `e2e/_helpers.mjs` do task A tạo (watch, assertClean, shot, runClock); nếu chưa có thì dừng và replan.
- Kịch bản `e2e/star-story.mjs` (đường chính, một biên, một lỗi; chờ theo điều kiện, không sleep cố định): đường chính: Today, bấm "Chuẩn bị 2 câu STAR" (aria-pressed true), khối nhiệm vụ hiện "Pick a story from your story bank (B2)", tải lại trang vẫn vậy; mở panel "Soạn câu chuyện STAR", điền nhãn, năng lực và bốn phần có chuỗi dấu hiệu riêng, lưu, Today hiện "STAR 1/2", Tiến bộ hiện "STAR 1/2"; Cài đặt xuất backup bằng `page.waitForEvent('download')`, đọc nội dung trong bộ nhớ (không lưu file): có `weeklySummary.starStories` bằng 1 và không có chuỗi dấu hiệu. Biên: lưu câu thứ hai, đếm "STAR 2/2". Lỗi: lưu với nhãn rỗng hiện lỗi tiếng Việt và không đổi "STAR n/2". Chụp ảnh ở bước chính vào `.harnix/tmp/e2e/`. `assertClean()` cuối: ném lỗi nếu có `console.error`, `pageerror` hoặc response 4xx và 5xx.
- Lệnh check: `harnix tool with-server --server "npm run dev -- --port 5183 --strictPort --host 127.0.0.1" --port 5183 -- harnix tool e2e-all --dir e2e --helpers _helpers --only star-story`. Lặp 3 lần trước khi tin; báo mức `full`, `partial` hay `code-only`.
- Chứng minh: ac-35.

### Slice 16: cổng cuối
- `npx vitest run tests/conventions`, `npm run test`, `npm run lint`, `npx tsc -b`, đều exit 0. Tùy chọn khi verify: `npm run check:bundle`.

## Patterns to Mirror
- `learnerPreferences.ts` (khóa riêng, schema có mặc định); `storyBank.ts` (hàm thuần trả `{ok}`); `backupStudyMock.test.ts` (kiểu test backup tùy chọn v7 và studyLog, tiền lệ trường tùy chọn không nâng version).

## NOT Building
- Đổi bộ câu hỏi STAR của Mock T7, văn bản STAR trong backup, nâng version, AI chấm, ghi âm, hơn 2 ô, tag nội dung, sửa hub, gọn Today, đổi nhãn, CHANGELOG và version.

## Guardrails & Invariants
- Không sửa test và fixture migration hiện có. Test cũ chỉ đổi khi đặc tả đổi: ở task này không có test cũ nào được phép đổi (nếu phải đổi, dừng và replan).
- `ProgressEnvelopeSchema`, `PersistedAppState`, `partialize` không đổi.
- `useAppStore()` không selector bị cấm; file mới dưới 300 dòng; không id tiêu chí trong comment.

## Verification Matrix
| Criterion | Check ID | Command | Scope |
|---|---|---|---|
| ac-1 | chk-focus-pref | `npx vitest run tests/infrastructure/storage/weeklyFocusPreference.test.ts` | focused |
| ac-2 đến ac-6 | chk-focus-queue | `npx vitest run tests/domain/learning/weeklyGoal.test.ts` | focused |
| ac-7, ac-8 | chk-focus-today | `npx vitest run tests/features/today/weeklyFocus.test.tsx` | focused |
| ac-9 | chk-star-storage | `npx vitest run tests/infrastructure/storage/starStoryText.test.ts` | focused |
| ac-10 đến ac-15 | chk-star-store | `npx vitest run tests/shared/hooks/starStories.test.ts` | focused |
| ac-16, ac-22 | chk-weekly-summary | `npx vitest run tests/domain/progress/weeklySummary.test.ts` | focused |
| ac-17, ac-18, ac-19 | chk-star-ui | `npx vitest run tests/features/today/storyBankPanel.test.tsx` | focused |
| ac-20, ac-21 | chk-star-privacy | `npx vitest run tests/infrastructure/storage/starStoryPrivacy.test.ts` | focused |
| ac-23 đến ac-26 | chk-backup-summary | `npx vitest run tests/infrastructure/storage/weeklySummaryBackup.test.ts` | focused |
| ac-27 | chk-backup-legacy | `npx vitest run` 6 file migration và hydrate hiện có | focused |
| ac-28, ac-29 | chk-settings-backup | `npx vitest run tests/features/settings/weeklySummarySettings.test.tsx` | focused |
| ac-30 | chk-progress-week | `npx vitest run tests/features/progress/weekBlock.test.tsx` | focused |
| ac-31 | chk-privacy-docs, chk-docs-layout | `npx vitest run tests/conventions/privacyDocs.test.ts`, `npm run check:docs` | focused |
| ac-33 | chk-mock-story-hint | `npx vitest run tests/features/practice/spoken/interviewMockStoryHint.test.tsx` | focused |
| ac-34 | chk-backup-optional | `npx vitest run tests/infrastructure/storage/backupOptionalFields.test.ts` | focused |
| ac-35 | chk-exercise-ui | `harnix tool with-server ... -- harnix tool e2e-all --dir e2e --helpers _helpers --only star-story` | focused |
| ac-1 đến ac-35 | check-suite | `npm run test` | full |
| ac-32 | chk-lint, chk-typecheck | `npm run lint`, `npx tsc -b` | full |
