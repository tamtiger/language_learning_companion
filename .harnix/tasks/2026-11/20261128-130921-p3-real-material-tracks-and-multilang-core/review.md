# P3: Nội dung 80/20, học từ tài liệu thật và kiến trúc đa ngôn ngữ

- **ID:** 20261128-130921-p3-real-material-tracks-and-multilang-core
- **Mode:** full
- **Epic:** 20261128-130916-fast-language-acquisition-redesign
- **Status:** planning/planning
- **Created:** 2026-11-28 13:09:16 +07:00
- **Updated:** 2026-11-28 13:56:37 +07:00

**Verdict:** PENDING — 0/4 acceptance criteria met

## Summary

| Item | Progress | Details |
| --- | --- | --- |
| Acceptance criteria | 0% | 0/4 met or waived |
| Required checks | 0% | 0/3 passed |

## Goal

Mở rộng app từ 12 bài SWE B1–B2 thành nền tảng học tiếng Anh 80/20 (A2–C1, giao tiếp & công việc chung song song track SWE), cho phép người học dán tài liệu thật vào để tự tạo bài shadowing/SRS cục bộ, và tách cấu hình ngôn ngữ để sẵn sàng mở rộng đa ngôn ngữ.

## Non-goals

- Chưa sản xuất hàng loạt khóa học ngoại ngữ thứ hai ngoài tiếng Anh trong task này (chỉ chuẩn hóa kiến trúc và kiểm chứng bằng fixture)

## Relevant paths

- `src/app/App.tsx`
- `src/content/catalog.ts`
- `src/content/normalization.ts`
- `src/content/schema.ts`
- `src/features/catalog/CatalogPage.tsx`
- `src/features/settings/Settings.tsx`
- `src/features/today/TodayPage.tsx`

## Relevant specs

- `ARCHITECTURE.md`
- `CONTENT.md`
- `PRODUCT.md`

## Artifacts

- [`prd.md`](./prd.md) — outcome, scope, acceptance criteria narrative.
- [`plan.md`](./plan.md) — implementation checklist and slices.

## Acceptance criteria

- [ ] `ac-1` (pending): Tách cấu hình targetLanguage (mặc định 'en'), nativeLanguage ('vi'), locale TTS và bộ đếm đơn vị (word vs character) khỏi component UI hardcode.
- [ ] `ac-2` (pending): Có luồng Quick Placement 2 phút chọn trình độ/mục tiêu và gói nội dung tiếng Anh giao tiếp & công việc 80/20 song song track Software Engineer hiện có.
- [ ] `ac-3` (pending): Tính năng 'Học từ tài liệu của bạn' cho phép dán đoạn text/email/transcript thật tại local để tách câu luyện nghe/shadowing và đẩy cụm câu vào SRS; toàn bộ test, lint và build pass.
- [ ] `ac-4` (pending): Có Bài kiểm tra vượt cấp theo chặng/chủ đề (Test-out) bên cạnh Quick Placement để bỏ qua nội dung đã vững và gợi ý đúng trình độ i+1 mà không khóa cứng các bài học khác.

## Required checks

- [ ] `chk-multilang-focused` (focused): Kiểm thử content schema/normalization, catalog track filter và flow tạo bài từ tài liệu cá nhân — chưa chạy / not yet run
- [ ] `check-suite` (full): Chạy toàn bộ Vitest suite của dự án — chưa chạy / not yet run
- [ ] `chk-build-lint` (focused): Kiểm tra lint, build và đồng bộ release/changelog — chưa chạy / not yet run

## Decisions

- **dec-ffs-1** — Áp dụng cơ chế Bài kiểm tra vượt cấp theo chặng/chủ đề (Test-out) của ForumFlash Study nhưng không khóa tuyến tính các bài học
  - _Why:_ Khảo sát https://www.forumflashstudy.com/roadmap/ngu-phap/a1 cho thấy bài vượt cấp giúp người học có nền tảng bỏ qua phần đã biết để vào đúng vùng i+1, nhưng cần bỏ việc khóa bài tuyến tính để giữ tốc độ tự do cho người đi làm.

## Evidence

_None recorded yet._
