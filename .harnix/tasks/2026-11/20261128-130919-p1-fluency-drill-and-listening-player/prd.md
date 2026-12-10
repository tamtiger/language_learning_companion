# PRD: P1b: Luyện phản xạ Fluency 60-45-30s và nâng cấp Listening/Shadowing Player

## 1. Context & Problem Statement (Bối cảnh & Vấn đề)
Người học thường bị thói quen dịch ngầm trong đầu khi nói lần đầu và khó tự tách cụm để nhại theo khi audio chỉ có 3 mức tốc độ hoặc chưa có nút lặp đoạn A-B / ngắt nhịp. Ngoài ra, giữa bài mẫu có transcript đầy đủ và bài tự nói hoàn toàn cần một thang rút dần gợi ý 3 mức (Dễ / Vừa / Khó) cùng bài tập nghe điền cụm từ chức năng/nối âm ngắn (micro-dictation).

## 2. Scope & Boundaries (Phạm vi & Ranh giới)
- **In-Scope**:
  - `src/domain/learning/fluency.ts`: domain thuần cho Fluency Drill 60–45–30s, rút dần gợi ý 3 mức (`easy` / `medium` / `hard`), tách và kiểm tra bài tập micro-dictation cụm từ chức năng/nối âm.
  - `src/features/practice/model_audio.ts` & `ModelAudioPlayer.tsx`: mở rộng 5 mức tốc độ (`0.75×`, `0.9×`, `1×`, `1.15×`, `1.25×`), lặp đoạn `Lặp A–B` (kèm chọn đoạn khi nhiều câu/mệnh đề), tùy chọn `Ngắt nhịp 3s` để nhại theo và nút `Dừng`.
  - `src/features/practice/GuidedShadowing.tsx`: tích hợp 3 mức rút dần gợi ý (`Dễ` / `Vừa` / `Khó`) và lối mở inline `Nghe điền nối âm`.
  - `src/features/practice/SpokenResponse.tsx`: hỗ trợ đếm ngược `targetSeconds` tùy chọn, giữ nguyên capture/timer/cleanup.
  - `src/features/practice/MicroDictation.tsx` & `FluencyDrillSession.tsx`: phiên luyện phản xạ 3 lượt rút dần `60s -> 45s -> 30s` (lưu thời lượng từng lượt và ghi nhận chuỗi ngày học) kèm tab `Nghe điền nối âm`.
  - `src/features/today/TodayPage.tsx` & `src/app/App.tsx`: nút vào `Phản xạ 60–45–30s` trên thẻ Phiên nhanh và điều hướng tới `FluencyDrillSession`.
  - Đồng bộ release `1.4.0` (`package.json`, `package-lock.json`, `scripts/check-release.mjs`, `CHANGELOG.md`).
- **Out-of-Scope (Non-Goals)**:
  - Chưa tích hợp Speech-to-Text hoặc chấm AI (thuộc P2).
  - Không tự ý thêm tài liệu kiến trúc/sản phẩm ngoài `CHANGELOG.md`.

## 3. Anchored Acceptance Criteria (Tiêu chí Nghiệm thu Cốt lõi)
- **ac-1**: Chế độ Fluency Drill cho phép thực hiện 3 lượt nói liên tiếp cùng một chủ đề với bộ đếm rút dần `60s -> 45s -> 30s` và ghi nhận thời lượng từng lượt.
- **ac-2**: `ModelAudioPlayer` hỗ trợ dải tốc độ `0.75x/0.9x/1x/1.15x/1.25x`, nút lặp lại cụm/câu (`Lặp A–B`) và tùy chọn ngắt nhịp (`Ngắt nhịp 3s`) để nhại theo mượt mà.
- **ac-3**: Có bài tập nghe điền cụm từ ngắn (`MicroDictation`) tập trung vào từ chức năng/nối âm; toàn bộ test, lint và build pass, đồng bộ `1.4.0`.
- **ac-4**: Hỗ trợ 3 mức rút dần gợi ý (`Dễ` / `Vừa` / `Khó`) khi luyện cụm câu và phản xạ: `Dễ` giữ đủ mẫu và gợi ý, `Vừa` ẩn các slot chính để tự điền/nói, `Khó` chỉ giữ tình huống hoặc gợi ý tiếng Việt.

## 4. Architectural & Safety Constraints (Ràng buộc Kiến trúc & An toàn)
- Local-first 100%, không upload audio hoặc đáp án.
- Giữ nguyên bảng màu đạt WCAG AA trong `axe-core` (không dùng `text-zinc-500`, `bg-purple-500` trần, `bg-red-600` trần).
- Giữ tương thích 100% với các luồng `LessonFlow`, `CapabilityTask`, `LearningLoopPractice` và bộ test hiện có.
