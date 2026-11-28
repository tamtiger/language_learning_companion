# P2: Phản hồi sửa lỗi thực chất bằng Local STT và Opt-in AI Coach

- **ID:** 20261128-130920-p2-stt-and-opt-in-ai-coach
- **Mode:** full
- **Epic:** 20261128-130916-fast-language-acquisition-redesign
- **Status:** planning/planning
- **Created:** 2026-11-28 13:09:16 +07:00
- **Updated:** 2026-11-28 13:56:37 +07:00

**Verdict:** PENDING — 0/5 acceptance criteria met

## Summary

| Item | Progress | Details |
| --- | --- | --- |
| Acceptance criteria | 0% | 0/5 met or waived |
| Required checks | 0% | 0/3 passed |
| Residual risks | 1 | risk-p2-privacy: high |

## Goal

Giải quyết tình trạng tự chấm mù bằng cách thêm Live Speech-to-Text (opt-in trên trình duyệt) và AI Coach tùy chọn (BYOK API key hoặc Local LLM như Ollama) trả phản hồi sửa câu 3 ý ngắn gọn, vẫn giữ 100% chế độ offline fallback khi không bật.

## Non-goals

- Không bắt buộc API key hay kết nối mạng để sử dụng các tính năng học cốt lõi
- Không gửi dữ liệu khi người dùng chưa bật opt-in rõ ràng

## Relevant paths

- `ARCHITECTURE.md`
- `PRODUCT.md`
- `README.md`
- `src/features/practice/CapabilityTask.tsx`
- `src/features/practice/SpokenResponse.tsx`
- `src/features/settings/Settings.tsx`
- `src/infrastructure/storage/progress_storage.ts`
- `src/shared/hooks/use_app_store.ts`

## Relevant specs

- `ARCHITECTURE.md`
- `PRODUCT.md`

## Artifacts

- [`prd.md`](./prd.md) — outcome, scope, acceptance criteria narrative.
- [`plan.md`](./plan.md) — implementation checklist and slices.

## Acceptance criteria

- [ ] `ac-1` (pending): SpokenResponse hỗ trợ opt-in SpeechRecognition hiển thị live transcript chỉ trong phiên hiện tại, tốc độ nói (WPM) và đối chiếu ý/từ khóa chính.
- [ ] `ac-2` (pending): Settings cho phép cấu hình opt-in AI Coach (Local LLM endpoint hoặc BYOK API key); sau khi nói/viết có thể nhận phản hồi 3 ý (đạt ý chưa, cách nói tự nhiên hơn, 1 lỗi lặp cần lưu SRS 1-click).
- [ ] `ac-3` (pending): Khi tắt opt-in hoặc offline, app vận hành 100% cục bộ không lỗi và không phát sinh request mạng; toàn bộ test, lint và build pass.
- [ ] `ac-4` (pending): AI Coach (khi bật opt-in) trả thêm bản viết/nói lại dựa trên chính ý của người học (Personalized Rewrite) kèm bảng từ/cụm nâng cấp thay vì chỉ hiện bài mẫu cố định.
- [ ] `ac-5` (pending): Bổ sung công cụ Tra cứu nhanh từ/cụm 1–4 từ hiển thị cách dùng riêng trong Speaking vs Writing, lỗi người Việt hay gặp, câu mẫu và nút '+ Ôn tập' 1-click; cập nhật đồng bộ PRODUCT.md và ARCHITECTURE.md.

## Required checks

- [ ] `chk-feedback-focused` (focused): Kiểm thử SpokenResponse STT, Settings AI config và phản hồi trong CapabilityTask — chưa chạy / not yet run
- [ ] `check-suite` (full): Chạy toàn bộ Vitest suite của dự án — chưa chạy / not yet run
- [ ] `chk-build-lint` (focused): Kiểm tra lint, build và đồng bộ release/changelog — chưa chạy / not yet run

## Decisions

- **dec-ffs-1** — Áp dụng mô hình Personalized Rewrite từ chính bài của người học kèm bảng cụm từ nâng cấp và công cụ Tra cứu từ theo ngữ cảnh Speaking/Writing từ ForumFlash Study
  - _Why:_ Khảo sát https://www.forumflashstudy.com/cong-cu cho thấy việc viết lại từ chính ý của người học và chỉ ra lỗi hay gặp theo từng ngữ cảnh Speaking/Writing thực dụng hơn việc chỉ đưa một bài mẫu tĩnh.
- **dec-key-isolation** — Tuyệt đối không xuất API key ra file backup JSON; cập nhật minh bạch PRODUCT.md và ARCHITECTURE.md về cơ chế 100% local-only mặc định kèm Opt-in Local LLM/BYOK
  - _Why:_ Bảo vệ bí mật của người dùng khi chia sẻ file backup và tránh mâu thuẫn với tài liệu kiến trúc hiện hành.

## Residual risks

- **risk-p2-privacy** (high) — Cần chốt chính sách lưu/không lưu API key và ranh giới gửi text ra ngoài (Local LLM vs BYOK) với người dùng trước khi đưa member này sang ready.

## Evidence

_None recorded yet._
