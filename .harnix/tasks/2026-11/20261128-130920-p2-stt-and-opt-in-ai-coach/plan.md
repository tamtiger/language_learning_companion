# Implementation Plan: P2: Phản hồi sửa lỗi thực chất bằng Local STT và Opt-in AI Coach

## Execution Slices

### Slice 1: Implementation & Verification
- [ ] [chk-feedback-focused] Kiểm thử SpokenResponse STT, Settings AI config và phản hồi trong CapabilityTask (Lệnh: `npx vitest run src/features/practice/SpokenResponse.test.tsx src/features/practice/CapabilityTask.test.tsx src/features/settings/Settings.test.tsx`)
- [ ] [check-suite] Chạy toàn bộ Vitest suite của dự án (Lệnh: `npm run test`)
- [ ] [chk-build-lint] Kiểm tra lint, build và đồng bộ release/changelog (Lệnh: `npm run lint && npm run build && node scripts/check-changelog-rule && node scripts/check-release.mjs`)

## Guardrails & Invariants
- Duy trì tính tương thích ngược 100% (Backward Compatibility).
- Tuân thủ các quy ước kiến trúc và giới hạn của dự án (AGENTS.md, .harnix/spec/guides/).

## Verification Matrix
| Criterion | Check ID | Command | Scope |
|---|---|---|---|
| ac-1, ac-2, ac-3, ac-4, ac-5 | chk-feedback-focused | `npx vitest run src/features/practice/SpokenResponse.test.tsx src/features/practice/CapabilityTask.test.tsx src/features/settings/Settings.test.tsx` | focused |
| ac-1, ac-2, ac-3, ac-4, ac-5 | check-suite | `npm run test` | full |
| ac-3, ac-5 | chk-build-lint | `npm run lint && npm run build && node scripts/check-changelog-rule && node scripts/check-release.mjs` | focused |
