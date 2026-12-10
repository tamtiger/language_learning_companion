# Implementation Plan: P1b: Luyện phản xạ Fluency 60-45-30s và nâng cấp Listening/Shadowing Player

## Execution Slices

### Slice 1: Domain phản xạ Fluency, Hint Fading & Micro-Dictation
- [x] Xây dựng `src/domain/learning/fluency.ts` và `src/domain/learning/fluency.test.ts` (3 lượt 60-45-30s, rút gợi ý Dễ/Vừa/Khó, trích và chấm micro-dictation nối âm/từ chức năng)

### Slice 2: Nâng cấp ModelAudioPlayer (5 tốc độ, A–B loop, ngắt nhịp 3s)
- [x] Mở rộng `src/features/practice/model_audio.ts`, `ModelAudioPlayer.tsx` và unit test (`model_audio.test.ts`, `ModelAudioPlayer.test.tsx`)

### Slice 3: Rút dần gợi ý 3 mức, Countdown SpokenResponse & MicroDictation UI
- [x] Cập nhật `GuidedShadowing.tsx` (Dễ/Vừa/Khó + inline MicroDictation), `SpokenResponse.tsx` (`targetSeconds`), tạo `MicroDictation.tsx` và cập nhật test

### Slice 4: Phiên Fluency Drill 60-45-30s & Tích hợp Today / App
- [x] Tạo `src/features/practice/FluencyDrillSession.tsx`, `FluencyDrillSession.test.tsx` và nối vào `TodayPage.tsx`, `App.tsx` cùng test

### Slice 5: Release v1.4.0, Playwright UI & Verification
- [x] Đồng bộ `1.4.0` (`package.json`, `package-lock.json`, `scripts/check-release.mjs`, `CHANGELOG.md`) và kiểm tra live UI qua Playwright
- [x] [chk-fluency-focused] Kiểm thử nhóm Fluency, Audio Player, Shadowing, Today và App (`npx vitest run src/domain/learning/fluency.test.ts src/features/practice/model_audio.test.ts src/features/practice/ModelAudioPlayer.test.tsx src/features/practice/GuidedShadowing.test.tsx src/features/practice/SpokenResponse.test.tsx src/features/practice/FluencyDrillSession.test.tsx src/features/today/TodayPage.test.tsx src/app/App.test.tsx`)
- [x] [chk-build-lint] Kiểm tra lint, build và release 1.4.0 (`npm run lint && npm run build && node scripts/check-release.mjs`)
- [x] [check-suite] Chạy toàn bộ Vitest suite của dự án (`npm run test`)

## Guardrails & Invariants
- Duy trì tính tương thích ngược 100% và các luồng `CapabilityTask`, `LearningLoopPractice`, `SpokenResponse`.
- Không vi phạm quy chuẩn tương phản WCAG AA trong `App.test.tsx`.

## Verification Matrix
| Criterion | Check ID | Command | Scope |
|---|---|---|---|
| ac-1, ac-2, ac-3, ac-4 | chk-fluency-focused | `npx vitest run src/domain/learning/fluency.test.ts src/features/practice/model_audio.test.ts src/features/practice/ModelAudioPlayer.test.tsx src/features/practice/GuidedShadowing.test.tsx src/features/practice/SpokenResponse.test.tsx src/features/practice/FluencyDrillSession.test.tsx src/features/today/TodayPage.test.tsx src/app/App.test.tsx` | focused |
| ac-3 | chk-build-lint | `npm run lint && npm run build && node scripts/check-release.mjs` | focused |
| ac-1, ac-2, ac-3, ac-4 | check-suite | `npm run test` | full |
