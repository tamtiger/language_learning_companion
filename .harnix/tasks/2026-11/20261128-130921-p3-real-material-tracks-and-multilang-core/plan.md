# Implementation Plan: P3: Nội dung 80/20, học từ tài liệu thật và kiến trúc đa ngôn ngữ

## Execution Slices

### Slice 1: Implementation & Verification
- [ ] [chk-multilang-focused] Kiểm thử content schema/normalization, catalog track filter và flow tạo bài từ tài liệu cá nhân (Lệnh: `npx vitest run src/content/schema.test.ts src/content/normalization.test.ts src/content/catalog.test.ts src/features/catalog/CatalogPage.test.tsx src/features/today/TodayPage.test.tsx`)
- [ ] [check-suite] Chạy toàn bộ Vitest suite của dự án (Lệnh: `npm run test`)
- [ ] [chk-build-lint] Kiểm tra lint, build và đồng bộ release/changelog (Lệnh: `npm run lint && npm run build && node scripts/check-changelog-rule && node scripts/check-release.mjs`)

## Guardrails & Invariants
- Duy trì tính tương thích ngược 100% (Backward Compatibility).
- Tuân thủ các quy ước kiến trúc và giới hạn của dự án (AGENTS.md, .harnix/spec/guides/).

## Verification Matrix
| Criterion | Check ID | Command | Scope |
|---|---|---|---|
| ac-1, ac-2, ac-3, ac-4 | chk-multilang-focused | `npx vitest run src/content/schema.test.ts src/content/normalization.test.ts src/content/catalog.test.ts src/features/catalog/CatalogPage.test.tsx src/features/today/TodayPage.test.tsx` | focused |
| ac-1, ac-2, ac-3, ac-4 | check-suite | `npm run test` | full |
| ac-3 | chk-build-lint | `npm run lint && npm run build && node scripts/check-changelog-rule && node scripts/check-release.mjs` | focused |
