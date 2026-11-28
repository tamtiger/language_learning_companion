# Epic: Nâng cấp tốc độ học ngoại ngữ thực tế (English trước, sẵn sàng đa ngôn ngữ)

Tái thiết kế trải nghiệm và lõi bài tập dựa trên kết quả review UI thực tế để tối đa hóa tốc độ tiếp thu ngoại ngữ (bắt đầu từ tiếng Anh, sẵn sàng mở rộng đa ngôn ngữ): giảm ma sát để vào thực hành nói/viết trong 10 giây, xây lõi ghi nhớ Chunk/Vocab SRS và phản xạ Fluency 60–45–30s, bổ sung phản hồi sửa lỗi thực chất (Local STT + opt-in AI Coach) vẫn bảo toàn local-first offline, mở rộng học từ tài liệu thật và kiến trúc đa ngôn ngữ.

- **Cập nhật:** 2026-11-28 13:09:16 +07:00

## Non-goals

- Không bắt buộc đăng nhập hoặc tài khoản cloud
- Không upload audio hay câu trả lời khi người dùng không chủ động bật opt-in
- Không thay thế đầu ra thực tế bằng gamification hời hợt
- Không làm mất tương thích dữ liệu local progress v5 hiện có

## Next task

- `20261128-130919-p1-fluency-drill-and-listening-player` — P1b: Luyện phản xạ Fluency 60-45-30s và nâng cấp Listening/Shadowing Player (`planning`)

## Members (5 tasks)

| # | Task ID | Title | Mode | Status |
|---|---------|-------|------|--------|
| 1 | `20261128-130917-p0-frictionless-practice-ux` | P0: Cắt ma sát UI, đưa thực hành lên màn hình đầu và sửa GuidedShadowing | `full` | `completed` |
| 2 | `20261128-130918-p1-chunk-vocab-srs` | P1a: Lõi Chunk & Vocab SRS và hàng đợi ôn nhanh 3 phút mỗi ngày | `full` | `completed` |
| 3 | `20261128-130919-p1-fluency-drill-and-listening-player` | P1b: Luyện phản xạ Fluency 60-45-30s và nâng cấp Listening/Shadowing Player | `full` | `planning` |
| 4 | `20261128-130920-p2-stt-and-opt-in-ai-coach` | P2: Phản hồi sửa lỗi thực chất bằng Local STT và Opt-in AI Coach | `full` | `planning` |
| 5 | `20261128-130921-p3-real-material-tracks-and-multilang-core` | P3: Nội dung 80/20, học từ tài liệu thật và kiến trúc đa ngôn ngữ | `full` | `planning` |

## Task Overview & Scope

### 1. `20261128-130917-p0-frictionless-practice-ux` — P0: Cắt ma sát UI, đưa thực hành lên màn hình đầu và sửa GuidedShadowing

- **Trạng thái:** `completed`
- **Mục tiêu:** Rút gọn thủ tục thao tác để người học vào nói/viết ngay trên màn hình đầu tiên, thêm lối vào Phiên nhanh 3–5 phút trên Today, cho phép bỏ qua 14 câu Perception TTS bằng 1 click, sửa bug xoay vòng chunk trong GuidedShadowing, sửa cắt chữ tab mobile 390x844 và Việt hóa tự nhiên các nhãn học thuật.
- **Tiêu chí nghiệm thu:** 6 tiêu chí

### 2. `20261128-130918-p1-chunk-vocab-srs` — P1a: Lõi Chunk & Vocab SRS và hàng đợi ôn nhanh 3 phút mỗi ngày

- **Trạng thái:** `completed`
- **Mục tiêu:** Xây dựng hệ thống Spaced Repetition (SRS) ở cấp độ cụm câu (sentence chunks) và từ vựng, tự động gom từ bài học cộng thêm nút '+ Ôn tập' 1-click và tạo bộ thẻ 3 cách (Nhập tay, Dán danh sách, Nhập file) để chạy phiên ôn tập chủ động 3 phút mỗi ngày kèm chuỗi ngày học nhẹ T2–CN ngay trên TodayPage.
- **Tiêu chí nghiệm thu:** 4 tiêu chí

### 3. `20261128-130919-p1-fluency-drill-and-listening-player` — P1b: Luyện phản xạ Fluency 60-45-30s và nâng cấp Listening/Shadowing Player

- **Trạng thái:** `planning`
- **Mục tiêu:** Bổ sung bài tập Fluency Drill (nói lặp lại cùng một ý với thời gian rút dần 60s -> 45s -> 30s) để bỏ thói quen dịch ngầm trong đầu, đồng thời nâng cấp trình phát audio (tốc độ 0.75x–1.25x, lặp câu A-B loop, dictation cụm từ nối âm).
- **Tiêu chí nghiệm thu:** 4 tiêu chí

### 4. `20261128-130920-p2-stt-and-opt-in-ai-coach` — P2: Phản hồi sửa lỗi thực chất bằng Local STT và Opt-in AI Coach

- **Trạng thái:** `planning`
- **Mục tiêu:** Giải quyết tình trạng tự chấm mù bằng cách thêm Live Speech-to-Text (opt-in trên trình duyệt) và AI Coach tùy chọn (BYOK API key hoặc Local LLM như Ollama) trả phản hồi sửa câu 3 ý ngắn gọn, vẫn giữ 100% chế độ offline fallback khi không bật.
- **Tiêu chí nghiệm thu:** 5 tiêu chí

### 5. `20261128-130921-p3-real-material-tracks-and-multilang-core` — P3: Nội dung 80/20, học từ tài liệu thật và kiến trúc đa ngôn ngữ

- **Trạng thái:** `planning`
- **Mục tiêu:** Mở rộng app từ 12 bài SWE B1–B2 thành nền tảng học tiếng Anh 80/20 (A2–C1, giao tiếp & công việc chung song song track SWE), cho phép người học dán tài liệu thật vào để tự tạo bài shadowing/SRS cục bộ, và tách cấu hình ngôn ngữ để sẵn sàng mở rộng đa ngôn ngữ.
- **Tiêu chí nghiệm thu:** 4 tiêu chí

## Supporting Artifacts

- [`research.md`](./research.md) — Khảo sát công nghệ & đối sánh giải pháp.
