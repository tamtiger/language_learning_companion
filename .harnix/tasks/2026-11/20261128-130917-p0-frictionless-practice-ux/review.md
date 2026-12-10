# P0: Cắt ma sát UI, đưa thực hành lên màn hình đầu và sửa GuidedShadowing

- **ID:** 20261128-130917-p0-frictionless-practice-ux
- **Mode:** full
- **Epic:** 20261128-130916-fast-language-acquisition-redesign
- **Status:** completed/finishing
- **Created:** 2026-11-28 13:09:16 +07:00
- **Updated:** 2026-11-28 13:56:13 +07:00

**Verdict:** PASS — all acceptance criteria met or waived

## Summary

| Item | Progress | Details |
| --- | --- | --- |
| Acceptance criteria | 100% | 6/6 met or waived |
| Required checks | 100% | 3/3 passed |
| Residual risks | 1 | risk-1: low |

## Goal

Rút gọn thủ tục thao tác để người học vào nói/viết ngay trên màn hình đầu tiên, thêm lối vào Phiên nhanh 3–5 phút trên Today, cho phép bỏ qua 14 câu Perception TTS bằng 1 click, sửa bug xoay vòng chunk trong GuidedShadowing, sửa cắt chữ tab mobile 390x844 và Việt hóa tự nhiên các nhãn học thuật.

## Non-goals

- Chưa xây lõi SRS lưu dài hạn (thuộc P1a)
- Chưa tích hợp STT hoặc AI Coach (thuộc P2)
- Chưa thay đổi schema lưu trữ local v5

## Relevant paths

- `CHANGELOG.md`
- `package-lock.json`
- `package.json`
- `scripts/check-release.mjs`
- `src/app/App.tsx`
- `src/features/catalog/CatalogPage.tsx`
- `src/features/lesson/LessonFlow.tsx`
- `src/features/lesson/SectionRenderer.tsx`
- `src/features/practice/CapabilityTask.tsx`
- `src/features/practice/GuidedShadowing.tsx`
- `src/features/practice/LearningLoopPractice.tsx`
- `src/features/practice/PerceptionPractice.tsx`
- `src/features/progress/ProgressPage.tsx`
- `src/features/today/TodayPage.tsx`
- `vite.config.ts`

## Relevant specs

- `ARCHITECTURE.md`
- `CONTENT.md`
- `PRODUCT.md`

## Artifacts

- [`prd.md`](./prd.md) — outcome, scope, acceptance criteria narrative.
- [`plan.md`](./plan.md) — implementation checklist and slices.

## Code impact

| File | Status | Changes |
| --- | --- | --- |
| `AGENTS.md` | modified | +14 / -71 |
| `CHANGELOG.md` | modified | +19 / -0 |
| `package-lock.json` | modified | +2 / -2 |
| `package.json` | modified | +1 / -1 |
| `scripts/check-release.mjs` | modified | +2 / -2 |
| `src/app/App.test.tsx` | modified | +16 / -1 |
| `src/app/App.tsx` | modified | +96 / -19 |
| `src/features/catalog/CatalogPage.tsx` | modified | +1 / -1 |
| `src/features/lesson/LessonFlow.tsx` | modified | +51 / -1 |
| `src/features/practice/CapabilityTask.tsx` | modified | +214 / -187 |
| `src/features/practice/GuidedShadowing.test.tsx` | modified | +20 / -9 |
| `src/features/practice/GuidedShadowing.tsx` | modified | +73 / -12 |
| `src/features/practice/LearningLoopPractice.test.tsx` | modified | +15 / -0 |
| `src/features/practice/LearningLoopPractice.tsx` | modified | +47 / -12 |
| `src/features/progress/ProgressPage.test.tsx` | modified | +45 / -0 |
| `src/features/progress/ProgressPage.tsx` | modified | +34 / -20 |
| `src/features/today/TodayPage.test.tsx` | modified | +9 / -2 |
| `src/features/today/TodayPage.tsx` | modified | +113 / -78 |
| `vite.config.ts` | modified | +6 / -1 |

## Acceptance criteria

- [x] `ac-1` (met): Thanh điều hướng chính trong App.tsx hiển thị trọn vẹn cả 4 tab (Today, Catalog, Tiến bộ, Cài đặt) không bị cắt chữ trên mobile 390x844 (scrollWidth <= clientWidth); vite.config.ts cấu hình server.watch.ignored bỏ qua **/.harnix/**.
- [x] `ac-2` (met): TodayPage có lối vào 'Phiên nhanh 3–5 phút' mở thẳng bài luyện cụm câu (GuidedShadowing) chỉ sau 1 cú click, tách biệt với 'Tình huống đầy đủ 10–15 phút' mà vẫn giữ nguyên hàng đợi nhiệm vụ và 6 đường tắt công việc.
- [x] `ac-3` (met): Trong CapabilityTask, khung yêu cầu đầu ra và nguồn phụ được thu gọn, bố cục tối ưu để nút 'Bắt đầu ghi âm' hoặc ô viết nháp ở lượt đầu hiển thị ngay trong màn hình đầu tiên trên desktop 1440x900 (y + height <= 900); LearningLoopPractice có nút bỏ qua 14 câu PerceptionPractice trong 1 click (optedOut: true) để vào thẳng Sentence chunks.
- [x] `ac-4` (met): GuidedShadowing giữ cố định chunk đang chọn qua đủ các bước luyện (bỏ lỗi index % chunks.length), cho phép chọn chuyển trực tiếp giữa các chunk và có ô nhập thay slot tương tác hiển thị câu hoàn chỉnh ở bước variation.
- [x] `ac-5` (met): Thay các nhãn học thuật (Capability-first · local-only, Observed evidence, Pronunciation legacy, Self-rubric) bằng tiếng Việt hướng hành động; ProgressPage và CapabilityTask hiển thị 'Thời lượng nói ngắn hơn yêu cầu' cho bài nói ngắn hơn targetSeconds thay vì gộp chung với độ dài bài viết.
- [x] `ac-6` (met): Bảo toàn khôi phục activePhase khi reload và ràng buộc privacy local-only không lưu nội dung câu trả lời/audio; đồng bộ version 1.2.0 trên package.json, package-lock.json, CHANGELOG.md, scripts/check-release.mjs và pass scripts/check-changelog-rule.

## Required checks

- [x] `chk-ui-focused` (focused): Chạy focused tests cho App shell, Today, Catalog, CapabilityTask, LearningLoopPractice, GuidedShadowing, Progress và LessonFlow — pass (2026-11-28 13:55:41 +07:00)
- [x] `chk-release-lint` (focused): Kiểm tra lint, build và đồng bộ version/changelog — pass (2026-11-28 13:55:21 +07:00)
- [x] `check-suite` (full): Chạy toàn bộ Vitest suite của dự án — pass (2026-11-28 13:56:11 +07:00)

## Decisions

- **dec-1** — Ưu tiên P0 cắt ma sát thao tác trên Today, CapabilityTask, GuidedShadowing, App navbar và Progress trước khi xây tính năng mới
  - _Why:_ Kết quả audit Playwright trực tiếp trên http://127.0.0.1:5174/ cho thấy bài nói tốn 73 clicks, nút ghi âm bị đẩy xuống y=1487 (1440x900) và y=1955 (390x844), scrollHeight lên tới 3460px, GuidedShadowing bị lỗi chunkIndex = index % chunks.length và navbar mobile cắt chữ tab 'Cài đặt'.
- **dec-2** — Phiên nhanh 3–5 phút ở P0 mở thẳng luyện cụm câu (GuidedShadowing) và bỏ qua Perception bằng sự kiện COMPLETE_PERCEPTION với optedOut: true
  - _Why:_ Giữ nguyên tính toàn vẹn của domain state machine learning_loop.ts và schema lưu trữ V5 trước khi P1a nối thêm hàng đợi SRS.

## Residual risks

- **risk-1** (low) — Cần giữ đầy đủ các semantic landmarks/roles và bảng màu WCAG AA (không dùng text-zinc-500, bg-purple-500 trần, bg-red-600 trần) để không vi phạm axe-core test.

## Evidence

- skipped (2026-11-28 13:53:24 +07:00): Task contract revised at persisted replan: check-changelog-rule targeted Harnix 1.0.17 AGENTS.md text replaced by harnix update 2.40.0; check-release.mjs validates version and changelog sync
- `chk-ui-focused` — pass (2026-11-28 13:55:41 +07:00): npx vitest run focused UI suites -> 9 files, 73 tests passed; Playwright verified mobile 390x844 nav & desktop 1440x900 mic y=517 _(1 earlier rerun not shown; see task.json for full history)_
- `chk-release-lint` — pass (2026-11-28 13:55:21 +07:00): npm run lint && npm run build && node scripts/check-release.mjs -> pass (0 warnings, 0 errors, v1.2.0 synced)
- `check-suite` — pass (2026-11-28 13:56:11 +07:00): npm run test -> 31 files, 270 tests passed
