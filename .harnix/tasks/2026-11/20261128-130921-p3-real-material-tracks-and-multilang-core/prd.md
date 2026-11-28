# PRD: P3: Nội dung 80/20, học từ tài liệu thật và kiến trúc đa ngôn ngữ

## 1. Context & Problem Statement (Bối cảnh & Vấn đề)
Mặc dù app đã có 12 bài SWE B1–B2 cùng 6 bài phát âm tham khảo, người học phổ thông hoặc mới bắt đầu ở mức A2 cần một đường vào tiếng Anh giao tiếp & công việc chung 80/20 song song track SWE, kèm bài định vị nhanh 2 phút và vượt cấp không khóa bài (Test-out), khả năng học trực tiếp từ tài liệu thật (email/transcript), và kiến trúc cấu hình đa ngôn ngữ sạch sẽ để sẵn sàng mở rộng ngoài tiếng Anh.

## 2. Scope & Boundaries (Phạm vi & Ranh giới)
- **In-Scope**:
  - `src/domain/language/language_config.ts`: cấu hình thuần `targetLanguage` (mặc định `'en'`, sẵn sàng `ja`/`zh`/`ko`/`es`/`fr`/`de`), `nativeLanguage` (`'vi'`/`'en'`), `ttsLocale`, `sttLocale`, và chế độ đếm `word` vs `character`.
  - `src/infrastructure/storage/learner_preferences.ts`: lưu cục bộ tùy chọn ngôn ngữ, track ưu tiên và danh sách chặng đã vượt cấp (sidecar không phá `ProgressEnvelope` v6).
  - `src/content/schema.ts` & `normalization.ts`: mở rộng `cefrLevel` gồm `'A2'`, thêm metadata `targetLanguage`, `nativeLanguage`, `track` với giá trị mặc định an toàn; bảo toàn 18 lesson JSON SWE gốc (`catalog.ts`).
  - `src/content/core_80_20_track.ts`: bổ sung gói bài học tiếng Anh 80/20 (A2–C1, giao tiếp & công việc chung) chuẩn v3 song song track SWE.
  - `src/domain/learning/placement.ts` & `PlacementAndTestOutModal.tsx`: Quick Placement 2 phút và Kiểm tra vượt cấp Test-out theo chặng (A2/B1/B2) để gợi ý đúng vùng `i+1` mà không khóa bất kỳ bài học nào khác.
  - `src/domain/learning/custom_material.ts` & `CustomMaterialSession.tsx`: "Học từ tài liệu của bạn" — tách câu từ text/email/transcript thật ngay tại local thành chunks luyện `GuidedShadowing` + lưu SRS 1-click / hàng loạt.
  - Tích hợp `TodayPage.tsx`, `CatalogPage.tsx` (bộ lọc Track + A2), `Settings.tsx` (cấu hình đa ngôn ngữ), `CapabilityTask.tsx`, `SpokenResponse.tsx`, `App.tsx`, đồng bộ docs và release `2.0.0`.
- **Out-of-Scope (Non-Goals)**:
  - Chưa sản xuất hàng loạt khóa học ngoại ngữ thứ hai ngoài tiếng Anh trong task này (chỉ chuẩn hóa kiến trúc và kiểm chứng bằng fixture + `LanguageProfile`).

## 3. Anchored Acceptance Criteria (Tiêu chí Nghiệm thu Cốt lõi)
- **ac-1**: Tách cấu hình `targetLanguage` (mặc định `'en'`), `nativeLanguage` (`'vi'`), locale TTS/STT và bộ đếm đơn vị (`word` vs `character`) khỏi component UI hardcode.
- **ac-2**: Có luồng Quick Placement 2 phút chọn trình độ/mục tiêu và gói nội dung tiếng Anh giao tiếp & công việc 80/20 song song track Software Engineer hiện có.
- **ac-3**: Tính năng "Học từ tài liệu của bạn" cho phép dán đoạn text/email/transcript thật tại local để tách câu luyện nghe/shadowing và đẩy cụm câu vào SRS; toàn bộ test, lint và build pass, release `2.0.0`.
- **ac-4**: Có Bài kiểm tra vượt cấp theo chặng/chủ đề (Test-out) bên cạnh Quick Placement để bỏ qua nội dung đã vững và gợi ý đúng trình độ `i+1` mà không khóa cứng các bài học khác.

## 4. Architectural & Safety Constraints (Ràng buộc Kiến trúc & An toàn)
- Tách sạch domain đa ngôn ngữ, placement và custom material khỏi React/window/localStorage.
- Không làm gãy kiểm thử kho 18 bài SWE trong `catalog.test.ts` và `content_quality.test.ts`.
- Không khóa tuyến tính bài học khi người dùng làm Test-out hoặc Quick Placement; tuân thủ WCAG AA.
