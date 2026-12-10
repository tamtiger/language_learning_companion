# Implementation Plan: P3: Nội dung 80/20, học từ tài liệu thật và kiến trúc đa ngôn ngữ

## Execution Slices

### Slice 1: Kiến trúc đa ngôn ngữ, schema A2–C1 & preferences
- [x] Xây dựng `language_config.ts`, `learner_preferences.ts`, mở rộng `schema.ts`, `normalization.ts` (A2 + metadata `targetLanguage`/`nativeLanguage`/`track`), cập nhật `CapabilityTask`, `SpokenResponse`, `Settings` và unit tests

### Slice 2: Gói tiếng Anh 80/20 (A2–C1) & Quick Placement + Test-out không khóa bài
- [x] Tạo `core_80_20_track.ts`, `placement.ts`, `PlacementAndTestOutModal.tsx` cùng unit tests

### Slice 3: Học từ tài liệu của bạn (Bring Your Own Material)
- [x] Tạo `custom_material.ts`, `CustomMaterialSession.tsx` (tách câu -> `GuidedShadowing` + lưu SRS cục bộ) cùng unit tests

### Slice 4: Tích hợp Today, Catalog (lọc Track + A2) & App
- [x] Cập nhật `TodayPage.tsx`, `CatalogPage.tsx`, `App.tsx`, `use_app_store.ts` cùng tests

### Slice 5: Đồng bộ tài liệu, Release 2.0.0, Playwright QA & Verification
- [x] Cập nhật `PRODUCT.md`, `ARCHITECTURE.md`, `README.md`, `CHANGELOG.md`, `package.json`, `package-lock.json`, `check-release.mjs` (`2.0.0`) và kiểm tra live UI qua Playwright
- [x] [chk-multilang-focused] Kiểm thử đa ngôn ngữ, placement/test-out, 80/20 track, custom material, Catalog, Today và App (`npx vitest run src/domain/language/language_config.test.ts src/domain/learning/placement.test.ts src/domain/learning/custom_material.test.ts src/content/schema.test.ts src/content/normalization.test.ts src/content/catalog.test.ts src/features/practice/CustomMaterialSession.test.tsx src/features/practice/PlacementAndTestOutModal.test.tsx src/features/catalog/CatalogPage.test.tsx src/features/today/TodayPage.test.tsx src/app/App.test.tsx`)
- [x] [chk-build-lint] Kiểm tra lint, build và release 2.0.0 (`npm run lint && npm run build && node scripts/check-release.mjs`)
- [x] [check-suite] Chạy toàn bộ Vitest suite của dự án (`npm run test`)

## Guardrails & Invariants
- Giữ nguyên 18 bài gốc trong `getBundledCatalog()` để các bài test quality/catalog SWE tiếp tục pass.
- Test-out chỉ gợi ý vùng `i+1` và ghi nhận đã vượt chặng, không khóa bất kỳ bài học nào.

## Verification Matrix
| Criterion | Check ID | Command | Scope |
|---|---|---|---|
| ac-1, ac-2, ac-3, ac-4 | chk-multilang-focused | `npx vitest run src/domain/language/language_config.test.ts src/domain/learning/placement.test.ts src/domain/learning/custom_material.test.ts src/content/schema.test.ts src/content/normalization.test.ts src/content/catalog.test.ts src/features/practice/CustomMaterialSession.test.tsx src/features/practice/PlacementAndTestOutModal.test.tsx src/features/catalog/CatalogPage.test.tsx src/features/today/TodayPage.test.tsx src/app/App.test.tsx` | focused |
| ac-3 | chk-build-lint | `npm run lint && npm run build && node scripts/check-release.mjs` | focused |
| ac-1, ac-2, ac-3, ac-4 | check-suite | `npm run test` | full |
