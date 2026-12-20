# Implementation Plan: Làm gọn Today, tự kiểm rubric, định vị lần đầu, nhãn dễ hiểu

Mỗi lát: test thất bại trước (RED), sửa tối thiểu (GREEN), chạy check hẹp. Trước khi bắt đầu chạy lại test của task A, B và D (kể cả `e2e/`) để có đường cơ sở.

## Execution Slices

- [x] [chk-quick-group] Slice 1: thu gọn thẻ Phiên nhanh (ac-1, ac-2, ac-3, ac-4, ac-5)
- [x] [chk-placement-prompt] Slice 2: định vị lần đầu (ac-6, ac-7, ac-8, ac-9)
- [x] [chk-selfcheck-domain] Slice 3: hàm thuần tự kiểm và tóm tắt rubric (ac-14)
- [x] [chk-selfcheck-ui] Slice 4: dòng tự kiểm khi viết (ac-10, ac-11, ac-12, ac-13)
- [x] [chk-rubric-trend-ui] Slice 5: "Rubric theo lượt" ở Mission hoàn thành (ac-15)
- [x] [chk-plain-labels] Slice 6: nhãn dễ hiểu (ac-16, ac-17, ac-18, ac-19)
- [x] [chk-today-panels] Slice 7: panel Today mở độc quyền, Esc và nút Today (ac-22, ac-23, ac-24)
- [x] [chk-selfcheck-warning] Slice 8: cảnh báo tự chấm lệch gợi ý (ac-25, ac-26, ac-27)
- [x] [chk-changelog-entry] Slice 9: phát hành 2.2.0 (ac-20)
- [x] [chk-exercise-ui] Slice 10: chạy thật cả bộ kịch bản `e2e/` (ac-28)
- [x] [check-suite] Slice 11: cổng cuối test, lint, typecheck (ac-21)

### Slice 1: Phiên nhanh thu gọn
- Danh sách test cũ đổi vì đặc tả đổi (ghi lại trong báo cáo verify): `tests/features/today/TodayPage.test.tsx` (test dùng `getByRole('heading', { name: /phiên nhanh 3–5 phút/ })` và nút `bắt đầu phiên nhanh`, `ôn thẻ srs`: cấp heading đổi sang 3 và nút nằm trong nhóm đóng nên mở nhóm trước khi bấm), `tests/features/today/newcomerSrsLabel.test.tsx` (nếu role query không thấy nút trong `<details>` đóng).
- RED: `tests/features/today/quickSessionGroup.test.tsx`: tám nút đều là con của `details` có `open === false` (ac-1); trong vùng nhiệm vụ có đúng một nút theo `PRIMARY_ACTION_LABEL` ngoài mọi `details` và gọi `onStartLesson` với bài nhiệm vụ (ac-2); summary chứa "thẻ đến hạn" với số đúng (ac-3), và dòng cụm gợi ý khi chưa lưu thẻ; mở nhóm rồi bấm từng nút kiểm handler (ac-4); `getByRole('heading', { level: 3, name: /phiên nhanh 3–5 phút/ })` nằm trong `details` và chỉ có "Nhiệm vụ hôm nay" là heading level 2 ở vùng đầu (ac-5).
- GREEN: tách `src/features/today/QuickSessionGroup.tsx` chứa toàn bộ thẻ hiện ở `TodayPage.tsx` dòng 439-527, bọc bằng `<details>` đóng mặc định với `<summary>` nêu số thẻ đến hạn; giữ nguyên props và handler. Đặt khối Mục tiêu tuần của B ngoài nhóm.

### Slice 2: định vị lần đầu
- RED: `tests/features/today/placementPrompt.test.tsx`: trạng thái mới hiện khối và nút (ac-6); bấm mở hộp thoại "Định vị trình độ & Kiểm tra vượt cấp" (ac-7); bảng ba điều kiện làm khối biến mất: `setCefrLevel('B1')`, `recordTestOut('A2')`, một `lessonProgress` có `attemptCount: 1` (ac-8); "Để sau" ẩn khối và `localStorage` không có khóa mới (ac-9).
- GREEN: `src/features/today/PlacementPrompt.tsx`; `TodayPage.tsx` dùng lại state `showPlacementModal` hiện có.

### Slice 3: hàm thuần
- RED: `tests/domain/learning/selfCheck.test.ts` (đếm từ theo `countLanguageUnits`, khoảng `minWords–maxWords`, đếm "?" kể cả nhiều dấu, chỉ yêu cầu dấu hỏi khi `requiredElements` có chữ question) và `tests/domain/progress/rubricTrend.test.ts` (ac-14: lượt mới nhất mỗi phase, bỏ task khác, `not-rated` là chưa đạt, tổng theo số tiêu chí task).
- GREEN: `src/domain/learning/selfCheck.ts`, `src/domain/progress/rubricTrend.ts`; thuần, không import store.

### Slice 4: tự kiểm khi viết
- RED: `tests/features/practice/task/selfCheckHints.test.tsx` với bài `workplace-ask-for-help-a2`: "0 từ (cần 40–60)" khi trống và cập nhật khi gõ (ac-10); "Dấu hỏi: 0" rồi "1" sau gõ "?"; bài không có phần tử question không hiện "Dấu hỏi" (ac-11); gõ đủ yêu cầu không đổi `aria-pressed` các nút rubric (ac-12); lưu baseline rồi quét `localStorage` không có chuỗi nháp (ac-13).
- GREEN: `AttemptPhase.tsx` thêm dòng tự kiểm cạnh dòng số từ hiện có (nếu file vượt 300 dòng, tách `SelfCheckLine.tsx` trong `src/features/practice/task/`).

### Slice 5: Rubric theo lượt
- RED: `tests/features/practice/task/completedRubricTrend.test.tsx`: dựng store có ba attempt (performance 2/4, retry 3/4, transfer 4/4) và tiến độ hoàn tất rồi render `CapabilityTask` ở trạng thái hoàn thành: có "Lượt chính 2/4 · Làm lại 3/4 · Tình huống mới 4/4"; chỉ có performance thì chỉ hiện mục đó.
- GREEN: `CompletedView.tsx` gọi `summarizeRubricByPhase(progress.recentAttempts, task.id)` và hiển thị dòng; không hiển thị khi không có lượt.

### Slice 6: nhãn
- Test cũ đổi: `tests/features/catalog/CatalogPage.test.tsx` (hai chỗ `getByLabelText('Capability')` thành 'Kỹ năng'), `tests/features/lesson/LessonFlow.test.tsx` và test khác tìm nút bằng tên cũ (lấy danh sách bằng grep `lưu baseline|sang transfer|hoàn thành transfer|lưu review` trong `tests`); chỉ đổi biểu thức tên.
- RED: `tests/features/practice/task/plainLabels.test.tsx` (nhãn Today "Ngày có học" ac-16; Catalog ac-17; tên nút bước thực hành bằng cách đi đến từng phase ac-18; chú thích rubric ac-19).
- GREEN: sửa chuỗi ở `TodayPage.tsx`, `CatalogPage.tsx`, `AttemptPhase.tsx`, `RubricEditor.tsx`. Không đổi chuỗi trong bảng thuật ngữ Tiến bộ.

### Slice 7: panel Today độc quyền
- RED: `tests/features/today/panelExclusive.test.tsx`: render `App` (hoặc `TodayPage` cho ac-22 và ac-23, `App` cho ac-24); mở "Tra cứu 1–4 từ" rồi "Bộ thẻ" thì chỉ còn một panel (ac-22); Esc đóng panel và focus về nút đã mở, Esc khi không có panel thì không đổi gì (ac-23); khi panel mở, bấm "Today" trên điều hướng đóng nó (ac-24). Ca biên: mở lại sau khi đóng; panel mở rồi chuyển sang Catalog quay lại Today thì đóng.
- GREEN: `TodayPage.tsx` gom bốn cờ thành một state `openPanel` (một giá trị) và nghe `keydown` Esc khi có panel; `App.tsx` truyền `key` đổi khi bấm "Today" lúc đang ở Today (hoặc tín hiệu đặt lại) để `TodayPage` đóng panel. Không đổi `SrsReviewSession` (`d-esc-scope`). Cần mở nhóm thu gọn của Slice 1 trước khi bấm trong test.
- Chứng minh: ac-22, ac-23, ac-24.

### Slice 8: cảnh báo tự chấm lệch gợi ý
- RED: `tests/features/practice/task/selfCheckConflictWarning.test.tsx` (bài `workplace-ask-for-help-a2`, đi tới lượt `retry` là lượt đầu có bảng rubric; lượt baseline không có rubric nên không có cảnh báo): gõ 5 từ rồi bấm "Đạt" mọi tiêu chí thì có `role="status"` nêu lý do ("thiếu từ", "Dấu hỏi: 0") và "vẫn có thể lưu" (ac-25); nút lưu của lượt đó ("Sang tình huống mới (transfer)") bấm được và lượt retry lưu có đúng điểm tự chấm (ac-26); gõ đủ 40–60 từ có "?" rồi chấm Đạt hết thì không có cảnh báo; chấm Đạt chưa đủ mọi tiêu chí thì không có cảnh báo (ac-27).
- GREEN: `SelfCheckLine.tsx`/`AttemptPhase.tsx`: hàm thuần `selfCheckConflict(check, rubricState)` trong `selfCheck.ts` trả lý do hoặc null; component hiện cảnh báo; không đổi trạng thái rubric, không chặn nút lưu, không ghi gì vào store hay localStorage.
- Chứng minh: ac-25, ac-26, ac-27.

### Slice 9: phát hành
- RED: `tests/conventions/changelogEntry.test.ts`: `CHANGELOG.md` có `## [2.2.0]` ngay dưới `[Unreleased]`, tiêu đề con "### Cảnh báo hạ cấp" và chữ `weeklySummary`; mục `[2.1.0]` và cũ hơn không đổi (so sánh với bản đầu tệp lưu trong test dưới dạng hash của các đoạn cũ hoặc kiểm số mục).
- GREEN: `npm version 2.2.0 --no-git-tag-version` rồi viết mục CHANGELOG gom A, B, D, C (Added, Changed, Cảnh báo hạ cấp: bản 2.1.0 trở xuống từ chối backup có `weeklySummary`); chạy `npm run check:changelog` và `npm run check:release`.

### Slice 10: trình duyệt thật cả bộ kịch bản
- Điều kiện: `e2e/_helpers.mjs` (task A) và kịch bản của A, B, D có sẵn; nếu thiếu thì dừng và replan.
- Kịch bản `e2e/today-simplify.mjs` (đường chính, một biên, một lỗi; chờ theo điều kiện, không sleep cố định): đường chính: Today đầu có `details` đóng, nhãn "Ngày có học"; đếm nút nhìn thấy trong `main` đóng và mở nhóm, chênh ít nhất 8; "Làm định vị 2 phút" mở hộp thoại "Định vị trình độ & Kiểm tra vượt cấp", "Để sau" ẩn khối; mở "Tra cứu 1–4 từ" rồi "Bộ thẻ" chỉ còn một panel, Esc đóng; vào bài viết A2: "Tự kiểm: 0 từ (cần 40–60)" cập nhật khi gõ, "Dấu hỏi: 0" rồi "1" sau gõ "?". Biên: gõ đúng 40 từ. Lỗi: chấm "Đạt" mọi tiêu chí khi chưa đủ từ hiện cảnh báo, nút lưu vẫn bấm được và lưu thành công. Chụp ảnh ở bước chính vào `.harnix/tmp/e2e/`. `assertClean()` cuối: ném lỗi nếu có `console.error`, `pageerror` hoặc response 4xx và 5xx.
- Sửa kịch bản của A, B, D ở đây chỉ khi bố cục hoặc tên nút của C làm chúng đỏ (dùng `openQuickGroup`, `saveBaseline`); ghi trong báo cáo verify.
- Lệnh check (cả thư mục, không `--only`): `harnix tool with-server --server "npm run dev -- --port 5183 --strictPort --host 127.0.0.1" --port 5183 -- harnix tool e2e-all --dir e2e --helpers _helpers`. Lặp 3 lần trước khi tin; báo mức `full`, `partial` hay `code-only`.
- Chứng minh: ac-28.

### Slice 11: cổng cuối
- `npx vitest run tests/conventions`, `npm run test`, `npm run lint`, `npx tsc -b`; khuyến nghị thêm `npm run check:bundle` khi verify.

## Patterns to Mirror
- `tests/features/today/newcomerSrsLabel.test.tsx` (render Today), `src/features/practice/placement/PlacementAndTestOutModal.tsx` (mở modal), CHANGELOG 2.1.0 (cấu trúc mục và Cảnh báo hạ cấp).

## NOT Building
- Tự chấm, chặn lưu khi lệch, đóng SRS bằng Esc, lưu bài viết, đổi schema, đổi nội dung bài, thay đổi khối của task B, đổi nhãn trong bảng thuật ngữ.

## Guardrails & Invariants
- Chỉ các test cũ trong danh sách Slice 1 và Slice 6 được đổi; kỳ vọng hành vi giữ nguyên.
- `ProgressEnvelopeSchema`, backup, localStorage không đổi.

## Verification Matrix
| Criterion | Check ID | Command | Scope |
|---|---|---|---|
| ac-1 đến ac-5 | chk-quick-group | `npx vitest run tests/features/today/quickSessionGroup.test.tsx` | focused |
| ac-6 đến ac-9 | chk-placement-prompt | `npx vitest run tests/features/today/placementPrompt.test.tsx` | focused |
| ac-14 | chk-selfcheck-domain | `npx vitest run tests/domain/learning/selfCheck.test.ts tests/domain/progress/rubricTrend.test.ts` | focused |
| ac-10 đến ac-13 | chk-selfcheck-ui | `npx vitest run tests/features/practice/task/selfCheckHints.test.tsx` | focused |
| ac-15 | chk-rubric-trend-ui | `npx vitest run tests/features/practice/task/completedRubricTrend.test.tsx` | focused |
| ac-16 đến ac-19 | chk-plain-labels | `npx vitest run tests/features/practice/task/plainLabels.test.tsx` | focused |
| ac-22, ac-23, ac-24 | chk-today-panels | `npx vitest run tests/features/today/panelExclusive.test.tsx` | focused |
| ac-25, ac-26, ac-27 | chk-selfcheck-warning | `npx vitest run tests/features/practice/task/selfCheckConflictWarning.test.tsx` | focused |
| ac-28 | chk-exercise-ui | `harnix tool with-server ... -- harnix tool e2e-all --dir e2e --helpers _helpers` | focused |
| ac-20 | chk-changelog-rule, chk-release, chk-changelog-entry | `npm run check:changelog`, `npm run check:release`, `npx vitest run tests/conventions/changelogEntry.test.ts` | focused |
| ac-1 đến ac-28 | check-suite | `npm run test` | full |
| ac-21 | chk-lint, chk-typecheck | `npm run lint`, `npx tsc -b` | full |
