# Implementation Plan: P1b: Luyện phản xạ Fluency 60-45-30s và nâng cấp Listening/Shadowing Player

## Execution Slices

### Slice 1: Implementation & Verification
- [ ] [chk-fluency-focused] Kiểm thử ModelAudioPlayer, GuidedShadowing và SpokenResponse/Fluency (Lệnh: `npx vitest run src/features/practice/ModelAudioPlayer.test.tsx src/features/practice/GuidedShadowing.test.tsx src/features/practice/SpokenResponse.test.tsx`)
- [ ] [check-suite] Chạy toàn bộ Vitest suite của dự án (Lệnh: `npm run test`)
- [ ] [chk-build-lint] Kiểm tra lint, build và đồng bộ release/changelog (Lệnh: `npm run lint && npm run build && node scripts/check-changelog-rule && node scripts/check-release.mjs`)

## Guardrails & Invariants
- Duy trì tính tương thích ngược 100% (Backward Compatibility).
- Tuân thủ các quy ước kiến trúc và giới hạn của dự án (AGENTS.md, .harnix/spec/guides/).

## Verification Matrix
| Criterion | Check ID | Command | Scope |
|---|---|---|---|
| ac-1, ac-2, ac-3, ac-4 | chk-fluency-focused | `npx vitest run src/features/practice/ModelAudioPlayer.test.tsx src/features/practice/GuidedShadowing.test.tsx src/features/practice/SpokenResponse.test.tsx` | focused |
| ac-1, ac-2, ac-3, ac-4 | check-suite | `npm run test` | full |
| ac-3 | chk-build-lint | `npm run lint && npm run build && node scripts/check-changelog-rule && node scripts/check-release.mjs` | focused |
