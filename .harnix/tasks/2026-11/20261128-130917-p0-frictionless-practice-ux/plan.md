# Plan — P0: Cắt ma sát UI, đưa thực hành lên màn hình đầu và sửa GuidedShadowing

## Execution Slices
- [x] [chk-ui-focused] Slice 1 (`ac-1`, `ac-2`): Cấu hình `vite.config.ts` bỏ qua `**/.harnix/**`; sửa bố cục 4 tab mobile trong `src/app/App.tsx`; thêm chế độ `Phiên nhanh 3–5 phút` mở thẳng `GuidedShadowing` từ `src/features/today/TodayPage.tsx` và `src/app/App.tsx`.
- [x] [chk-ui-focused] Slice 2 (`ac-3`, `ac-6`): Thu gọn `OutputContractPanel`, `SourceTrustDisclosure` và tối ưu bố cục 2 cột trên desktop trong `src/features/practice/CapabilityTask.tsx`, `src/features/lesson/LessonFlow.tsx`, `src/features/lesson/SectionRenderer.tsx` để đưa nút ghi âm/ô viết lên first viewport (`y + height <= 900`); thêm nút bỏ qua 1 click (`optedOut: true`) vào `src/features/practice/LearningLoopPractice.tsx`.
- [x] [chk-ui-focused] Slice 3 (`ac-4`): Sửa `src/features/practice/GuidedShadowing.tsx` tách `chunkIndex` khỏi `stepIndex`, thêm thanh chọn chunk và ô nhập slot tương tác hiển thị câu hoàn chỉnh ở bước `variation`.
- [x] [chk-ui-focused] Slice 4 (`ac-5`): Việt hóa các nhãn học thuật trong `App.tsx`, `CatalogPage.tsx`, `CapabilityTask.tsx`, `ProgressPage.tsx` và tách thông báo `'Thời lượng nói ngắn hơn yêu cầu'` cho bài nói.
- [x] [chk-release-lint] Slice 5 (`ac-1`, `ac-6`): Nâng version lên `1.2.0` trong `package.json`, `package-lock.json`, `scripts/check-release.mjs`, cập nhật đầu `CHANGELOG.md`, chạy pass `npm run lint && npm run build && node scripts/check-changelog-rule && node scripts/check-release.mjs`.
- [x] [check-suite] Slice 6 (`ac-1`, `ac-2`, `ac-3`, `ac-4`, `ac-5`, `ac-6`): Chạy full suite `npm run test` và đo lại tọa độ thực tế bằng Playwright trên `1440×900` & `390×844`.

## Quy trình RED -> GREEN -> REFACTOR
1. Cập nhật và viết test mới trước ở `App.test.tsx`, `TodayPage.test.tsx`, `CapabilityTask.test.tsx`, `LearningLoopPractice.test.tsx`, `GuidedShadowing.test.tsx`, `ProgressPage.test.tsx`; chạy `chk-ui-focused` xác nhận RED đúng lý do.
2. Triển khai tối thiểu cho từng slice để pass GREEN, giữ nguyên semantic roles và bảng màu WCAG AA.
3. Chạy `chk-release-lint`, `check-suite` và script Playwright đo viewport trước khi đóng task.
