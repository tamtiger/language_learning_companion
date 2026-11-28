# P1b: Luyện phản xạ Fluency 60-45-30s và nâng cấp Listening/Shadowing Player

- **ID:** 20261128-130919-p1-fluency-drill-and-listening-player
- **Mode:** full
- **Epic:** 20261128-130916-fast-language-acquisition-redesign
- **Status:** planning/planning
- **Created:** 2026-11-28 13:09:16 +07:00
- **Updated:** 2026-11-28 13:56:36 +07:00

**Verdict:** PENDING — 0/4 acceptance criteria met

## Summary

| Item | Progress | Details |
| --- | --- | --- |
| Acceptance criteria | 0% | 0/4 met or waived |
| Required checks | 0% | 0/3 passed |

## Goal

Bổ sung bài tập Fluency Drill (nói lặp lại cùng một ý với thời gian rút dần 60s -> 45s -> 30s) để bỏ thói quen dịch ngầm trong đầu, đồng thời nâng cấp trình phát audio (tốc độ 0.75x–1.25x, lặp câu A-B loop, dictation cụm từ nối âm).

## Non-goals

- Chưa tích hợp Speech-to-Text hoặc chấm AI (P2)

## Relevant paths

- `src/features/practice/GuidedShadowing.tsx`
- `src/features/practice/ModelAudioPlayer.tsx`
- `src/features/practice/SpokenResponse.tsx`
- `src/features/practice/model_audio.ts`
- `src/features/today/TodayPage.tsx`

## Relevant specs

- `ARCHITECTURE.md`
- `PRODUCT.md`

## Artifacts

- [`prd.md`](./prd.md) — outcome, scope, acceptance criteria narrative.
- [`plan.md`](./plan.md) — implementation checklist and slices.

## Acceptance criteria

- [ ] `ac-1` (pending): Chế độ Fluency Drill cho phép thực hiện 3 lượt nói liên tiếp cùng một chủ đề với bộ đếm rút dần 60s -> 45s -> 30s và ghi nhận thời lượng từng lượt.
- [ ] `ac-2` (pending): ModelAudioPlayer hỗ trợ dải tốc độ 0.75x/0.9x/1x/1.15x/1.25x, nút lặp lại cụm/câu và tùy chọn ngắt nhịp để nhại theo mượt mà.
- [ ] `ac-3` (pending): Có bài tập nghe điền cụm từ ngắn (micro-dictation) tập trung vào từ chức năng/nối âm; toàn bộ test, lint và build pass.
- [ ] `ac-4` (pending): Hỗ trợ 3 mức rút dần gợi ý (Dễ / Vừa / Khó) khi luyện cụm câu và phản xạ: Dễ giữ đủ mẫu và gợi ý, Vừa ẩn các slot chính để tự điền/nói, Khó chỉ giữ tình huống hoặc gợi ý tiếng Việt.

## Required checks

- [ ] `chk-fluency-focused` (focused): Kiểm thử ModelAudioPlayer, GuidedShadowing và SpokenResponse/Fluency — chưa chạy / not yet run
- [ ] `check-suite` (full): Chạy toàn bộ Vitest suite của dự án — chưa chạy / not yet run
- [ ] `chk-build-lint` (focused): Kiểm tra lint, build và đồng bộ release/changelog — chưa chạy / not yet run

## Decisions

- **dec-ffs-1** — Áp dụng cơ chế rút dần gợi ý 3 mức độ (Dễ / Vừa / Khó) tham khảo từ lộ trình luyện tập của ForumFlash Study vào luyện cụm câu và phản xạ
  - _Why:_ Khảo sát https://www.forumflashstudy.com/roadmap/ngu-phap/a1 cho thấy chia 3 mức độ giữ gợi ý -> ẩn dần -> tự nhớ giúp người học chuyển mượt từ có scaffold sang nói độc lập.

## Evidence

_None recorded yet._
