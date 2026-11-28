# Implementation Plan: P2: Phản hồi sửa lỗi thực chất bằng Local STT và Opt-in AI Coach

## Execution Slices

### Slice 1: Domain phản hồi/tra cứu & AI Coach client tách biệt bí mật
- [x] Xây dựng `src/domain/learning/ai_coach_feedback.ts`, `phrase_lookup.ts` và `src/infrastructure/ai/ai_coach_config.ts`, `ai_coach.ts` kèm unit tests

### Slice 2: Store helper SRS, Browser Live STT & WPM trên SpokenResponse
- [x] Thêm `saveCoachSrsCard` vào `use_app_store.ts`, tạo `speech_recognition.ts`, cập nhật `SpokenResponse.tsx` cùng tests

### Slice 3: AiCoachPanel, tích hợp CapabilityTask self-feedback & Settings AI Coach
- [x] Tạo `AiCoachPanel.tsx`, nối vào `CapabilityTask.tsx`, thêm cấu hình Opt-in AI Coach & bảo vệ BYOK key trong `Settings.tsx` cùng tests

### Slice 4: Công cụ Tra cứu nhanh 1–4 từ & Tích hợp Today / LessonFlow
- [x] Tạo `PhraseLookupPanel.tsx` (+ tests) và tích hợp vào `TodayPage.tsx`, `LessonFlow.tsx`, `App.test.tsx`

### Slice 5: Đồng bộ tài liệu (PRODUCT/ARCHITECTURE/README), Release 1.5.0, Playwright QA & Verification
- [x] Cập nhật `PRODUCT.md`, `ARCHITECTURE.md`, `README.md`, đồng bộ `1.5.0` (`CHANGELOG.md`, `package.json`, `package-lock.json`, `check-release.mjs`) và kiểm tra live UI qua Playwright
- [x] [chk-feedback-focused] Kiểm thử nhóm STT, AI Coach, Lookup, Settings, Store và App (`npx vitest run src/domain/learning/ai_coach_feedback.test.ts src/domain/learning/phrase_lookup.test.ts src/infrastructure/ai/ai_coach.test.ts src/features/practice/SpokenResponse.test.tsx src/features/practice/CapabilityTask.test.tsx src/features/practice/PhraseLookupPanel.test.tsx src/features/settings/Settings.test.tsx src/shared/hooks/use_app_store.test.ts src/app/App.test.tsx`)
- [x] [chk-build-lint] Kiểm tra lint, build và release 1.5.0 (`npm run lint && npm run build && node scripts/check-release.mjs`)
- [x] [check-suite] Chạy toàn bộ Vitest suite của dự án (`npm run test`)

## Guardrails & Invariants
- Tuyệt đối không xuất API key ra backup JSON và không gửi request khi opt-in tắt.
- Audio, transcript và bài làm chỉ nằm trong bộ nhớ phiên.

## Verification Matrix
| Criterion | Check ID | Command | Scope |
|---|---|---|---|
| ac-1, ac-2, ac-3, ac-4, ac-5 | chk-feedback-focused | `npx vitest run src/domain/learning/ai_coach_feedback.test.ts src/domain/learning/phrase_lookup.test.ts src/infrastructure/ai/ai_coach.test.ts src/features/practice/SpokenResponse.test.tsx src/features/practice/CapabilityTask.test.tsx src/features/practice/PhraseLookupPanel.test.tsx src/features/settings/Settings.test.tsx src/shared/hooks/use_app_store.test.ts src/app/App.test.tsx` | focused |
| ac-3, ac-5 | chk-build-lint | `npm run lint && npm run build && node scripts/check-release.mjs` | focused |
| ac-1, ac-2, ac-3, ac-4, ac-5 | check-suite | `npm run test` | full |
