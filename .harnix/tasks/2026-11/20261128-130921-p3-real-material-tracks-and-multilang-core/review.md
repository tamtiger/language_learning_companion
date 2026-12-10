# P3: Nội dung 80/20, học từ tài liệu thật và kiến trúc đa ngôn ngữ

- **ID:** 20261128-130921-p3-real-material-tracks-and-multilang-core
- **Mode:** full
- **Epic:** 20261128-130916-fast-language-acquisition-redesign
- **Status:** completed/finishing
- **Created:** 2026-11-28 13:09:16 +07:00
- **Updated:** 2026-11-28 16:20:04 +07:00

**Verdict:** PASS — all acceptance criteria met or waived

## Summary

| Item | Progress | Details |
| --- | --- | --- |
| Acceptance criteria | 100% | 4/4 met or waived |
| Required checks | 100% | 3/3 passed |

## Goal

Mở rộng app từ 12 bài SWE B1–B2 thành nền tảng học tiếng Anh 80/20 (A2–C1, giao tiếp & công việc chung song song track SWE), cho phép người học dán tài liệu thật vào để tự tạo bài shadowing/SRS cục bộ, và tách cấu hình ngôn ngữ để sẵn sàng mở rộng đa ngôn ngữ.

## Non-goals

- Chưa sản xuất hàng loạt khóa học ngoại ngữ thứ hai ngoài tiếng Anh trong task này (chỉ chuẩn hóa kiến trúc và kiểm chứng bằng fixture)

## Relevant paths

- `ARCHITECTURE.md`
- `CHANGELOG.md`
- `PRODUCT.md`
- `README.md`
- `package-lock.json`
- `package.json`
- `scripts/check-release.mjs`
- `src/app/App.test.tsx`
- `src/app/App.tsx`
- `src/content/catalog.test.ts`
- `src/content/core_80_20_track.ts`
- `src/content/normalization.test.ts`
- `src/content/normalization.ts`
- `src/content/schema.ts`
- `src/domain/language/language_config.test.ts`
- `src/domain/language/language_config.ts`
- `src/domain/learning/custom_material.test.ts`
- `src/domain/learning/custom_material.ts`
- `src/domain/learning/placement.test.ts`
- `src/domain/learning/placement.ts`
- `src/features/catalog/CatalogPage.test.tsx`
- `src/features/catalog/CatalogPage.tsx`
- `src/features/practice/CapabilityTask.tsx`
- `src/features/practice/CustomMaterialSession.test.tsx`
- `src/features/practice/CustomMaterialSession.tsx`
- `src/features/practice/PlacementAndTestOutModal.test.tsx`
- `src/features/practice/PlacementAndTestOutModal.tsx`
- `src/features/practice/SpokenResponse.tsx`
- `src/features/settings/Settings.tsx`
- `src/features/today/TodayPage.test.tsx`
- `src/features/today/TodayPage.tsx`
- `src/infrastructure/storage/learner_preferences.ts`
- `src/shared/hooks/use_app_store.ts`

## Relevant specs

- `ARCHITECTURE.md`
- `CONTENT.md`
- `PRODUCT.md`

## Artifacts

- [`prd.md`](./prd.md) — outcome, scope, acceptance criteria narrative.
- [`plan.md`](./plan.md) — implementation checklist and slices.

## Code impact

| File | Status | Changes |
| --- | --- | --- |
| `ARCHITECTURE.md` | modified | +3 / -3 |
| `CHANGELOG.md` | modified | +13 / -0 |
| `PRODUCT.md` | modified | +2 / -1 |
| `README.md` | modified | +7 / -0 |
| `package-lock.json` | modified | +2 / -2 |
| `package.json` | modified | +1 / -1 |
| `scripts/check-release.mjs` | modified | +1 / -1 |
| `src/app/App.test.tsx` | modified | +11 / -0 |
| `src/app/App.tsx` | modified | +21 / -2 |
| `src/content/core_80_20_track.ts` | added | - |
| `src/content/normalization.test.ts` | modified | +15 / -0 |
| `src/content/normalization.ts` | modified | +6 / -0 |
| `src/content/schema.ts` | modified | +18 / -2 |
| `src/domain/language/language_config.test.ts` | added | - |
| `src/domain/language/language_config.ts` | added | - |
| `src/domain/learning/custom_material.test.ts` | added | - |
| `src/domain/learning/custom_material.ts` | added | - |
| `src/domain/learning/placement.test.ts` | added | - |
| `src/domain/learning/placement.ts` | added | - |
| `src/features/catalog/CatalogPage.test.tsx` | modified | +13 / -0 |
| `src/features/catalog/CatalogPage.tsx` | modified | +43 / -9 |
| `src/features/practice/CapabilityTask.tsx` | modified | +15 / -6 |
| `src/features/practice/CustomMaterialSession.test.tsx` | added | - |
| `src/features/practice/CustomMaterialSession.tsx` | added | - |
| `src/features/practice/PlacementAndTestOutModal.test.tsx` | added | - |
| `src/features/practice/PlacementAndTestOutModal.tsx` | added | - |
| `src/features/practice/SpokenResponse.tsx` | modified | +3 / -1 |
| `src/features/settings/Settings.tsx` | modified | +55 / -1 |
| `src/features/today/TodayPage.test.tsx` | modified | +17 / -0 |
| `src/features/today/TodayPage.tsx` | modified | +62 / -8 |
| `src/infrastructure/storage/learner_preferences.ts` | added | - |
| `src/shared/hooks/use_app_store.ts` | modified | +39 / -5 |

## Acceptance criteria

- [x] `ac-1` (met): Tách cấu hình targetLanguage (mặc định 'en'), nativeLanguage ('vi'), locale TTS và bộ đếm đơn vị (word vs character) khỏi component UI hardcode.
- [x] `ac-2` (met): Có luồng Quick Placement 2 phút chọn trình độ/mục tiêu và gói nội dung tiếng Anh giao tiếp & công việc 80/20 song song track Software Engineer hiện có.
- [x] `ac-3` (met): Tính năng 'Học từ tài liệu của bạn' cho phép dán đoạn text/email/transcript thật tại local để tách câu luyện nghe/shadowing và đẩy cụm câu vào SRS; toàn bộ test, lint và build pass.
- [x] `ac-4` (met): Có Bài kiểm tra vượt cấp theo chặng/chủ đề (Test-out) bên cạnh Quick Placement để bỏ qua nội dung đã vững và gợi ý đúng trình độ i+1 mà không khóa cứng các bài học khác.

## Required checks

- [x] `chk-multilang-focused` (focused): Kiểm thử đa ngôn ngữ, placement/test-out, 80/20 track, custom material, Catalog, Today và App — pass (2026-11-28 16:19:21 +07:00)
- [x] `check-suite` (full): Chạy toàn bộ Vitest suite của dự án — pass (2026-11-28 16:20:02 +07:00)
- [x] `chk-build-lint` (focused): Kiểm tra lint, build, docs và release 2.0.0 — pass (2026-11-28 16:19:09 +07:00)

## Decisions

- **dec-ffs-1** — Áp dụng cơ chế Bài kiểm tra vượt cấp theo chặng/chủ đề (Test-out) của ForumFlash Study nhưng không khóa tuyến tính các bài học
  - _Why:_ Khảo sát https://www.forumflashstudy.com/roadmap/ngu-phap/a1 cho thấy bài vượt cấp giúp người học có nền tảng bỏ qua phần đã biết để vào đúng vùng i+1, nhưng cần bỏ việc khóa bài tuyến tính để giữ tốc độ tự do cho người đi làm.

## Evidence

- `chk-build-lint` — pass (2026-11-28 16:19:09 +07:00): lint, tsc/vite build, and check-release v2.0.0 passed cleanly _(1 earlier rerun not shown; see task.json for full history)_
- `chk-multilang-focused` — pass (2026-11-28 16:19:21 +07:00): All 11 P3 focused test files passed cleanly
- `check-suite` — pass (2026-11-28 16:20:02 +07:00): Full vitest test suite passed cleanly
