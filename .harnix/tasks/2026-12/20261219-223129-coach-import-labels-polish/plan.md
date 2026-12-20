# Implementation Plan: Gợi ý chấm, lỗi nhập backup, ô chọn chủ đề và nhãn Cài đặt

Mỗi lát: test thất bại trước (RED, chạy thấy đỏ), sửa tối thiểu (GREEN), chạy lại check hẹp. Dùng `harnix repo-map --refs <symbol>` trước grep. Trước khi bắt đầu chạy lại test của A và B để có đường cơ sở.

## Execution Slices

- [x] [chk-coach-feedback] Slice 1: gợi ý chấm cục bộ so khớp khái niệm, bản viết lại không thêm câu (ac-1, ac-2, ac-3, ac-4)
- [x] [chk-backup-errors] Slice 2: lỗi nhập backup tiếng Việt (ac-5, ac-6, ac-7)
- [x] [chk-fluency-groups] Slice 3: ô chọn chủ đề Phản xạ theo nhóm (ac-8)
- [x] [chk-language-labels] Slice 4: nhãn và lựa chọn ngôn ngữ (ac-9, ac-10)
- [x] [chk-exercise-ui] Slice 5: kịch bản trình duyệt thật `import-labels` (ac-11)
- [x] [chk-conventions] Slice 6: test quy ước (ac-12)
- [x] [check-suite] Slice 7: cổng cuối test, lint, typecheck (ac-12)

### Slice 1: gợi ý chấm cục bộ
- RED: `tests/domain/learning/aiCoachMatching.test.ts`: ac-1 (bản nháp đầy đủ ba ý cho "Đã phủ 3/3"), ac-2 (bản nháp chỉ nêu lỗi cho "Đã chạm 1/3" và liệt kê hai ý thiếu), ac-3 (phần tử "deadline" so theo chữ), ac-4 (`personalizedRewrite` của "Yesterday I fix the login bug" bằng "Yesterday I resolved the login bug." và không có "Next, I will keep"). Thêm ca biên: bản nháp rỗng, bản nháp chỉ có "?" không nêu lỗi.
- GREEN: `src/domain/learning/aiCoachFeedback.ts`: bảng khái niệm theo `d-coach-concepts` (khớp theo token của phần tử: "problem", "tried", "question"), phần tử khác giữ so theo chữ; bỏ câu nối ở cuối `buildPersonalizedFallbackRewrite`. Không sửa `tests/domain/learning/aiCoachFeedback.test.ts`.
- Chứng minh: ac-1 đến ac-4.

### Slice 2: lỗi nhập backup
- RED: `tests/features/settings/backupErrorMessages.test.tsx`: hàm thuần `describeBackupError` với `Unexpected token`, `storageVersion: Unsupported storage version 2`, `Unrecognized key(s) in object: 'foo'`, `weeklySummary.studyMinutes: Expected number, received string`; rồi render `Settings`, chọn file bằng `userEvent.upload`, kiểm thông báo (ac-5, ac-6, ac-7) và dữ liệu hiện tại giữ nguyên. Ca biên: lỗi lạ không khớp mẫu nào rơi về câu chung tiếng Việt, vẫn không lộ chữ Anh của zod.
- GREEN: `src/features/settings/backupErrorMessages.ts` (thuần) và gọi trong `Settings.tsx` dòng 90; tách phần Ngôn ngữ sang `LanguageSettings.tsx` ở Slice 4 để Settings.tsx không phình.
- Chứng minh: ac-5, ac-6, ac-7. Chạy lại test của B về `weeklySummary` (lớp lưu trữ không đổi).

### Slice 3: ô chọn chủ đề
- RED: `tests/features/practice/fluency/promptGroups.test.tsx`: render `FluencyDrillSession` với lessons từ store, kiểm hai `<optgroup>`, tổng `<option>` bằng `buildFluencyPrompts(lessons).length`, chọn mục ở nhóm hai đổi chủ đề (ac-8).
- GREEN: `FluencyDrillSession.tsx` chia `prompts` theo `performanceTask.mode === 'spoken' && learningLoop` khi dựng `<option>`; không đổi `buildFluencyPrompts`.
- Chứng minh: ac-8.

### Slice 4: nhãn ngôn ngữ
- RED: `tests/features/settings/languageLabels.test.tsx`: nhãn không chứa "targetLanguage" và "nativeLanguage" (ac-9); các `option` ngoài tiếng Anh `disabled` kèm "(chưa có bài học)"; preference đã lưu là một mã khác `en` (lấy từ `LANGUAGE_PROFILES`) vẫn được chọn và không bị ghi đè (ac-10).
- GREEN: `src/features/settings/LanguageSettings.tsx` (chuyển nguyên khối từ `Settings.tsx` dòng 292-335), `Settings.tsx` chỉ render nó.
- Chứng minh: ac-9, ac-10.

### Slice 5: trình duyệt thật
- Điều kiện: `e2e/_helpers.mjs` do task A tạo (xem plan của A); nếu chưa có thì dừng và replan.
- Kịch bản `e2e/import-labels.mjs` (đường chính, một biên, một lỗi; chờ theo điều kiện, không sleep cố định): mở Cài đặt, kiểm không có "targetLanguage" và "nativeLanguage"; `setInputFiles` với file `.json` tạo trong bộ nhớ nội dung "not json" thì hiện lỗi tiếng Việt không có "Unexpected token" (đường lỗi); file JSON có khóa lạ `foo` hiện lỗi nêu `foo` (biên); mở Today, bấm "Phản xạ 60–45–30s" (mở nhóm thu gọn trước nếu task C chưa chạy thì nút hiện sẵn) rồi kiểm ô "Chọn chủ đề luyện phản xạ" có `optgroup`. Chụp ảnh ở bước chính vào `.harnix/tmp/e2e/`. Kịch bản gọi `watch(page)` đầu và `assertClean()` cuối: ném lỗi nếu có `console.error`, `pageerror` hoặc response 4xx và 5xx.
- Lệnh check: `harnix tool with-server --server "npm run dev -- --port 5183 --strictPort --host 127.0.0.1" --port 5183 -- harnix tool e2e-all --dir e2e --helpers _helpers --only import-labels`. Báo mức `full`, `partial` hay `code-only`; lặp lại 3 lần trước khi tin (`harnix-flaky-test` nếu lệch).
- Chứng minh: ac-11.

### Slice 6 và 7: cổng cuối
- `npx vitest run tests/conventions`, `npm run test`, `npm run lint`, `npx tsc -b`; mỗi lệnh cần exit 0 mới ghi evidence (ac-12).

## Patterns to Mirror
- `tests/domain/learning/aiCoachFeedback.test.ts` (kiểu test gợi ý), `tests/features/settings/Settings.test.tsx` (render Settings), `tests/features/practice/fluency` (render phiên phản xạ).

## NOT Building
- AI thật, đổi `buildFluencyPrompts`, đổi lớp lưu trữ, xóa ngôn ngữ khỏi cấu hình, version và CHANGELOG.

## Guardrails & Invariants
- Không test cũ nào được đổi. Chuỗi lỗi gốc của `parseBackup` giữ nguyên (B kiểm chúng).
- Không `useAppStore()` không selector; file mới dưới 300 dòng; không id tiêu chí trong comment.

## Verification Matrix
| Criterion | Check ID | Command | Scope |
|---|---|---|---|
| ac-1 đến ac-4 | chk-coach-feedback | `npx vitest run tests/domain/learning/aiCoachMatching.test.ts tests/domain/learning/aiCoachFeedback.test.ts` | focused |
| ac-5, ac-6, ac-7 | chk-backup-errors | `npx vitest run tests/features/settings/backupErrorMessages.test.tsx` | focused |
| ac-8 | chk-fluency-groups | `npx vitest run tests/features/practice/fluency/promptGroups.test.tsx` | focused |
| ac-9, ac-10 | chk-language-labels | `npx vitest run tests/features/settings/languageLabels.test.tsx` | focused |
| ac-11 | chk-exercise-ui | `harnix tool with-server ... -- harnix tool e2e-all --dir e2e --helpers _helpers --only import-labels` | focused |
| ac-12 | chk-conventions | `npx vitest run tests/conventions` | focused |
| ac-1 đến ac-12 | check-suite | `npm run test` | full |
| ac-12 | chk-lint, chk-typecheck | `npm run lint`, `npx tsc -b` | full |
