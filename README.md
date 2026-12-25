# Language Learning Companion

Ứng dụng học tiếng Anh **capability-first, offline-first** dành cho Software
Engineer Việt Nam. Mục tiêu của dự án không phải hoàn thành thật nhiều quiz mà
là tạo được đầu ra tiếng Anh trong công việc, sửa điểm yếu cụ thể và transfer
sang tình huống mới.

## Offline và dữ liệu của bạn

- **Chạy offline sau lần mở đầu tiên.** Lần mở đầu tiên cần có mạng để tải app; service worker
  lưu sẵn toàn bộ app và nội dung bài học nên các lần sau mở và học được khi offline. Bản mới
  có hiệu lực ở lần mở kế tiếp (app không tự tải lại để khỏi mất bản nháp). Bản build production
  mới đăng ký service worker; `npm run dev` thì không.
- **Dữ liệu nằm trong trình duyệt này.** Tiến độ không đồng bộ giữa thiết bị. App xin lưu trữ
  bền vững (`navigator.storage.persist`) khi mở, và Cài đặt hiện trạng thái cùng nút yêu cầu
  lại. Không phải trình duyệt nào cũng cấp; Safari còn xóa dữ liệu site không dùng sau 7 ngày.
  Vì vậy hãy tải backup định kỳ: app nhắc khi bạn có tiến độ mà quá 7 ngày chưa xuất.
- **Cài như ứng dụng.** Có manifest và icon SVG nên Chrome/Edge cho cài đặt; iOS và một số
  trình duyệt cần icon PNG chưa có, nên có thể dùng icon chung.
- **Model audio là TTS của thiết bị.** Giọng đọc lấy từ Web Speech API: app ưu tiên giọng cài
  trên máy (chạy offline), nhưng một số giọng cần mạng và máy có thể không có giọng tiếng Anh.
  Trạng thái phát được báo thật, kể cả khi không phát được.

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
- Quay lại delayed review theo `reviewPolicy.intervalDays` do từng lesson sở hữu; lịch ôn tính
  theo ngày địa phương của người học.
- Mission chia thành ba phiên ngắn (thử sức và học; luyện và sửa; vận dụng mới). Today nêu "Phiên n/3 ·
  khoảng m phút" và app nhớ phiên, giai đoạn và phần input đang dở. `durationMinutes` của bài là thời
  lượng phiên dài nhất, suy ra từ nội dung.
- Input hiện từng phần với điều hướng Trước/Tiếp; hợp đồng đầu ra mở ở lượt đầu rồi thu gọn.
- Luyện lại một mission giữ lịch sử luyện tập và lịch ôn; chỉ xóa tiến độ của vòng hiện tại.

### Today, Catalog và Progress

- **Today** ưu tiên review quá hạn, learning loop đang dở, baseline chưa làm và
  bài mới tiếp theo; trong cùng capability bài xếp từ A2 lên B1, B2 và C1, và bài A2 mới bị bỏ qua khi
  bạn đã học bài cao hơn của capability đó.
- **Catalog** lọc bài theo lộ trình, kỹ năng và CEFR; bài A2 có nhãn "Lối vào A2", dòng
  "Tiếp theo" và nút "Bắt đầu với A2" cho người mới.
- **Progress** hiển thị evidence quan sát được theo từng capability: attempts,
  transfer attempts, **Transfer đạt** và lý do cụ thể của lượt chưa đạt, cùng khối "Nghe và đọc dài"
  (số bài hoàn thành và số câu đã trả lời đúng).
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

### Nghe hội thoại và đọc tài liệu dài

- Sáu bài nghe hội thoại nhiều giọng (standup, planning, retro, incident call, design review, tech
  talk): nghe từng lượt, trả lời gist và detail, ghi chú tạm khi nghe rồi mới mở transcript, sau đó
  viết biên bản.
- Sáu bài đọc dài (RFC, API reference, changelog, stack trace và log, GitHub issue, tutorial): đọc lướt
  bằng mục lục, quét tìm bằng câu hỏi định vị, rồi viết tóm tắt.
- Nguồn là tài liệu tổng hợp do dự án viết, khai báo "Synthetic training artifact — non-production."

### Learning loop nghe–phát âm–phản xạ

Mọi spoken mission (21 bài) có thêm chuỗi:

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

- **Track Tiếng Anh 80/20 (A2–C1):** 4 bài thực chiến giao tiếp & công việc chung (`src/content/core8020Track.ts`) là track riêng bên cạnh 46 capability mission, lọc trực tiếp trên `Catalog`.
- **Định vị nhanh 2 phút & Kiểm tra vượt cấp (Test-out):** gợi ý vùng `i+1` phù hợp mục tiêu và ghi nhận chặng đã vượt (`A2`, `B1`, `B2`) mà **không khóa bất kỳ bài học nào**.
- **Học từ tài liệu của bạn:** dán email, đoạn tin hoặc transcript thật tại máy để tách câu luyện `GuidedShadowing` (5 tốc độ, A-B loop, 3 mức rút gợi ý) và đẩy vào SRS.
- **Kiến trúc đa ngôn ngữ (`src/domain/language/languageConfig.ts`):** tách cấu hình `targetLanguage`, `nativeLanguage`, locale TTS/STT và bộ đếm `word` vs `character`. Có sẵn cấu hình cho `ja`, `zh`, `ko`, `es`, `fr`, `de` nhưng chưa có bài học nên chưa chọn được.

### Câu chuyện STAR, mock phỏng vấn và mục tiêu tuần

- **Soạn câu chuyện STAR** (thẻ `Mục tiêu tuần` ở Today): hai câu chuyện, mỗi câu gồm nhãn, năng lực
  chính và bốn phần Situation, Task, Action, Result. Chữ STAR chỉ lưu trong trình duyệt này và
  **không có trong backup**; backup chỉ giữ nhãn câu chuyện. Hãy chép ra nơi khác nếu cần giữ.
- **Mock T7** (ở nhóm Phiên nhanh): mock STAR 20 phút (8 câu) hoặc giải thích thiết kế 10 phút, có
  bấm giờ và ghi âm cục bộ tùy chọn. Tự chấm 5 tiêu chí, mỗi tiêu chí 0–2 điểm, đạt từ 7/10; chỉ
  điểm và thời lượng được lưu.
- **Mục tiêu tuần**: đặt số phút học mỗi tuần trong Cài đặt (30–1200, mặc định 240); Tiến bộ hiện số
  phút đã học và số câu chuyện STAR đã soạn đủ. Nút **Chuẩn bị 2 câu STAR** đưa bài phỏng vấn lên
  trước các bài mới; bài đến hạn ôn và đang học dở vẫn đứng đầu.
- Mở nhiều tab: các tab cập nhật theo nhau, và lưu ở tab này không ghi đè câu chuyện tab kia vừa lưu.

### Progress, review và backup

- Resume section hoặc learning phase an toàn sau khi reload; output session-only không được phục dựng giả.
- Lưu tối đa 50 attempt metadata gần nhất cho mỗi lesson cùng dữ liệu SRS, thẻ tự tạo và streak (`storageVersion: 7`).
- Tự đưa review đến hạn vào Today queue; nếu bộ nhớ trình duyệt không ghi được, app hiện cảnh báo
  và gợi ý xuất backup.
- Export/import backup v7 bằng allowlisted metadata; backup v3/v4/v5/v6 được migrate
  sang v7 qua cùng canonical migration, còn v1/v2 và future version bị từ chối.
- Import có schema validation, preview và xác nhận trước khi thay state.
- Dữ liệu malformed hoặc sai version bị từ chối theo cơ chế fail-closed.

### Accessibility

- Điều hướng chính và critical flow dùng native semantic controls.
- Hỗ trợ bàn phím, visible focus, heading có cấu trúc và live status.
- Recording luôn có trạng thái bằng chữ và timer fallback.
- Layout responsive cho màn hình nhỏ và desktop.

## Nội dung hiện có

Có 46 capability mission v3 và 4 bài Tiếng Anh 80/20 (A2–C1, track riêng). Mỗi mục tiêu có một bài A2 lối vào rồi các bài B1/B2; hai mục tiêu phỏng vấn và công việc có thêm lộ trình riêng, cùng 12 bài luyện nghe hội thoại và đọc tài liệu dài (viết biên bản, tóm tắt sau khi nghe hoặc đọc):

| Track / Nhóm | Các bài học tiêu biểu | Level / Mode |
|---|---|---|
| Giao tiếp công việc | Ask a teammate for help (A2); actionable issue update; clarification request; code review comment (written). Nói: give and receive feedback, 1:1, small talk, performance review | Written và Spoken |
| Đọc tài liệu kỹ thuật | Read a README and write the steps (A2); documentation to actions; log diagnosis | Written |
| Họp quốc tế | Join a meeting and ask to repeat (A2); Daily Standup; disagree and recap | Spoken |
| Giải thích kỹ thuật | Explain what a service does (A2); explain a bug to a colleague; technical trade-off; architecture walkthrough. Viết: short design note, architecture decision record. Nghe: design review | Spoken và Written |
| Phỏng vấn quốc tế | Describe your job (A2); tell me about yourself; behavioral story bank; system design walkthrough; coding think-aloud; ask the interviewer; negotiate offer; technical decision; behavioral ownership | Spoken |
| Học công nghệ bằng tiếng Anh | Learn a tool from short docs (A2); learn from an error message; API learning plan; troubleshooting from docs. Nói: explain what you learned. Nghe: tech talk. Đọc: CI tutorial | Written và Spoken |

Mỗi mission có 8 đến 15 từ hoặc collocation chuyên ngành kèm phần ôn từ vựng (ghép từ-nghĩa, điền từ), và ít nhất 30% bài tự kiểm không phải trắc nghiệm. Mỗi capability có ít nhất sáu mission B1/B2 (có cả B1 và B2).

Người mới mở Today sẽ thấy bài A2 của từng kỹ năng trước; Thư viện đánh dấu "Lối vào A2", gợi ý bài tiếp theo và có nút "Bắt đầu với A2". Bài A2 chỉ còn được đề xuất mới khi bạn chưa học bài cao hơn cùng kỹ năng.

Ngoài 46 mission và 4 bài Tiếng Anh 80/20 (Giới thiệu & bắt chuyện, Hẹn & dời lịch, Báo cáo tiến độ & nhờ hỗ trợ, Executive trade-off memo), sáu pronunciation lesson knowledge/reference vẫn chạy được
và chỉ hoàn thành khi mọi auto-check đều đúng; kết quả quiz không đánh giá phát âm
khi nói. Taxonomy authoring đặt 46 mission v3 tại
`content/missions/<primary-capability>/<lesson-id>.json` và 6 pronunciation lesson
v1 tại `content/reference/pronunciation/<lesson-id>.json`. Cấu trúc thư mục giúp
tổ chức biên soạn, không quyết định semantics hoặc runtime behavior; content
engine vẫn khám phá `content/**/*.json`, rồi đọc schema và các field để validate,
normalize lesson v1, v2 và v3.

Mọi source artifact trong curriculum được phân loại bằng provenance chuẩn hoặc
disclosure synthetic/non-production ngay trong nội dung. Link nguồn chỉ mở khi
người học chủ động chọn; lesson vẫn chạy offline nếu không mở link.

`Actionable issue update` là realism pilot. Các spoken loop và bốn reading
ladders giúp kiểm
chứng content contract và UI; dự án chưa tuyên bố hiệu quả học tập nếu chưa có
thử nghiệm với người học mục tiêu và đánh giá người nghe độc lập.

Rollout P0–P3 đã có executable flow và protocol. Dự án vẫn chưa có participant
study; functional QA không được diễn giải thành learning efficacy.

## Privacy và giới hạn

- App chạy local-only trong browser theo mặc định; **0 request mạng** từ app khi chưa bật opt-in và không cần account hay backend. Speech-to-Text (opt-in riêng) dùng của trình duyệt, nên tùy trình duyệt âm thanh có thể được gửi tới dịch vụ của hãng.
- Audio, written response, live STT transcript, WPM và phản hồi sửa câu chỉ sống trong phiên; không lưu ổ cứng và không xuất ra backup JSON.
- **Opt-in Browser STT & AI Coach:** người học tự chọn bật Speech-to-Text trình duyệt và/hoặc AI Coach (`Local LLM` như Ollama hoặc `BYOK HTTPS`). BYOK API key chỉ giữ trong `sessionStorage` theo phiên hiện tại và không bao giờ xuất vào JSON backup.
- Self-rubric là evidence tự đánh giá, không phải chứng nhận trình độ A2/B1/B2/C1.

## Yêu cầu môi trường

- Node.js 22.12 trở lên (khai báo trong `engines` của `package.json`, `.nvmrc` ghim Node 22).
  Test suite đã được kiểm chứng trên Node 25.
- npm.
- Trình duyệt hiện đại; microphone là tùy chọn.

## Quickstart

```bash
npm install
npm run dev
```

Mở URL do Vite hiển thị trong terminal (mặc định `http://localhost:5173`, hoặc chạy `npm run dev -- --port 5174` nếu cần cổng khác). Tiến độ lưu theo từng địa chỉ và cổng: đổi cổng sẽ không thấy tiến độ cũ, nên xuất backup trước.

## Hướng dẫn sử dụng nhanh

Ngay trên trang **Today**, có thể bấm nút **`? Cách học`** để mở bảng hướng dẫn tương tác bất cứ lúc nào:

1. **Lần đầu (2 phút):** Bấm **`Định vị / Vượt cấp`** để làm **Định vị nhanh 2 phút** (chọn lộ trình `Tiếng Anh 80/20 (A2–C1)` hoặc `Software Engineer`) hoặc **Kiểm tra vượt cấp (Test-out)** chặng `A2/B1/B2` nhằm tìm đúng vùng *i+1* mà **không khóa** bất kỳ bài học nào khác.
2. **Khi rảnh 3–5 phút (trên thẻ Phiên nhanh ở `Today`):**
   - **`Ôn thẻ SRS`** + **`+ Bộ thẻ`**: ôn active recall theo lịch quên, chấm `Quên / Khó / Nhớ tốt`, tự tạo bộ thẻ bằng 3 cách (**Nhập tay**, **Dán danh sách**, **Nhập file CSV/JSON** tới 5.000 thẻ; phần tài liệu riêng còn nhận `.srt`, `.vtt`, `.txt`) và theo dõi chuỗi ngày `T2–CN`. Hoặc bấm **`+ Ôn tập`** 1-click ngay cạnh từng từ vựng/cụm câu trong bài học.
   - **`Bắt đầu phiên nhanh`**: vào thẳng luyện cụm câu (`GuidedShadowing`) với 5 tốc độ (`0.75×`–`1.25×`), **`Lặp A–B`** theo đoạn, **`Ngắt nhịp 3s`**, 3 mức rút gợi ý (**`Dễ / Vừa / Khó`**) và **`Nghe điền nối âm`**.
   - **`Phản xạ 60–45–30s`**: nói lặp cùng một ý qua 3 lượt rút dần `60s → 45s → 30s` để bỏ dịch ngầm trong đầu.
   - **`Học từ tài liệu của bạn`**: dán email/tin nhắn/transcript thật tại máy để tách câu luyện shadowing và lưu SRS.
   - **`Tra cứu 1–4 từ`** (trên `Today` và đầu mỗi bài học): xem nghĩa, cách dùng khác nhau giữa **Speaking** vs **Writing**, **Lỗi người Việt hay gặp** và lưu SRS 1-click.
3. **Khi rảnh 10–15 phút & Tùy chọn nâng cao:**
   - Mở **Nhiệm vụ hôm nay** hoặc chọn trong **`Catalog`** (lọc theo `Lộ trình`, `Capability`, `CEFR`). Có nút **`Vào thẳng Sentence chunks`** nếu muốn bỏ qua phần khởi động nghe TTS.
   - Khi nói có thể tick **`Bật chép lời trực tiếp`** để hiện live transcript và tốc độ **WPM**.
   - Vào **`Cài đặt`** để bật **AI Coach (Opt-in)** qua Local Ollama (`http://127.0.0.1:11434/v1/chat/completions`) hoặc **BYOK API key**, tải/nhập backup `version 7`, hoặc xem **`Ngôn ngữ đang học`**: hiện chỉ chọn được `en`, các ngôn ngữ khác ghi "(chưa có bài học)".

## Scripts

```bash
npm run dev            # development server
npm test               # chạy toàn bộ Vitest suite
npm run lint           # static lint bằng Oxlint
npm run build          # TypeScript check và production build
npm run preview        # xem production build ở local
npm run check:docs     # bố cục tài liệu và số mission khớp nội dung thật
npm run check:bundle   # mọi chunk JS dưới 500 kB
npm run check:offline  # bản build dùng được khi offline
npm run check:release  # version, lock và CHANGELOG khớp nhau
npm run check:changelog # docs/RELEASE.md còn đủ quy tắc; version, lock và mục CHANGELOG mới nhất khớp nhau
```

## Kiến trúc ngắn gọn

```text
content JSON v1/v3 + core8020Track
  → parse + validate + normalize (schema đa ngôn ngữ A2–C1)
  → Today / Catalog / Lesson / Practice / Progress / Settings
  → pure learning, fluency, SRS & language-config domain
  → local storage v7 + validated backup/migration v3/v4/v5/v6 + aiCoachConfig / learnerPreferences
```

Stack chính: React 19, TypeScript, Vite, Zustand, Zod, Vitest và Testing
Library.

## Source of truth

- Product behavior và success evidence: [`docs/PRODUCT.md`](./docs/PRODUCT.md)
- Content schema và authoring rules: [`docs/CONTENT.md`](./docs/CONTENT.md)
- Architecture, storage và privacy: [`docs/ARCHITECTURE.md`](./docs/ARCHITECTURE.md)
- Listener/expert evaluation: [`docs/EVALUATION_PROTOCOL.md`](./docs/EVALUATION_PROTOCOL.md)
- Hướng dẫn dành cho người học: [`docs/START_HERE.md`](./docs/START_HERE.md)
- Thêm một bài học mới (checklist từng bước): [`docs/ADDING_LESSONS.md`](./docs/ADDING_LESSONS.md)
- Quy tắc release và changelog: [`docs/RELEASE.md`](./docs/RELEASE.md)
- Quy ước đặt tên file và vị trí test: [`docs/CONVENTIONS.md`](./docs/CONVENTIONS.md)
- Prompt audit người học: [`docs/prompts/LEARNER_AUDIT_PROMPT.md`](./docs/prompts/LEARNER_AUDIT_PROMPT.md)
- Lịch sử thay đổi: [`CHANGELOG.md`](./CHANGELOG.md)
- Executable curriculum: [`content/`](./content)

Khi tài liệu mâu thuẫn, owner document theo lĩnh vực ở trên là nguồn quyết định.
Không sửa backup hoặc raw content bằng tay để thay cho validation và normalization.
