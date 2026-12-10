# Plan — P1a: Lõi Chunk & Vocab SRS và hàng đợi ôn nhanh 3 phút mỗi ngày

## Execution Slices
- [x] [chk-srs-focused] Slice 1 (`ac-1`): Tạo domain SRS thuần `src/domain/progress/srs.ts` + `src/domain/progress/srs.test.ts` (lịch ôn 3 mức, trích xuất thẻ từ `CanonicalLesson`, hàng đợi 3 phút, parser nhập danh sách/file, tính streak `T2–CN`) và re-export types ở `src/types/progress.ts`.
- [x] [chk-srs-focused] Slice 2 (`ac-2`): Nâng cấp `src/infrastructure/storage/progress_storage.ts` và `src/shared/hooks/use_app_store.ts` lên `storageVersion: 6` (migrate `v3/v4/v5 -> v6`, từ chối `v1/v2/v7+`), cập nhật `Settings.tsx` và các bộ test storage/store/settings.
- [x] [chk-srs-focused] Slice 3 (`ac-2`): Bổ sung nút `+ Ôn tập` / `Đã lưu ôn` 1-click vào `src/features/lesson/SectionRenderer.tsx` (từ vựng, cụm câu, câu ví dụ) và `src/features/practice/GuidedShadowing.tsx` (cụm câu).
- [x] [chk-srs-focused] Slice 4 (`ac-3`, `ac-4`): Xây `src/features/practice/CustomDeckModal.tsx` (3 cách tạo bộ thẻ), `src/features/practice/SrsReviewSession.tsx` (phiên ôn active recall 3 phút), nối vào `src/features/today/TodayPage.tsx` (chuỗi `T2–CN` + nút Ôn thẻ SRS + `+ Bộ thẻ`) và `src/app/App.tsx`, viết đầy đủ test `SrsReviewSession.test.tsx`, `TodayPage.test.tsx`, `App.test.tsx`.
- [x] [chk-build-lint] Slice 5 (`ac-3`): Đồng bộ version `1.3.0` (`package.json`, `package-lock.json`, `scripts/check-release.mjs`, `CHANGELOG.md`) và chạy pass `npm run lint && npm run build && node scripts/check-release.mjs`.
- [x] [check-suite] Slice 6 (`ac-1`, `ac-2`, `ac-3`, `ac-4`): Chạy toàn bộ `npm run test` và kiểm tra luồng ôn thẻ + tạo bộ thẻ trực tiếp bằng Playwright trên `http://127.0.0.1:5174/`.

## Quy trình RED -> GREEN -> REFACTOR
1. Viết test fail trước cho từng slice (domain SRS, migration V6, nút `+ Ôn tập`, phiên ôn 3 phút + tạo bộ thẻ 3 cách).
2. Implement tối thiểu để test xanh, giữ semantic HTML và bảng màu WCAG AA.
3. Chạy focused check, lint/build/release check, full suite và xác minh trình duyệt thực tế trước khi đóng task.
