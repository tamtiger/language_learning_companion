# P1a: Lõi Chunk & Vocab SRS và hàng đợi ôn nhanh 3 phút mỗi ngày

- **ID:** 20261128-130918-p1-chunk-vocab-srs
- **Mode:** full
- **Epic:** 20261128-130916-fast-language-acquisition-redesign
- **Status:** completed/finishing
- **Created:** 2026-11-28 13:09:16 +07:00
- **Updated:** 2026-11-28 15:38:35 +07:00

**Verdict:** PASS — all acceptance criteria met or waived

## Summary

| Item | Progress | Details |
| --- | --- | --- |
| Acceptance criteria | 100% | 4/4 met or waived |
| Required checks | 100% | 3/3 passed |
| Residual risks | 1 | risk-v6-migration: medium |

## Goal

Xây dựng hệ thống Spaced Repetition (SRS) ở cấp độ cụm câu (sentence chunks) và từ vựng, tự động gom từ bài học cộng thêm nút '+ Ôn tập' 1-click và tạo bộ thẻ 3 cách (Nhập tay, Dán danh sách, Nhập file) để chạy phiên ôn tập chủ động 3 phút mỗi ngày kèm chuỗi ngày học nhẹ T2–CN ngay trên TodayPage.

## Non-goals

- Không gửi dữ liệu thẻ học lên server
- Chưa tích hợp STT hoặc AI chấm câu (P2)

## Relevant paths

- `CHANGELOG.md`
- `package-lock.json`
- `package.json`
- `scripts/check-release.mjs`
- `src/app/App.test.tsx`
- `src/app/App.tsx`
- `src/domain/progress/srs.test.ts`
- `src/domain/progress/srs.ts`
- `src/features/lesson/SectionRenderer.test.tsx`
- `src/features/lesson/SectionRenderer.tsx`
- `src/features/practice/CustomDeckModal.tsx`
- `src/features/practice/GuidedShadowing.test.tsx`
- `src/features/practice/GuidedShadowing.tsx`
- `src/features/practice/SrsReviewSession.test.tsx`
- `src/features/practice/SrsReviewSession.tsx`
- `src/features/settings/Settings.test.tsx`
- `src/features/settings/Settings.tsx`
- `src/features/today/TodayPage.test.tsx`
- `src/features/today/TodayPage.tsx`
- `src/infrastructure/storage/progress_storage.test.ts`
- `src/infrastructure/storage/progress_storage.ts`
- `src/shared/hooks/use_app_store.test.ts`
- `src/shared/hooks/use_app_store.ts`
- `src/types/progress.ts`

## Relevant specs

- `ARCHITECTURE.md`
- `PRODUCT.md`

## Artifacts

- [`prd.md`](./prd.md) — outcome, scope, acceptance criteria narrative.
- [`plan.md`](./plan.md) — implementation checklist and slices.

## Code impact

| File | Status | Changes |
| --- | --- | --- |
| `CHANGELOG.md` | modified | +12 / -0 |
| `package-lock.json` | modified | +2 / -2 |
| `package.json` | modified | +1 / -1 |
| `scripts/check-release.mjs` | modified | +1 / -1 |
| `src/app/App.test.tsx` | modified | +11 / -0 |
| `src/app/App.tsx` | modified | +22 / -3 |
| `src/domain/progress/srs.test.ts` | added | - |
| `src/domain/progress/srs.ts` | added | - |
| `src/features/lesson/SectionRenderer.test.tsx` | modified | +40 / -0 |
| `src/features/lesson/SectionRenderer.tsx` | modified | +50 / -19 |
| `src/features/practice/CapabilityTask.tsx` | modified | +1 / -1 |
| `src/features/practice/CustomDeckModal.tsx` | added | - |
| `src/features/practice/GuidedShadowing.test.tsx` | modified | +20 / -0 |
| `src/features/practice/GuidedShadowing.tsx` | modified | +29 / -6 |
| `src/features/practice/LearningLoopPractice.tsx` | modified | +3 / -2 |
| `src/features/practice/SrsReviewSession.test.tsx` | added | - |
| `src/features/practice/SrsReviewSession.tsx` | added | - |
| `src/features/settings/Settings.test.tsx` | modified | +1 / -1 |
| `src/features/settings/Settings.tsx` | modified | +6 / -6 |
| `src/features/today/TodayPage.test.tsx` | modified | +23 / -0 |
| `src/features/today/TodayPage.tsx` | modified | +97 / -26 |
| `src/infrastructure/storage/progress_storage.test.ts` | modified | +80 / -18 |
| `src/infrastructure/storage/progress_storage.ts` | modified | +80 / -12 |
| `src/shared/hooks/use_app_store.test.ts` | modified | +40 / -11 |
| `src/shared/hooks/use_app_store.ts` | modified | +146 / -16 |
| `src/types/progress.ts` | modified | +9 / -0 |

## Acceptance criteria

- [x] `ac-1` (met): Domain SRS thuần (nhận clock) tính lịch ôn cho 3 mức (Quên / Khó / Nhớ tốt), trích xuất thẻ từ bài học, dựng hàng đợi ôn 3 phút và tính chuỗi ngày học T2–CN.
- [x] `ac-2` (met): Nâng cấp schema lưu trữ và backup lên storageVersion: 6 (tương thích ngược v3/v4/v5 -> v6) giữ srsProgress, savedCardIds, customDecks và dailyStreak hoàn toàn cục bộ; thêm nút '+ Ôn tập' 1-click trên từ vựng, cụm câu, câu ví dụ trong SectionRenderer và GuidedShadowing.
- [x] `ac-3` (met): Phiên ôn nhanh 3 phút dạng active recall (gợi ý tiếng Việt + audio mẫu -> gõ/nói thử -> hiện đáp án -> chấm Quên/Khó/Nhớ tốt) hoạt động từ TodayPage; toàn bộ test, lint và build pass.
- [x] `ac-4` (met): Hỗ trợ tự tạo bộ thẻ cá nhân bằng 3 cách (Nhập tay, Dán danh sách từ Word/Excel/Docs, Nhập file CSV/JSON) với giới hạn tối đa 5000 thẻ tự tạo; hiển thị chuỗi ngày học nhẹ (T2–CN) cập nhật khi hoàn tất phiên ôn thẻ.

## Required checks

- [x] `chk-srs-focused` (focused): Kiểm thử domain SRS, storage v6 migration, nút + Ôn tập, phiên ôn 3 phút, bộ thẻ 3 cách và TodayPage — pass (2026-11-28 15:37:56 +07:00)
- [x] `chk-build-lint` (focused): Kiểm tra lint, build và đồng bộ release/changelog — pass (2026-11-28 15:37:43 +07:00)
- [x] `check-suite` (full): Chạy toàn bộ Vitest suite của dự án — pass (2026-11-28 15:38:33 +07:00)

## Decisions

- **dec-ffs-1** — Áp dụng mô hình bộ thẻ ôn tập linh hoạt (+ Ôn tập trên từ và câu ví dụ, nhập tay/dán danh sách/nhập file) và chuỗi ngày học nhẹ T2–CN tham khảo từ ForumFlash Study
  - _Why:_ Khảo sát trực tiếp https://www.forumflashstudy.com/review cho thấy thao tác + Ôn tập tại chỗ và dán danh sách từ Word/Excel/Docs giảm mạnh ma sát xây kho SRS cá nhân.
- **dec-storage-v6** — Thiết kế một lần nâng cấp lên storageVersion: 6 ngay tại P1a (migrate sạch v3/v4/v5 -> v6) để dùng chung cho cả P1a, P2 và P3
  - _Why:_ Tránh sinh ra 3 tầng migration liên tiếp (v6 -> v7 -> v8) do Zod schema .strict() trong progress_storage.ts.

## Residual risks

- **risk-v6-migration** (medium) — Cần giữ test migrate backward-compatible v3/v4/v5 -> v6 và quarantine cho future version (>=7) trong progress_storage.test.ts và use_app_store.test.ts.

## Evidence

- `chk-build-lint` — pass (2026-11-28 15:37:43 +07:00): lint, tsc/vite build, and check-release v1.3.0 passed cleanly _(1 earlier rerun not shown; see task.json for full history)_
- `chk-srs-focused` — pass (2026-11-28 15:37:56 +07:00): All 9 P1a focused test files (61 tests) passed cleanly
- `check-suite` — pass (2026-11-28 15:38:33 +07:00): Full vitest test suite passed cleanly
