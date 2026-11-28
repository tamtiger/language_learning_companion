# P1a: Lõi Chunk & Vocab SRS và hàng đợi ôn nhanh 3 phút mỗi ngày

- **ID:** 20261128-130918-p1-chunk-vocab-srs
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

Xây dựng hệ thống Spaced Repetition (SRS) ở cấp độ cụm câu (sentence chunks) và từ vựng, tự động gom từ bài học cộng thêm nút lưu cụm khó để tạo phiên ôn tập chủ động (active recall) 3 phút mỗi ngày ngay trên TodayPage.

## Non-goals

- Không gửi dữ liệu thẻ học lên server
- Chưa tích hợp STT hoặc AI chấm câu (P2)

## Relevant paths

- `src/domain/progress/progress.ts`
- `src/features/lesson/SectionRenderer.tsx`
- `src/features/today/TodayPage.tsx`
- `src/infrastructure/storage/progress_storage.ts`
- `src/shared/hooks/use_app_store.ts`
- `src/types/progress.ts`

## Relevant specs

- `ARCHITECTURE.md`
- `PRODUCT.md`

## Artifacts

- [`prd.md`](./prd.md) — outcome, scope, acceptance criteria narrative.
- [`plan.md`](./plan.md) — implementation checklist and slices.

## Acceptance criteria

- [ ] `ac-1` (pending): Domain SRS thuần (nhận clock) tính lịch ôn và phân loại trạng thái nhớ (Quên / Khó / Nhớ tốt) cho từng cụm câu/từ vựng từ dữ liệu bài học.
- [ ] `ac-2` (pending): Lưu trữ tiến độ SRS tương thích ngược với local storage/backup v5 và có nút 'Lưu để ôn' ngay trên các cụm câu/từ vựng trong SectionRenderer và GuidedShadowing.
- [ ] `ac-3` (pending): Phiên ôn nhanh 3 phút dạng active recall (nghe/gợi ý tiếng Việt -> tự nói hoặc gõ lại cụm tiếng Anh) hoạt động từ TodayPage; toàn bộ test, lint và build pass.
- [ ] `ac-4` (pending): Hỗ trợ nút '+ Ôn tập' 1-click trên cả từ vựng, cụm câu lẫn câu ví dụ trong bài học; cho phép tự tạo bộ thẻ cá nhân bằng 3 cách (Nhập tay, Dán danh sách từ Word/Excel/Docs, Nhập file CSV/JSON); hiển thị chuỗi ngày học nhẹ (T2–CN) ghi nhận khi hoàn tất phiên ôn thẻ 3 phút.

## Required checks

- [ ] `chk-srs-focused` (focused): Kiểm thử domain SRS, storage migration và luồng ôn nhanh trên TodayPage — chưa chạy / not yet run
- [ ] `check-suite` (full): Chạy toàn bộ Vitest suite của dự án — chưa chạy / not yet run
- [ ] `chk-build-lint` (focused): Kiểm tra lint, build và đồng bộ release/changelog — chưa chạy / not yet run

## Decisions

- **dec-ffs-1** — Áp dụng mô hình bộ thẻ ôn tập linh hoạt (+ Ôn tập trên từ và câu ví dụ, nhập tay/dán danh sách/nhập file) và chuỗi ngày học nhẹ T2–CN tham khảo từ ForumFlash Study
  - _Why:_ Khảo sát trực tiếp https://www.forumflashstudy.com/review cho thấy thao tác + Ôn tập tại chỗ và dán danh sách từ Word/Excel/Docs giảm mạnh ma sát xây kho SRS cá nhân.
- **dec-storage-v6** — Thiết kế một lần nâng cấp lên storageVersion: 6 ngay tại P1a (migrate sạch v3/v4/v5 -> v6) để dùng chung cho cả P1a, P2 và P3
  - _Why:_ Tránh sinh ra 3 tầng migration liên tiếp (v6 -> v7 -> v8) do Zod schema .strict() trong progress_storage.ts.

## Evidence

_None recorded yet._
