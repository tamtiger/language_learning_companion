# PRD: P2: Phản hồi sửa lỗi thực chất bằng Local STT và Opt-in AI Coach

## 1. Context & Problem Statement (Bối cảnh & Vấn đề)
Khi luyện nói hoặc viết, người học tự chấm dựa trên model answer cố định dễ bị cảm giác tự chấm mù: không biết mình nói được bao nhiêu từ/phút (WPM), bỏ sót từ khóa nào, diễn đạt của riêng mình tự nhiên hơn ra sao, hay sắc thái khác nhau của một cụm từ giữa Speaking và Writing là gì. Giải pháp cần nâng cấp chất lượng phản hồi mà vẫn bảo toàn 100% chế độ offline/local-only mặc định và không làm rò rỉ bí mật.

## 2. Scope & Boundaries (Phạm vi & Ranh giới)
- **In-Scope**:
  - `src/domain/learning/ai_coach_feedback.ts` & `phrase_lookup.ts`: domain thuần chấm ý/tạo gợi ý offline fallback, prompt builder, parser Zod cho AI Coach (3 ý + Personalized Rewrite + Bảng từ/cụm nâng cấp), và công cụ tra cứu nhanh 1–4 từ Speaking vs Writing + lỗi người Việt hay gặp.
  - `src/infrastructure/ai/ai_coach_config.ts` & `ai_coach.ts`: tách biệt config (`language-companion-ai-coach-v1`) và BYOK API key (`sessionStorage`-only, không bao giờ nằm trong `ProgressEnvelope` hay backup JSON); client HTTP OpenAI-compatible với timeout và zero-fetch guarantee khi tắt opt-in.
  - `src/features/practice/speech_recognition.ts` & `SpokenResponse.tsx`: opt-in browser `SpeechRecognition`, live transcript chỉ trong phiên, tính WPM và đối chiếu `requiredElements`.
  - `src/features/practice/AiCoachPanel.tsx` & `CapabilityTask.tsx`: hiện bảng phản hồi 3 ý + Personalized Rewrite + Bảng cụm từ nâng cấp + nút `+ Lưu lỗi vào SRS` 1-click ở bước `self-feedback`.
  - `src/features/settings/Settings.tsx`: cấu hình opt-in AI Coach (Tắt mặc định / Local LLM / BYOK HTTPS) kèm tách biệt bí mật an toàn.
  - `src/features/practice/PhraseLookupPanel.tsx`, `TodayPage.tsx`, `LessonFlow.tsx`: tra cứu nhanh 1–4 từ kèm nút `+ Ôn tập` 1-click.
  - Cập nhật đồng bộ `PRODUCT.md`, `ARCHITECTURE.md`, `README.md` và release `1.5.0`.
- **Out-of-Scope (Non-Goals)**:
  - Không bắt buộc API key hay kết nối mạng để sử dụng bất kỳ luồng học nào.
  - Không gửi dữ liệu ra ngoài khi người dùng chưa bật opt-in rõ ràng.

## 3. Anchored Acceptance Criteria (Tiêu chí Nghiệm thu Cốt lõi)
- **ac-1**: `SpokenResponse` hỗ trợ opt-in `SpeechRecognition` hiển thị live transcript chỉ trong phiên hiện tại, tốc độ nói (WPM) và đối chiếu ý/từ khóa chính.
- **ac-2**: `Settings` cho phép cấu hình opt-in AI Coach (`Local LLM` endpoint hoặc `BYOK` API key); sau khi nói/viết có thể nhận phản hồi 3 ý (đạt ý chưa, cách nói tự nhiên hơn, 1 lỗi lặp cần lưu SRS 1-click).
- **ac-3**: Khi tắt opt-in hoặc offline, app vận hành 100% cục bộ không lỗi và không phát sinh request mạng; toàn bộ test, lint và build pass.
- **ac-4**: AI Coach (khi bật opt-in) trả thêm bản viết/nói lại dựa trên chính ý của người học (`Personalized Rewrite`) kèm bảng từ/cụm nâng cấp thay vì chỉ hiện bài mẫu cố định.
- **ac-5**: Bổ sung công cụ Tra cứu nhanh từ/cụm 1–4 từ hiển thị cách dùng riêng trong Speaking vs Writing, lỗi người Việt hay gặp, câu mẫu và nút `+ Ôn tập` 1-click; cập nhật đồng bộ `PRODUCT.md` và `ARCHITECTURE.md`.

## 4. Architectural & Safety Constraints (Ràng buộc Kiến trúc & An toàn)
- BYOK API key chỉ lưu trong `sessionStorage` theo phiên, không đi vào Zustand progress persist hoặc export JSON backup.
- Offline fallback 100% deterministic khi tắt opt-in hoặc khi Local LLM/BYOK lỗi mạng.
- Tuân thủ WCAG AA trong `App.test.tsx`.
