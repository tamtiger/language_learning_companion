# Implementation Plan: P1a: Lõi Chunk & Vocab SRS và hàng đợi ôn nhanh 3 phút mỗi ngày

## Execution Slices

### Slice 1: Implementation & Verification
- [ ] [chk-srs-focused] Kiểm thử domain SRS, storage migration và luồng ôn nhanh trên TodayPage (Lệnh: `npx vitest run src/domain/progress/progress.test.ts src/infrastructure/storage/progress_storage.test.ts src/features/today/TodayPage.test.tsx`)
- [ ] [check-suite] Chạy toàn bộ Vitest suite của dự án (Lệnh: `npm run test`)
- [ ] [chk-build-lint] Kiểm tra lint, build và đồng bộ release/changelog (Lệnh: `npm run lint && npm run build && node scripts/check-changelog-rule && node scripts/check-release.mjs`)

## Guardrails & Invariants
- Duy trì tính tương thích ngược 100% (Backward Compatibility).
- Tuân thủ các quy ước kiến trúc và giới hạn của dự án (AGENTS.md, .harnix/spec/guides/).

## Verification Matrix
| Criterion | Check ID | Command | Scope |
|---|---|---|---|
| ac-1, ac-2, ac-3, ac-4 | chk-srs-focused | `npx vitest run src/domain/progress/progress.test.ts src/infrastructure/storage/progress_storage.test.ts src/features/today/TodayPage.test.tsx` | focused |
| ac-1, ac-2, ac-3, ac-4 | check-suite | `npm run test` | full |
| ac-3 | chk-build-lint | `npm run lint && npm run build && node scripts/check-changelog-rule && node scripts/check-release.mjs` | focused |
