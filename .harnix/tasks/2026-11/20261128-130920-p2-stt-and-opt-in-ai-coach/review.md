# P2: Phản hồi sửa lỗi thực chất bằng Local STT và Opt-in AI Coach

- **ID:** 20261128-130920-p2-stt-and-opt-in-ai-coach
- **Mode:** full
- **Epic:** 20261128-130916-fast-language-acquisition-redesign
- **Status:** completed/finishing
- **Created:** 2026-11-28 13:09:16 +07:00
- **Updated:** 2026-11-28 16:08:03 +07:00

**Verdict:** PASS — all acceptance criteria met or waived

## Summary

| Item | Progress | Details |
| --- | --- | --- |
| Acceptance criteria | 100% | 5/5 met or waived |
| Required checks | 100% | 3/3 passed |
| Residual risks | 1 | risk-p2-privacy: high |

## Goal

Giải quyết tình trạng tự chấm mù bằng cách thêm Live Speech-to-Text (opt-in trên trình duyệt) và AI Coach tùy chọn (BYOK API key hoặc Local LLM như Ollama) trả phản hồi sửa câu 3 ý ngắn gọn, vẫn giữ 100% chế độ offline fallback khi không bật.

## Non-goals

- Không bắt buộc API key hay kết nối mạng để sử dụng các tính năng học cốt lõi
- Không gửi dữ liệu khi người dùng chưa bật opt-in rõ ràng

## Relevant paths

- `ARCHITECTURE.md`
- `CHANGELOG.md`
- `PRODUCT.md`
- `README.md`
- `package-lock.json`
- `package.json`
- `scripts/check-release.mjs`
- `src/app/App.test.tsx`
- `src/domain/learning/ai_coach_feedback.test.ts`
- `src/domain/learning/ai_coach_feedback.ts`
- `src/domain/learning/phrase_lookup.test.ts`
- `src/domain/learning/phrase_lookup.ts`
- `src/features/lesson/LessonFlow.tsx`
- `src/features/practice/AiCoachPanel.tsx`
- `src/features/practice/CapabilityTask.test.tsx`
- `src/features/practice/CapabilityTask.tsx`
- `src/features/practice/PhraseLookupPanel.test.tsx`
- `src/features/practice/PhraseLookupPanel.tsx`
- `src/features/practice/SpokenResponse.test.tsx`
- `src/features/practice/SpokenResponse.tsx`
- `src/features/practice/speech_recognition.ts`
- `src/features/settings/Settings.test.tsx`
- `src/features/settings/Settings.tsx`
- `src/features/today/TodayPage.test.tsx`
- `src/features/today/TodayPage.tsx`
- `src/infrastructure/ai/ai_coach.test.ts`
- `src/infrastructure/ai/ai_coach.ts`
- `src/infrastructure/ai/ai_coach_config.ts`
- `src/shared/hooks/use_app_store.test.ts`
- `src/shared/hooks/use_app_store.ts`

## Relevant specs

- `ARCHITECTURE.md`
- `PRODUCT.md`

## Artifacts

- [`prd.md`](./prd.md) — outcome, scope, acceptance criteria narrative.
- [`plan.md`](./plan.md) — implementation checklist and slices.

## Code impact

| File | Status | Changes |
| --- | --- | --- |
| `ARCHITECTURE.md` | modified | +16 / -14 |
| `CHANGELOG.md` | modified | +12 / -0 |
| `PRODUCT.md` | modified | +9 / -6 |
| `README.md` | modified | +10 / -8 |
| `package-lock.json` | modified | +2 / -2 |
| `package.json` | modified | +1 / -1 |
| `scripts/check-release.mjs` | modified | +1 / -1 |
| `src/app/App.test.tsx` | modified | +11 / -0 |
| `src/domain/learning/ai_coach_feedback.test.ts` | added | - |
| `src/domain/learning/ai_coach_feedback.ts` | added | - |
| `src/domain/learning/phrase_lookup.test.ts` | added | - |
| `src/domain/learning/phrase_lookup.ts` | added | - |
| `src/features/lesson/LessonFlow.tsx` | modified | +14 / -2 |
| `src/features/practice/AiCoachPanel.tsx` | added | - |
| `src/features/practice/CapabilityTask.test.tsx` | modified | +27 / -0 |
| `src/features/practice/CapabilityTask.tsx` | modified | +31 / -4 |
| `src/features/practice/PhraseLookupPanel.test.tsx` | added | - |
| `src/features/practice/PhraseLookupPanel.tsx` | added | - |
| `src/features/practice/SpokenResponse.test.tsx` | modified | +53 / -0 |
| `src/features/practice/SpokenResponse.tsx` | modified | +93 / -2 |
| `src/features/practice/speech_recognition.ts` | added | - |
| `src/features/settings/Settings.test.tsx` | modified | +24 / -0 |
| `src/features/settings/Settings.tsx` | modified | +149 / -2 |
| `src/features/today/TodayPage.tsx` | modified | +27 / -8 |
| `src/infrastructure/ai/ai_coach.test.ts` | added | - |
| `src/infrastructure/ai/ai_coach.ts` | added | - |
| `src/infrastructure/ai/ai_coach_config.ts` | added | - |
| `src/shared/hooks/use_app_store.test.ts` | modified | +20 / -0 |
| `src/shared/hooks/use_app_store.ts` | modified | +50 / -0 |

## Acceptance criteria

- [x] `ac-1` (met): SpokenResponse hỗ trợ opt-in SpeechRecognition hiển thị live transcript chỉ trong phiên hiện tại, tốc độ nói (WPM) và đối chiếu ý/từ khóa chính.
- [x] `ac-2` (met): Settings cho phép cấu hình opt-in AI Coach (Local LLM endpoint hoặc BYOK API key); sau khi nói/viết có thể nhận phản hồi 3 ý (đạt ý chưa, cách nói tự nhiên hơn, 1 lỗi lặp cần lưu SRS 1-click).
- [x] `ac-3` (met): Khi tắt opt-in hoặc offline, app vận hành 100% cục bộ không lỗi và không phát sinh request mạng; toàn bộ test, lint và build pass.
- [x] `ac-4` (met): AI Coach (khi bật opt-in) trả thêm bản viết/nói lại dựa trên chính ý của người học (Personalized Rewrite) kèm bảng từ/cụm nâng cấp thay vì chỉ hiện bài mẫu cố định.
- [x] `ac-5` (met): Bổ sung công cụ Tra cứu nhanh từ/cụm 1–4 từ hiển thị cách dùng riêng trong Speaking vs Writing, lỗi người Việt hay gặp, câu mẫu và nút '+ Ôn tập' 1-click; cập nhật đồng bộ PRODUCT.md và ARCHITECTURE.md.

## Required checks

- [x] `chk-feedback-focused` (focused): Kiểm thử STT, AI Coach, Tra cứu 1-4 từ, Settings và Store — pass (2026-11-28 16:07:21 +07:00)
- [x] `check-suite` (full): Chạy toàn bộ Vitest suite của dự án — pass (2026-11-28 16:08:01 +07:00)
- [x] `chk-build-lint` (focused): Kiểm tra lint, build, docs và đồng bộ release 1.5.0 — pass (2026-11-28 16:07:00 +07:00)

## Decisions

- **dec-ffs-1** — Áp dụng mô hình Personalized Rewrite từ chính bài của người học kèm bảng cụm từ nâng cấp và công cụ Tra cứu từ theo ngữ cảnh Speaking/Writing từ ForumFlash Study
  - _Why:_ Khảo sát https://www.forumflashstudy.com/cong-cu cho thấy việc viết lại từ chính ý của người học và chỉ ra lỗi hay gặp theo từng ngữ cảnh Speaking/Writing thực dụng hơn việc chỉ đưa một bài mẫu tĩnh.
- **dec-key-isolation** — Tuyệt đối không xuất API key ra file backup JSON; cập nhật minh bạch PRODUCT.md và ARCHITECTURE.md về cơ chế 100% local-only mặc định kèm Opt-in Local LLM/BYOK
  - _Why:_ Bảo vệ bí mật của người dùng khi chia sẻ file backup và tránh mâu thuẫn với tài liệu kiến trúc hiện hành.

## Residual risks

- **risk-p2-privacy** (high) — Cần chốt chính sách lưu/không lưu API key và ranh giới gửi text ra ngoài (Local LLM vs BYOK) với người dùng trước khi đưa member này sang ready.

## Evidence

- `chk-build-lint` — pass (2026-11-28 16:07:00 +07:00): lint, tsc/vite build, and check-release v1.5.0 passed cleanly _(1 earlier rerun not shown; see task.json for full history)_
- `chk-feedback-focused` — pass (2026-11-28 16:07:21 +07:00): All 9 P2 focused test files passed cleanly
- `check-suite` — pass (2026-11-28 16:08:01 +07:00): Full vitest test suite passed cleanly
