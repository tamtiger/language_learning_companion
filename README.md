# Language Learning Companion

Ứng dụng học tiếng Anh **capability-first, offline-first** dành cho Software
Engineer Việt Nam. Mục tiêu của dự án không phải hoàn thành thật nhiều quiz mà
là tạo được đầu ra tiếng Anh trong công việc, sửa điểm yếu cụ thể và transfer
sang tình huống mới.

## Sáu mục tiêu

1. Giao tiếp tiếng Anh tự tin trong công việc.
2. Đọc tài liệu kỹ thuật mà không cần bản dịch.
3. Tham gia họp với đồng nghiệp quốc tế.
4. Giải thích ý tưởng kỹ thuật bằng tiếng Anh.
5. Phỏng vấn và làm việc tại công ty nước ngoài.
6. Học công nghệ mới hoàn toàn bằng tiếng Anh.

## Tính năng hiện có

### Learning loop theo năng lực

Mỗi capability mission chạy theo chu trình:

```text
baseline → input → auto-check → performance → self-feedback
         → retry → transfer → delayed review
```

- Làm baseline trước khi được xem model response.
- Xem hợp đồng đầu ra lấy trực tiếp từ lesson: timebox, độ dài mục tiêu và các
  thành phần bắt buộc trước khi bắt đầu nói/viết.
- Nhiệm vụ dựa trên bằng chứng có thể đưa log, channel note hoặc handoff riêng
  cho từng phase, để người học viết từ dữ kiện thay vì tự bịa tình huống.
- Tạo spoken hoặc written output trong timebox.
- Timer/word count và preparation time được đo từ thao tác thật, không dùng số mặc định.
- Tự đánh giá từng tiêu chí bằng rubric `met/not-met`.
- Khi còn gap, chọn một `retry focus`, làm lại và chấm lại toàn bộ rubric.
- Làm transfer task trong ngữ cảnh mới.
- Quay lại delayed review theo `reviewPolicy.intervalDays` do từng lesson sở hữu.

### Today, Catalog và Progress

- **Today** ưu tiên review quá hạn, learning loop đang dở, baseline chưa làm và
  bài mới tiếp theo.
- **Catalog** nhóm và lọc bài theo capability, workflow và CEFR.
- **Progress** hiển thị evidence quan sát được theo từng capability: attempts,
  transfer attempts, **Transfer đạt** và lý do cụ thể của lượt chưa đạt.
- Một transfer chỉ được tính là đạt khi hoàn thành toàn bộ rubric và thỏa điều
  kiện độc lập của task, gồm giới hạn hint và việc không dùng tiếng Việt, bản
  dịch hoặc model answer.

### Speaking, writing, STT & AI Coach (Opt-in)

- Trình soạn written response có đếm số từ; công cụ **Tra cứu 1–4 từ** phân biệt Speaking vs Writing + lỗi người Việt hay gặp + lưu SRS 1-click.
- Ghi âm cục bộ và nghe lại trong phiên hiện tại; opt-in Speech-to-Text trình duyệt (tính WPM & đối chiếu từ khóa).
- Phản hồi sửa câu 3 ý, **Personalized Rewrite** và bảng nâng cấp cụm từ ở chế độ offline cục bộ hoặc opt-in AI Coach (Local LLM / BYOK API key lưu riêng theo phiên `sessionStorage`).
- Timer-only fallback khi microphone không khả dụng hoặc bị từ chối.
- Rubric, independence signals và retry focus được lưu dưới dạng metadata;
  response, transcript, audio và BYOK API key không bao giờ lưu vào progress backup.

### Technical reading ladder

Bốn mission đọc runbook, logs, API docs và troubleshooting docs có chuỗi:

```text
read once rồi ẩn source → extract action/constraint/evidence
→ explain/apply → retry → unseen transfer → delayed retrieval
```

- Textarea baseline/retry/transfer/review chỉ mở sau khi source đã ẩn.
- Extraction có feedback tức thời; explain/apply draft và đáp án chỉ ở session.
- Transfer/review dùng source mới cùng workflow để tránh học thuộc một passage.

### Learning loop nghe–phát âm–phản xạ

Cả sáu spoken mission có thêm chuỗi:

```text
perception pretest → training có feedback → posttest
→ pronunciation cue theo lỗi → guided shadowing → delayed imitation → variation
→ spoken output + listen-back → clarification/repair turn
```

- Dạy 4–6 functional chunks theo chức năng giao tiếp, không bắt học IPA toàn bộ.
- Chỉ hiện tối đa hai pronunciation cue có rủi ro làm sai nghĩa; IPA là ký hiệu hỗ trợ.
- Model audio dùng Web Speech API tại máy, cho chọn `0.75×/0.9×/1×/1.15×/1.25×`, hỗ trợ lặp đoạn `Lặp A–B`, `Ngắt nhịp 3s` và ghi rõ
  requested locale. Đây là synthetic device voice, không phải human accent sample.
- Hỗ trợ rút dần gợi ý 3 mức (`Dễ / Vừa / Khó`), **Phản xạ 60–45–30s**, **Nghe điền nối âm** và **Chunk/Vocab SRS** (active recall 3 phút, bộ thẻ 3 cách, chuỗi `T2–CN`).
- Người học có thể bỏ qua perception nếu audio không phù hợp và vẫn làm nhiệm vụ.
- App lưu count/flag của process, không lưu câu trả lời, transcript hoặc audio.

### Nội dung 80/20, Định vị & Tài liệu cá nhân, Kiến trúc đa ngôn ngữ

- **Track Tiếng Anh 80/20 (A2–C1):** 4 bài thực chiến giao tiếp & công việc chung (`src/content/core_80_20_track.ts`) song song 12+6 bài SWE, lọc trực tiếp trên `Catalog`.
- **Định vị nhanh 2 phút & Kiểm tra vượt cấp (Test-out):** gợi ý vùng `i+1` phù hợp mục tiêu và ghi nhận chặng đã vượt (`A2`, `B1`, `B2`) mà **không khóa bất kỳ bài học nào**.
- **Học từ tài liệu của bạn:** dán email, đoạn tin hoặc transcript thật tại máy để tách câu luyện `GuidedShadowing` (5 tốc độ, A-B loop, 3 mức rút gợi ý) và đẩy vào SRS.
- **Kiến trúc đa ngôn ngữ (`src/domain/language/language_config.ts`):** tách cấu hình `targetLanguage`, `nativeLanguage`, locale TTS/STT và bộ đếm `word` vs `character` (sẵn sàng mở rộng sang `ja`, `zh`, `ko`, `es`, `fr`, `de`).

### Progress, review và backup

- Resume section hoặc learning phase an toàn sau khi reload; output session-only không được phục dựng giả.
- Lưu tối đa 50 attempt metadata gần nhất cho mỗi lesson cùng dữ liệu SRS `storageVersion: 6`.
- Tự đưa review đến hạn vào Today queue.
- Export/import backup v6 bằng allowlisted metadata; backup v3/v4/v5 được migrate
  sang v6 qua cùng canonical migration, còn v1/v2 và future version bị từ chối.
- Import có schema validation, preview và xác nhận trước khi thay state.
- Dữ liệu malformed hoặc sai version bị từ chối theo cơ chế fail-closed.

### Accessibility

- Điều hướng chính và critical flow dùng native semantic controls.
- Hỗ trợ bàn phím, visible focus, heading có cấu trúc và live status.
- Recording luôn có trạng thái bằng chữ và timer fallback.
- Layout responsive cho màn hình nhỏ và desktop.

## Nội dung hiện có

Có **12 capability mission v3 (track Software Engineer)** — hai mission cho mỗi mục tiêu — cùng **4 bài Tiếng Anh 80/20 (A2–C1)** giao tiếp & công việc chung và **6 bài pronunciation tham khảo**:

| Track / Nhóm | Các bài học tiêu biểu | Level / Mode |
|---|---|---|
| Giao tiếp công việc (SWE) | Actionable issue update; clarification request | B1–B2 · Written |
| Đọc tài liệu kỹ thuật (SWE) | Documentation to actions; log diagnosis | B1 · Written |
| Họp quốc tế (SWE) | Daily Standup; disagree and recap | B1–B2 · Spoken |
| Giải thích kỹ thuật (SWE) | Technical trade-off; architecture walkthrough | B1–B2 · Spoken |
| Phỏng vấn quốc tế (SWE) | Technical decision; behavioral ownership | B2 · Spoken |
| Học công nghệ (SWE) | API learning plan; troubleshooting from docs | B1–B2 · Written |
| Tiếng Anh 80/20 (A2–C1) | Giới thiệu & bắt chuyện (A2); Hẹn & dời lịch (A2); Báo cáo tiến độ & nhờ hỗ trợ (B1); Executive trade-off memo (C1) | A2–C1 · Spoken & Written |

Ngoài 12 mission SWE và 4 bài 80/20 trên, sáu pronunciation lesson knowledge/reference vẫn chạy được
và chỉ hoàn thành khi mọi auto-check đều đúng; kết quả quiz không đánh giá phát âm
khi nói. Taxonomy authoring đặt 12 mission v3 tại
`content/missions/<primary-capability>/<lesson-id>.json` và 6 pronunciation lesson
v1 tại `content/reference/pronunciation/<lesson-id>.json`. Cấu trúc thư mục giúp
tổ chức biên soạn, không quyết định semantics hoặc runtime behavior; content
engine vẫn khám phá `content/**/*.json`, rồi đọc schema và các field để validate,
normalize lesson v1, v2 và v3.

Mọi source artifact trong curriculum được phân loại bằng provenance chuẩn hoặc
disclosure synthetic/non-production ngay trong nội dung. Link nguồn chỉ mở khi
người học chủ động chọn; lesson vẫn chạy offline nếu không mở link.

`Actionable issue update` là realism pilot. Sáu spoken loops và bốn reading
ladders giúp kiểm
chứng content contract và UI; dự án chưa tuyên bố hiệu quả học tập nếu chưa có
thử nghiệm với người học mục tiêu và đánh giá người nghe độc lập.

## Privacy và giới hạn

- App chạy local-only trong browser theo mặc định; **0 request mạng** khi chưa bật opt-in AI Coach và không cần account hay backend.
- Audio, written response, live STT transcript, WPM và phản hồi sửa câu chỉ sống trong phiên; không lưu ổ cứng và không xuất ra backup JSON.
- **Opt-in Browser STT & AI Coach:** người học tự chọn bật Speech-to-Text trình duyệt và/hoặc AI Coach (`Local LLM` như Ollama hoặc `BYOK HTTPS`). BYOK API key chỉ giữ trong `sessionStorage` theo phiên hiện tại và không bao giờ xuất vào JSON backup.
- Self-rubric là evidence tự đánh giá, không phải chứng nhận trình độ A2/B1/B2/C1.

## Yêu cầu môi trường

- Node.js phiên bản tương thích với Vite 8.
- npm.
- Trình duyệt hiện đại; microphone là tùy chọn.

## Quickstart

```bash
npm install
npm run dev
```

Mở URL do Vite hiển thị trong terminal (mặc định `http://localhost:5173`, hoặc chạy `npm run dev -- --port 5174` nếu cần cổng khác).

## Hướng dẫn sử dụng nhanh

Ngay trên trang **Today**, có thể bấm nút **`? Cách học`** để mở bảng hướng dẫn tương tác bất cứ lúc nào:

1. **Lần đầu (2 phút):** Bấm **`Định vị / Vượt cấp`** để làm **Định vị nhanh 2 phút** (chọn lộ trình `Tiếng Anh 80/20 (A2–C1)` hoặc `Software Engineer`) hoặc **Kiểm tra vượt cấp (Test-out)** chặng `A2/B1/B2` nhằm tìm đúng vùng *i+1* mà **không khóa** bất kỳ bài học nào khác.
2. **Khi rảnh 3–5 phút (trên thẻ Phiên nhanh ở `Today`):**
   - **`Ôn thẻ SRS`** + **`+ Bộ thẻ`**: ôn active recall theo lịch quên, chấm `Quên / Khó / Nhớ tốt`, tự tạo bộ thẻ bằng 3 cách (**Nhập tay**, **Dán danh sách**, **Nhập file CSV/JSON** tới 5.000 thẻ) và theo dõi chuỗi ngày `T2–CN`. Hoặc bấm **`+ Ôn tập`** 1-click ngay cạnh từng từ vựng/cụm câu trong bài học.
   - **`Bắt đầu phiên nhanh`**: vào thẳng luyện cụm câu (`GuidedShadowing`) với 5 tốc độ (`0.75×`–`1.25×`), **`Lặp A–B`** theo đoạn, **`Ngắt nhịp 3s`**, 3 mức rút gợi ý (**`Dễ / Vừa / Khó`**) và **`Nghe điền nối âm`**.
   - **`Phản xạ 60–45–30s`**: nói lặp cùng một ý qua 3 lượt rút dần `60s → 45s → 30s` để bỏ dịch ngầm trong đầu.
   - **`Học từ tài liệu của bạn`**: dán email/tin nhắn/transcript thật tại máy để tách câu luyện shadowing và lưu SRS.
   - **`Tra cứu 1–4 từ`** (trên `Today` và đầu mỗi bài học): xem nghĩa, cách dùng khác nhau giữa **Speaking** vs **Writing**, **Lỗi người Việt hay gặp** và lưu SRS 1-click.
3. **Khi rảnh 10–15 phút & Tùy chọn nâng cao:**
   - Mở **Nhiệm vụ hôm nay** hoặc chọn trong **`Catalog`** (lọc theo `Lộ trình`, `Capability`, `CEFR`). Có nút **`Vào thẳng Sentence chunks`** nếu muốn bỏ qua phần khởi động nghe TTS.
   - Khi nói có thể tick **`Bật chép lời trực tiếp`** để hiện live transcript và tốc độ **WPM**.
   - Vào **`Cài đặt`** để bật **AI Coach (Opt-in)** qua Local Ollama (`http://127.0.0.1:11434/v1/chat/completions`) hoặc **BYOK API key**, tải/nhập backup `version 6`, hoặc đổi **`Ngôn ngữ đang học`** (`en` mặc định, sẵn sàng `ja`/`zh`/`ko`/`es`/`fr`/`de`) & **`Ngôn ngữ hướng dẫn`**.

## Scripts

```bash
npm run dev      # development server
npm test         # chạy toàn bộ Vitest suite
npm run lint     # static lint bằng Oxlint
npm run build    # TypeScript check và production build
npm run preview  # xem production build ở local
```

## Kiến trúc ngắn gọn

```text
content JSON v1/v3 + core_80_20_track
  → parse + validate + normalize (en/multi-lang schema A2–C1)
  → Today / Catalog / Lesson / Practice / Progress / Settings
  → pure learning, fluency, SRS & language-config domain
  → local storage v6 (+ v3/v4/v5 migration) + ai_coach_config / learner_preferences
```

Stack chính: React 19, TypeScript, Vite, Zustand, Zod, Vitest và Testing
Library.

## Source of truth

- Product behavior và success evidence: [`PRODUCT.md`](./PRODUCT.md)
- Content schema và authoring rules: [`CONTENT.md`](./CONTENT.md)
- Architecture, storage và privacy: [`ARCHITECTURE.md`](./ARCHITECTURE.md)
- Listener/expert evaluation: [`docs/EVALUATION_PROTOCOL.md`](./docs/EVALUATION_PROTOCOL.md)
- Hướng dẫn dành cho người học: [`START_HERE.md`](./START_HERE.md)
- Lịch sử thay đổi: [`CHANGELOG.md`](./CHANGELOG.md)
- Executable curriculum: [`content/`](./content)

Khi tài liệu mâu thuẫn, owner document theo lĩnh vực ở trên là nguồn quyết định.
Không sửa backup hoặc raw content bằng tay để thay cho validation và normalization.
