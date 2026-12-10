# P1b: Luyện phản xạ Fluency 60-45-30s và nâng cấp Listening/Shadowing Player

- **ID:** 20261128-130919-p1-fluency-drill-and-listening-player
- **Mode:** full
- **Epic:** 20261128-130916-fast-language-acquisition-redesign
- **Status:** completed/finishing
- **Created:** 2026-11-28 13:09:16 +07:00
- **Updated:** 2026-11-28 15:58:04 +07:00

**Verdict:** PASS — all acceptance criteria met or waived

## Summary

| Item | Progress | Details |
| --- | --- | --- |
| Acceptance criteria | 100% | 4/4 met or waived |
| Required checks | 100% | 3/3 passed |

## Goal

Bổ sung bài tập Fluency Drill (nói lặp lại cùng một ý với thời gian rút dần 60s -> 45s -> 30s) để bỏ thói quen dịch ngầm trong đầu, đồng thời nâng cấp trình phát audio (tốc độ 0.75x–1.25x, lặp câu A-B loop, dictation cụm từ nối âm).

## Non-goals

- Chưa tích hợp Speech-to-Text hoặc chấm AI (P2)

## Relevant paths

- `CHANGELOG.md`
- `package-lock.json`
- `package.json`
- `scripts/check-release.mjs`
- `src/app/App.test.tsx`
- `src/app/App.tsx`
- `src/domain/learning/fluency.test.ts`
- `src/domain/learning/fluency.ts`
- `src/features/practice/FluencyDrillSession.test.tsx`
- `src/features/practice/FluencyDrillSession.tsx`
- `src/features/practice/GuidedShadowing.test.tsx`
- `src/features/practice/GuidedShadowing.tsx`
- `src/features/practice/MicroDictation.tsx`
- `src/features/practice/ModelAudioPlayer.test.tsx`
- `src/features/practice/ModelAudioPlayer.tsx`
- `src/features/practice/SpokenResponse.test.tsx`
- `src/features/practice/SpokenResponse.tsx`
- `src/features/practice/model_audio.test.ts`
- `src/features/practice/model_audio.ts`
- `src/features/today/TodayPage.test.tsx`
- `src/features/today/TodayPage.tsx`

## Relevant specs

- `ARCHITECTURE.md`
- `PRODUCT.md`

## Artifacts

- [`prd.md`](./prd.md) — outcome, scope, acceptance criteria narrative.
- [`plan.md`](./plan.md) — implementation checklist and slices.

## Code impact

| File | Status | Changes |
| --- | --- | --- |
| `CHANGELOG.md` | modified | +13 / -0 |
| `package-lock.json` | modified | +2 / -2 |
| `package.json` | modified | +1 / -1 |
| `scripts/check-release.mjs` | modified | +1 / -1 |
| `src/app/App.test.tsx` | modified | +11 / -0 |
| `src/app/App.tsx` | modified | +21 / -2 |
| `src/domain/learning/fluency.test.ts` | added | - |
| `src/domain/learning/fluency.ts` | added | - |
| `src/features/practice/FluencyDrillSession.test.tsx` | added | - |
| `src/features/practice/FluencyDrillSession.tsx` | added | - |
| `src/features/practice/GuidedShadowing.test.tsx` | modified | +33 / -0 |
| `src/features/practice/GuidedShadowing.tsx` | modified | +81 / -25 |
| `src/features/practice/MicroDictation.tsx` | added | - |
| `src/features/practice/ModelAudioPlayer.test.tsx` | modified | +50 / -8 |
| `src/features/practice/ModelAudioPlayer.tsx` | modified | +173 / -18 |
| `src/features/practice/SpokenResponse.test.tsx` | modified | +6 / -0 |
| `src/features/practice/SpokenResponse.tsx` | modified | +12 / -1 |
| `src/features/practice/model_audio.test.ts` | modified | +30 / -6 |
| `src/features/practice/model_audio.ts` | modified | +57 / -5 |
| `src/features/today/TodayPage.test.tsx` | modified | +15 / -0 |
| `src/features/today/TodayPage.tsx` | modified | +12 / -1 |

## Acceptance criteria

- [x] `ac-1` (met): Chế độ Fluency Drill cho phép thực hiện 3 lượt nói liên tiếp cùng một chủ đề với bộ đếm rút dần 60s -> 45s -> 30s và ghi nhận thời lượng từng lượt.
- [x] `ac-2` (met): ModelAudioPlayer hỗ trợ dải tốc độ 0.75x/0.9x/1x/1.15x/1.25x, nút lặp lại cụm/câu và tùy chọn ngắt nhịp để nhại theo mượt mà.
- [x] `ac-3` (met): Có bài tập nghe điền cụm từ ngắn (micro-dictation) tập trung vào từ chức năng/nối âm; toàn bộ test, lint và build pass.
- [x] `ac-4` (met): Hỗ trợ 3 mức rút dần gợi ý (Dễ / Vừa / Khó) khi luyện cụm câu và phản xạ: Dễ giữ đủ mẫu và gợi ý, Vừa ẩn các slot chính để tự điền/nói, Khó chỉ giữ tình huống hoặc gợi ý tiếng Việt.

## Required checks

- [x] `chk-fluency-focused` (focused): Kiểm thử domain fluency, ModelAudioPlayer, GuidedShadowing, SpokenResponse, FluencyDrillSession, TodayPage và App — pass (2026-11-28 15:57:21 +07:00)
- [x] `check-suite` (full): Chạy toàn bộ Vitest suite của dự án — pass (2026-11-28 15:58:03 +07:00)
- [x] `chk-build-lint` (focused): Kiểm tra lint, build và đồng bộ release 1.4.0 — pass (2026-11-28 15:57:07 +07:00)

## Decisions

- **dec-ffs-1** — Áp dụng cơ chế rút dần gợi ý 3 mức độ (Dễ / Vừa / Khó) tham khảo từ lộ trình luyện tập của ForumFlash Study vào luyện cụm câu và phản xạ
  - _Why:_ Khảo sát https://www.forumflashstudy.com/roadmap/ngu-phap/a1 cho thấy chia 3 mức độ giữ gợi ý -> ẩn dần -> tự nhớ giúp người học chuyển mượt từ có scaffold sang nói độc lập.

## Evidence

- `chk-build-lint` — pass (2026-11-28 15:57:07 +07:00): lint, tsc/vite build, and check-release v1.4.0 passed cleanly
- `chk-fluency-focused` — pass (2026-11-28 15:57:21 +07:00): All 8 P1b focused test files passed cleanly
- `check-suite` — pass (2026-11-28 15:58:03 +07:00): Full vitest test suite passed cleanly
