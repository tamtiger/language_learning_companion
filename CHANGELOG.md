# Changelog

Mọi thay đổi đáng chú ý của dự án được ghi tại đây theo cấu trúc của [Keep a Changelog](https://keepachangelog.com/en/1.1.0/). Quy tắc phát hành nằm ở [docs/RELEASE.md](./docs/RELEASE.md).

## [Unreleased]

## [2.2.1] - 2026-12-24

Bản sửa lỗi về an toàn dữ liệu: không mất chữ STAR hay tùy chọn khi mở nhiều tab, không báo thành công khi chưa lưu, và vài sửa nhỏ. Định dạng lưu trữ và backup vẫn là version 7.

### Fixed

- Sau khi bấm Hủy, chọn lại cùng file backup vẫn hiện bước xác nhận.
- Tên file backup dùng ngày địa phương.
- Mục tiêu tuần và mức test-out đổi ở một tab không còn bị tab khác ghi đè bằng giá trị cũ.
- Nhập bộ thẻ vượt hạn mức 5000 thẻ tự tạo: ứng dụng báo số thẻ bị bỏ.
- Khi không ghi được tiến độ, nhập backup và lưu câu chuyện STAR không còn báo thành công.
- Nhập backup mà không ghi được thì tiến độ đang có được giữ nguyên, nên bấm Hủy không còn để lại dữ liệu vừa nhập.
- Lưu nháp của câu chuyện STAR đã bị xóa ở tab khác không còn tạo lại câu chuyện đó.
- Nhập bộ thẻ: trường CSV đặt trong ngoặc kép có dấu phân cách được tách đúng hai mặt và bỏ ngoặc bao ngoài.
- Nhắc xuất backup cả khi bạn chỉ có dữ liệu ôn thẻ, bộ thẻ, mock, giờ học hoặc câu chuyện.
- Mở hai tab: lưu hoặc xóa câu chuyện STAR không còn ghi đè nội dung tab kia đã lưu; panel đang mở cập nhật theo tab kia nhưng giữ nguyên nháp đang sửa.
- Khi dữ liệu lưu đang cách ly, nút tải backup trong Cài đặt tải đúng nguyên chuỗi dữ liệu đã lưu (không nhập lại được bằng nút import) và không đổi ngày Lần xuất cuối.
- Phím Esc trong ô nhập (hoặc khi đang gõ bằng IME) không còn đóng panel của Today; nháp câu chuyện STAR chưa lưu được tính là việc chưa lưu nên rời trang hoặc bấm lại tab Today sẽ hỏi trước.
- Nhập backup không còn xóa nội dung STAR đã soạn trên máy này của câu chuyện không có trong backup; hộp xác nhận nói rõ điều đó.
- Xóa câu chuyện STAR báo lỗi và giữ nguyên dữ liệu khi trình duyệt không cho ghi; một mục STAR lỗi không còn làm mất các mục hợp lệ khác.
- AI Coach ngoại tuyến không còn coi "I have a bug" hoặc "run the tests" là đã nêu việc đã thử, và thành phần nêu nhiều khái niệm phải thỏa mọi khái niệm.

## [2.2.0] - 2026-12-20

Mục tiêu tuần (4 giờ học và 2 câu chuyện STAR), làm gọn màn Today và sửa một loạt chi tiết khó hiểu. Định dạng lưu trữ và backup vẫn là version 7; backup cũ vẫn nhập được.

### Added

- Mục tiêu học mỗi tuần trong Cài đặt (30 đến 1200 phút, mặc định 240); Today hiển thị "tuần này X/Y phút".
- Trọng tâm tuần "Chuẩn bị 2 câu STAR": đưa bài story bank lên làm nhiệm vụ hôm nay, kèm panel "Soạn câu chuyện STAR" với hai ô câu chuyện (nhãn, năng lực, bốn phần Situation, Task, Action, Result) và bộ đếm "STAR n/2" trên Today và Tiến bộ.
- Khối "Tuần này" ở màn Tiến bộ; Cài đặt hiển thị tóm tắt tuần sẽ ghi vào backup.
- Backup có thêm trường tùy chọn `weeklySummary` (`weekStart`, `studyMinutes`, `starStories`), chỉ để tham khảo và không được đưa lại vào trạng thái khi nhập.
- Dòng "Tự kiểm" dưới ô viết (số từ so với khoảng cần, dấu hỏi khi bài yêu cầu), kèm cảnh báo khi bạn chấm Đạt mọi tiêu chí nhưng bản nháp còn lệch (không chặn việc lưu); mục "Rubric theo lượt" ở màn Mission hoàn thành.
- Khối "Làm định vị 2 phút" cho người dùng lần đầu.

### Changed

- Văn bản STAR nằm trong khóa localStorage riêng `language-companion-star-story-text-v1`, không vào backup và không vào dữ liệu lưu chính; backup chỉ có nhãn câu chuyện.
- Today: các nút Phiên nhanh gom vào một nhóm thu gọn; chỉ một panel (Bộ thẻ, Tra cứu, Định vị, Cách học) mở cùng lúc, Esc đóng panel và nút Today cũng đóng panel.
- Gợi ý chấm cục bộ so khớp ý theo khái niệm (vấn đề, việc đã thử, câu hỏi) và bản viết lại không còn thêm câu thừa.
- Lỗi nhập backup hiển thị bằng tiếng Việt nêu đúng khóa hoặc phiên bản; ô chọn chủ đề Phản xạ chia nhóm; ngôn ngữ chưa có bài học bị vô hiệu hóa trong Cài đặt.
- Nhãn dễ hiểu hơn: "Ngày có học", "Kỹ năng", "Lưu lượt đầu (baseline)", "Sang tình huống mới (transfer)", "Hoàn thành tình huống mới (transfer)", "Lưu lượt ôn lại (review)", "Tự chấm theo tiêu chí (self-rubric)".

### Fixed

- Làm bài nhiệm vụ, ghi âm shadowing, mock phỏng vấn và phiên nhanh nay đều tính vào chuỗi ngày học; nhắc backup không còn hiện ở màn Cài đặt; nhãn bài lượt trước ở bước làm lại không còn ghi nhầm "Output của bạn".

### Cảnh báo hạ cấp

- Bản 2.1.0 và cũ hơn dùng schema nghiêm ngặt nên sẽ từ chối file backup có trường `weeklySummary`. Hãy xuất backup bằng bản mới chỉ khi không định hạ cấp, hoặc xóa trường `weeklySummary` khỏi file trước khi nhập vào bản cũ. Văn bản STAR không nằm trong backup nên không đi theo file.

## [2.1.0] - 2026-12-11

Đo thời gian học thật và thêm mock cổng T7 để đối chiếu ngân sách giờ của lộ trình. Định dạng lưu trữ và backup vẫn là version 7; backup cũ không có hai trường mới vẫn nhập được.

### Added

- `studyLog`: phút học thật theo ngày (`{ "YYYY-MM-DD": số phút nguyên >= 0 }`, giữ 90 ngày gần nhất), chỉ đếm khi tab đang hiển thị và bạn ở màn học/luyện; Today hiển thị "tuần này / 7 ngày gần nhất".
- Mock T7: `star-20` (20 phút, 8 câu STAR) và `design-10` (10 phút giải thích thiết kế) với đồng hồ đếm ngược, ghi âm cục bộ tùy chọn và rubric tự chấm 5 tiêu chí 0-2 điểm, đạt từ 7/10.
- `interviewMocks`: tối đa 100 kết quả mock mới nhất (`id`, `kind`, `at`, `durationSec`, `rubricTotal`, `rubricMax`, `passed`, `recorded`), không lưu nội dung trả lời hay audio.
- Backup xuất và nhập thêm hai trường tùy chọn `studyLog` và `interviewMocks` (mặc định rỗng khi thiếu).

### Cảnh báo hạ cấp

- Bản 2.0.0 và cũ hơn dùng schema nghiêm ngặt nên sẽ từ chối dữ liệu đã có `studyLog` hoặc `interviewMocks`, cả localStorage lẫn file backup. Hãy xuất backup trước khi hạ cấp; sau khi hạ cấp, bản cũ sẽ không đọc được dữ liệu này.

## [2.0.0] - 2026-12-10

Hợp nhất nhánh học nhanh (ôn thẻ SRS, thẻ tự tạo, chuỗi ngày học, AI Coach tùy chọn, luyện phản xạ 60-45-30s, xếp lớp nhanh, lộ trình Tiếng Anh 80/20, tra cứu cụm từ) với nhánh cấu trúc lại (3 phiên mỗi mission, thư mục theo vai trò, `storyBank`, `contentRevision`).

### Changed

- Định dạng lưu trữ và backup lên version 7. Backup v3, v4, v5 và cả hai biến thể v6 vẫn được nhập và tự migrate; backup version cao hơn bị từ chối.
- Today, Catalog, Tiến bộ và Cài đặt hiển thị cả lộ trình Software Engineer lẫn Tiếng Anh 80/20; Today giữ cam kết phiên 1/3 và thêm lối vào phiên nhanh, ôn thẻ và phản xạ.

### Added

- Ôn thẻ SRS và bộ thẻ tự tạo, chuỗi ngày học, nghe điền nối âm, luyện phản xạ 60-45-30s, xếp lớp nhanh, học từ tài liệu của bạn, tra cứu cụm 1–4 từ và AI Coach tùy chọn (mặc định tắt, khóa BYOK không nằm trong backup).
- Bốn bài Tiếng Anh 80/20 (A2–C1) với rubric có neo mô tả.
## [1.2.1] - 2026-10-13

Rà soát và sửa chất lượng nội dung 46 mission và 6 bài phát âm; không đổi schema hay giao diện.

### Fixed

- Sửa trọng âm và IPA sai trong các cue phát âm (clarify/requirements, expectations, competency, outcome, excited, responsible, allow list, symptom) và lời hướng dẫn âm cuối sai cho người nói tiếng Việt.
- Bỏ các cụm đệm ("for the team", "at work", "right now") khỏi lựa chọn của bài tập; distractor nay là hiểu nhầm có thật nên không còn lộ đáp án.
- Câu điền của phần ôn từ vựng có gợi ý nghĩa tiếng Việt và nhận các đáp án đồng nghĩa hợp lệ.
- Đồng bộ số từ trong đề với hợp đồng đầu ra, `transferPrompt` với context transfer, và mẫu trả lời với dữ kiện có trong packet bài; sửa mâu thuẫn trong bài đọc stack trace và hội thoại nghe.
- Sửa các lỗi tiếng Anh, bản dịch tiếng Việt và thứ tự bài tập trong báo cáo rà soát.

### Added

- Bài phát âm đuôi -s/-es, các lỗi đặc thù của người Việt và test chống tái phát `tests/content/contentRegression.test.ts`.

## [1.2.0] - 2026-10-12

Gộp toàn bộ epic "learning-companion-remediation" (16 task) thành một bản phát hành.

### Added

- Bốn mươi sáu mission thay cho mười hai: mỗi capability có một bài A2 làm lối vào và ít nhất sáu bài B1/B2
  (có cả hai level); thêm lộ trình phỏng vấn (tell me about yourself, story bank, system design, coding
  think-aloud, hỏi lại người phỏng vấn, đàm phán offer) và lộ trình làm việc (feedback, 1:1, performance
  review, small talk, code review comment).
- Sáu bài nghe hội thoại nhiều giọng và sáu bài đọc tài liệu dài (RFC, API reference, changelog, stack trace,
  GitHub issue, tutorial); Progress có khối "Nghe và đọc dài".
- Từ vựng chuyên ngành (8 đến 15 mục mỗi bài), section ôn từ vựng và bài tự kiểm đa dạng (điền, sắp xếp, ghép,
  sửa lỗi) cho mọi mission.
- Lộ trình A2 đến B1: Today xếp theo level và bỏ bài A2 đã vượt qua; Catalog có nhãn "Lối vào A2", "Tiếp theo"
  và "Bắt đầu với A2".
- Mission chia ba phiên với checkpoint đã lưu, input từng phần, hợp đồng đầu ra thu gọn và Today nêu thời lượng
  phiên hiện tại.
- Chạy offline sau lần mở đầu (service worker), xin lưu trữ bền vững, nhắc xuất backup, trạng thái ghi dữ liệu
  và trạng thái phát model audio trung thực.
- Schema mở rộng: level A2, rubric có dimension và anchors, section nghe/đọc dài/ôn từ, story bank, thời lượng
  nói ngắn từ 20 giây và `contentRevision`.
- Cải thiện accessibility và UX: nút bị chặn bằng `aria-disabled`, quản lý focus, thông báo kết quả, cảnh báo
  khi rời bản nháp, `lang` đúng theo nội dung, đo thời gian viết công bằng.

### Changed

- Lịch ôn tính theo ngày địa phương; transfer và review đánh giá theo hợp đồng độc lập, lưu kết quả và
  `contentRevision` của từng attempt; Today xen kẽ review giữa các capability.
- Đổi `outputContract.targetSeconds` thành `minSeconds` (giữ nguyên `contractRevision` đã lưu) và khóa lưu
  trữ thành `language-learning-companion-storage-v6`; dữ liệu ở khóa cũ được đọc và chuyển mà không mất.
- `src/features/practice` chia theo vai trò (shared, perception, ladder, spoken, interaction, task) với import
  một chiều và mỗi file dưới 300 dòng; test chuyển vào thư mục tương ứng.
- `durationMinutes` bằng thời lượng phiên dài nhất suy ra từ nội dung.
- Tài liệu trong `docs/` được đồng bộ và chuyển vào `docs/`; thêm hướng dẫn thêm bài, quy ước đặt tên và quy
  tắc release.

### Fixed

- Sửa các lỗi chính xác nội dung phát hiện khi review, các cổng đáp án (độ dài, từ khóa, thứ tự) và nhiều lệch
  giữa source, prompt và rubric.
- Sửa lỗi hoàn thành khi transfer chưa đạt, review lệch ngày, và vài nit giao diện (lớp CSS vô tác dụng, landmark
  thừa, tiêu đề tab, `strict` tường minh).
- Chia chunk nội dung theo capability để mọi chunk JS dưới 500 kB.

## [2.0.0] - 2026-11-28

### Added

- Tách cấu hình đa ngôn ngữ (`src/domain/language/language_config.ts`, `src/infrastructure/storage/learner_preferences.ts`) với `targetLanguage` (mặc định `'en'`, sẵn sàng `ja`/`zh`/`ko`/`es`/`fr`/`de`), `nativeLanguage`, locale TTS/STT và bộ đếm đơn vị `word` vs `character` trong `Settings`, `CapabilityTask` và `SpokenResponse`.
- Bổ sung **Gói Tiếng Anh 80/20 (A2–C1)** (`src/content/core_80_20_track.ts`) giao tiếp & công việc chung song song track Software Engineer hiện có cùng bộ lọc `Lộ trình` và `A2` trên `Catalog`.
- Thêm luồng **Định vị nhanh 2 phút** và **Kiểm tra vượt cấp (Test-out)** (`src/domain/learning/placement.ts`, `PlacementAndTestOutModal`) gợi ý vùng `i+1` mà không khóa tuyến tính các bài học khác.
- Thêm chế độ **Học từ tài liệu của bạn** (`src/domain/learning/custom_material.ts`, `CustomMaterialSession`) cho phép dán text/email/transcript thật tại máy để tách câu luyện `GuidedShadowing` và đẩy trực tiếp vào SRS.

### Changed

- Mở rộng `schema.ts`, `normalization.ts` và `use_app_store.ts` hỗ trợ `cefrLevel` `A2–C1` cùng metadata `targetLanguage`, `nativeLanguage`, `track`, đồng bộ `PRODUCT.md`, `ARCHITECTURE.md` và `README.md`.

## [1.5.0] - 2026-11-28

### Added

- Thêm **Live Speech-to-Text (opt-in)** trên `SpokenResponse` (`src/features/practice/speech_recognition.ts`) hiển thị live transcript chỉ trong phiên, tốc độ nói (WPM) và đối chiếu từ khóa chính.
- Thêm **AI Coach tùy chọn (Opt-in)** (`src/infrastructure/ai/`, `src/domain/learning/ai_coach_feedback.ts`, `AiCoachPanel`) cho phép bật Local LLM endpoint hoặc BYOK HTTPS API key trong `Settings`, trả nhận xét sửa câu 3 ý kèm `+ Lưu lỗi vào SRS` 1-click, **Personalized Rewrite** dựa trên ý người học và bảng cụm từ nâng cấp; giữ nguyên fallback 100% cục bộ không request mạng khi tắt.
- Thêm công cụ **Tra cứu nhanh cụm 1–4 từ** (`src/domain/learning/phrase_lookup.ts`, `PhraseLookupPanel`) phân biệt cách dùng Speaking vs Writing, lỗi người Việt hay gặp, câu mẫu và nút `+ Ôn tập` 1-click gắn trực tiếp trên `Today` và `LessonFlow`.

### Changed

- Đồng bộ tài liệu `PRODUCT.md`, `ARCHITECTURE.md` và `README.md` về ranh giới `storageVersion: 6`, opt-in STT, opt-in AI Coach và cơ chế tách biệt BYOK API key (`sessionStorage` theo phiên, không bao giờ xuất ra backup JSON).

## [1.4.0] - 2026-11-28

### Added

- Thêm phiên **Phản xạ 60–45–30s** (`FluencyDrillSession`, domain `src/domain/learning/fluency.ts`) cho phép luyện nói liên tiếp 3 lượt cùng một ý với thời lượng rút dần `60s -> 45s -> 30s`, đồng bộ đếm ngược trên `SpokenResponse` và ghi nhận thời lượng từng lượt kèm chuỗi ngày học.
- Bổ sung cơ chế **rút dần gợi ý 3 mức độ (Dễ / Vừa / Khó)** trong `GuidedShadowing` và `FluencyDrillSession`, chuyển mượt từ đủ mẫu đến ẩn từ khóa rồi chỉ giữ tình huống tiếng Việt.
- Thêm bài tập **Nghe điền nối âm (`MicroDictation`)** tập trung vào cụm từ chức năng/nối âm, có thể mở ngay từ `GuidedShadowing` hoặc tab chuyên biệt trong `FluencyDrillSession`.

### Changed

- Nâng cấp `ModelAudioPlayer` (`src/features/practice/model_audio.ts`, `ModelAudioPlayer.tsx`) hỗ trợ đủ 5 tốc độ (`0.75×`, `0.9×`, `1×`, `1.15×`, `1.25×`), lặp đoạn **Lặp A–B** theo câu/mệnh đề, tùy chọn **Ngắt nhịp 3s** và nút **Dừng**.
- Thêm nút **Phản xạ 60–45–30s** ngay trên thẻ Phiên nhanh ở `Today` và nối luồng điều hướng trong `App`.

## [1.3.0] - 2026-11-28

### Added

- Xây dựng lõi **Chunk & Vocab SRS** (`src/domain/progress/srs.ts`) với 3 mức chấm nhớ (`Quên / Khó / Nhớ tốt`), trích xuất tự động từ vựng, cụm câu và câu ví dụ từ các bài học.
- Thêm nút **+ Ôn tập** 1-click trên từ vựng, cụm câu và câu ví dụ trong `SectionRenderer` và `GuidedShadowing`.
- Thêm phiên **Ôn nhanh 3 phút** dạng active recall (`SrsReviewSession`) cùng modal tạo bộ thẻ cá nhân 3 cách (**Nhập tay**, **Dán danh sách** từ Word/Excel/Docs, **Nhập từ file** CSV/JSON, tối đa 5.000 thẻ) và dải chuỗi ngày học `T2–CN` trên `Today`.

### Changed

- Nâng cấp `ProgressEnvelope` và `useAppStore` lên `storageVersion: 6`, giữ nguyên tương thích migrate ngược từ backup/state `v3`, `v4` và `v5`.

## [1.2.0] - 2026-11-28

### Added

- Thêm lối vào **Phiên nhanh 3–5 phút** ngay trên `Today` để mở thẳng bài luyện cụm câu chức năng (`GuidedShadowing`) trong 1 click bên cạnh tình huống đầy đủ 10–15 phút.
- Bổ sung chọn cụm câu độc lập và ô nhập thay slot tương tác hiển thị câu hoàn chỉnh ở bước `variation` của `GuidedShadowing`.
- Thêm nút bỏ qua 1 click (`optedOut: true`) trong `LearningLoopPractice` để vào thẳng `Sentence chunks` khi người học không cần chạy 14 câu khởi động nghe TTS.

### Changed

- Tối ưu bố cục 2 cột và thu gọn khung yêu cầu đầu ra trong `CapabilityTask` + `LessonFlow` để nút bắt đầu ghi âm/ô viết nằm ngay trong màn hình đầu tiên trên desktop `1440×900` và giảm mạnh cuộn dọc trên mobile.
- Việt hóa tự nhiên các nhãn học thuật trên UI và tách thông báo `Thời lượng nói ngắn hơn yêu cầu` riêng cho bài nói trên `ProgressPage` và `CapabilityTask`.
- Cấu hình `vite.config.ts` bỏ qua `**/.harnix/**` khi theo dõi file để tránh khóa thư mục trên Windows.

### Fixed

- Sửa lỗi `chunkIndex = index % chunks.length` trong `GuidedShadowing` khiến các cụm câu bị nhảy lệch bước.
- Sửa bố cục thanh điều hướng chính trên mobile `390×844` hiển thị trọn vẹn 4 tab không cắt chữ `Cài đặt`.

## [1.1.5] - 2026-08-28

### Fixed

- Sửa các lệch source–prompt–contract–rubric trong runbook, log diagnosis,
  standup, technical decision, architecture, meeting recap, troubleshooting và
  API learning; giữ fact, hypothesis, proposal và unknown behavior đúng ranh giới.
- Sửa ví dụ contrastive stress, bổ sung quy tắc regular `-ed` cùng secondary
  stress knowledge check và hiển thị các field language-support trước đây bị ẩn.

### Changed

- Bổ sung language scaffold và tối thiểu ba auto-check thực tế cho cả 12 mission,
  với output tiếng Anh được yêu cầu rõ và source count/provenance không đổi.
- Khóa quality floor mới bằng regression content/renderer, đồng thời giữ sáu bài
  pronunciation ở chế độ knowledge/reference thay vì suy diễn spoken evidence.

## [1.1.4] - 2026-08-28

### Changed

- Tổ chức lại 12 mission theo capability tại `content/missions` và sáu
  pronunciation reference tại `content/reference/pronunciation`, giữ nguyên
  payload và hành vi runtime.
- Giữ validator research tương thích ngược với đường dẫn archive bằng projection
  task-specific, không sửa artifact lịch sử.
- Bổ sung test khóa taxonomy authoring mới và phân bố 18 lesson.
- Giới hạn full Vitest runner ở tối đa bốn worker để các interaction test jsdom
  giữ thời hạn ổn định khi chạy đồng thời.

## [1.1.3] - 2026-08-27

### Fixed

- Hoàn thiện audit và sửa toàn bộ 18 lesson: evidence packet/model/rubric có thể
  truy vết, learning loop không đọc trước phase sau, reading ladder chỉ dùng input
  đang hiển thị và prompt khớp machine timebox.
- Hiển thị trực tiếp timebox, độ dài và các thành phần bắt buộc từ
  `outputContract` trước khi người học tạo đầu ra; retry reading ladder dùng đúng
  evidence packet của retry thay vì mở editor song song với source.
- Sửa sáu pronunciation lesson v1 thành knowledge-only theo General American
  reference, bỏ claim production/mastery không được quiz đo và sửa terminology,
  intonation, sentence stress cùng shadowing duration.

### Changed

- Phân loại mọi source artifact bằng provenance thật hoặc disclosure dữ liệu mô
  phỏng; API lesson tham chiếu RFC 9110/6585 đúng ranh giới, không coi endpoint,
  header custom, metric hay scenario hư cấu là fact từ standard.
- Bổ sung corpus quality gate cho inventory, source trust, phase isolation,
  fact–hypothesis boundary, timing và objective–assessment consistency.

## [1.1.2] - 2026-08-27

### Added

- Bổ sung source registry/provenance opt-in cho lesson v3, validation fail-closed
  và canonical source resolution trước UI; Daily Standup dẫn Scrum Guide 2020 và
  CEFR Companion Volume 2020 với quyền, vị trí và adaptation note kiểm chứng được.

### Changed

- Ghi rõ dữ liệu Daily Standup là mô phỏng và khung ba phần là quy ước nhóm, không
  phải yêu cầu Scrum hay chứng nhận CEFR.
- Thay raw schema/mode/phase/source format bằng nhãn hướng người học và disclosure
  nguồn dùng keyboard, không thêm runtime fetch hoặc thay progress/storage.

## [1.1.1] - 2026-08-27

### Fixed

- Ràng buộc transfer evidence theo lesson, task, rubric, ngân sách chuẩn bị và các
  cờ độc lập; chặn audio async cũ quay lại sau reset và chỉ tính listen-back khi
  playback kết thúc.
- Dùng chung migration backup/hydration V3/V4 → V5 theo cơ chế fail-closed; dữ
  liệu version tương lai được quarantine khỏi write thường cho đến khi người dùng
  import hợp lệ hoặc xác nhận reset.
- Khóa capability flow bằng auto-check và transition hợp lệ; repeat không bị
  review cũ chiếm luồng, process evidence khôi phục với nhãn trung thực và Progress
  dùng tổng `attemptCount` thực.
- Từ chối exercise/task contract không thể hoàn thành, đồng thời sửa semantics
  choice, fill, matching và ordering.
- Cleanup media khi source đổi hoặc component unmount; bổ sung focus cho phase,
  turn và import confirmation, contrast, document language cùng Catalog empty state.

### Changed

- Phân biệt thông báo hoàn tất transfer, review và mission đã hoàn tất; tài liệu
  phản ánh backup V5 cùng lịch review do content của từng lesson sở hữu.

## [1.1.0] - 2026-08-21

### Added

- Bổ sung Daily Mission ba chặng trên Today, dùng baseline, retry và transfer thật
  để hiển thị tiến trình cùng đích mở lịch ôn; không thêm XP, streak hoặc
  leaderboard có thể bị hiểu nhầm thành năng lực.

## [1.0.2] - 2026-08-21

### Changed

- Refactor Today thành đường vào job-first với sáu tình huống công việc, tự chọn
  lesson phù hợp theo review/resume/baseline và hiển thị Sentence chunks cùng
  Luyện phát âm trước khi mở spoken mission.

## [1.0.1] - 2026-08-21

### Changed

- Bổ sung quy tắc release bắt buộc cập nhật changelog theo kiểu append-only và tăng
  Semantic Versioning theo mức độ thay đổi sau mỗi lần implement.

## [Unreleased]

### Added

- Hoàn thiện P0 pilot `Understand → Retrieve → Repair` cho meeting disagreement và
  technical trade-off: Catalog nêu rõ Sentence chunks/Luyện phát âm, mission có stage navigator và
  recording phải qua playback + listener-oriented checklist trước khi tiếp tục.
- Thêm transfer reason `listen-back-missing` và `interaction-incomplete` để
  timer-only fallback vẫn dùng được nhưng không tạo qualifying evidence giả.
- Thêm `ReadingLadderV1` cho bốn mission technical docs: read once rồi ẩn source,
  extraction có feedback, explain/apply session-only, unseen transfer và delayed retrieval.
- Thêm điều khiển model audio 0.85×/1×/1.15×, requested locale/ synthetic-device
  limitation và three-locale content invariant cho cả sáu spoken loops.
- Mở rộng listener/expert protocol với preregister, primary outcome, power rationale,
  exclusion, subgroup/fairness và stopping rule; chưa ghi participant result.
- Mở rộng `LearningLoopV1` tới cả 6 spoken missions; bổ sung four-phase context
  banks cho architecture walkthrough, ownership interview, technical decision và
  Daily Standup.
- Thêm scripted `interruption`, cue chỉ theo lỗi pre/post diagnostic và listener/
  expert protocol cho intent, critical facts, comprehensibility và agreement.

- Thêm `LearningLoopV1` optional cho spoken v3: perception pretest/training/posttest,
  pronunciation cue theo lỗi, 4–6 functional chunks, guided shadowing, delayed
  imitation, variation, listen-back và scripted clarification/repair.
- Thêm hai pilot `meeting-disagree-and-recap-b2` và
  `technical-tradeoff-explanation-b2`, với context riêng cho baseline, retry,
  transfer và delayed review.
- Thêm model-audio adapter local cho bundled assets hoặc browser TTS có nhãn,
  transcript theo phase, replay, voice-availability evidence và honest opt-out.
- Thêm process evidence tối thiểu cho perception/shadowing/listen-back/interaction.
- Thêm optional `performanceTask.practiceContexts` cho schema v3, gồm evidence
  packet riêng ở baseline, transfer và review với validation artifact ID.
- Thêm realism pilot cho `workplace-issue-update-b1`: ba incident evidence packet,
  scaffold F-I-A-R, worked signal map và auto-check về fact/hypothesis/request.
- Thêm sáu mission v3 nghề nghiệp mới, nâng catalog lên 12 mission với hai mission cho mỗi capability.
- Thêm learner-output comparison trong session, playback local, transfer assessment có reason codes và glossary learning loop.
- Thêm pronunciation completion gate lưu exercise ID đã đúng và restart xóa sạch progress của bài.
- Thêm `IMPROVEMENT_PROMPT.md` làm prompt tổng review, research và cải tiến end-to-end theo sáu outcome, từ audit và research có mục tiêu đến implement, verification và báo cáo evidence.
- Xây dựng capability-first learning engine cho sáu outcome của Software Engineer: giao tiếp công việc, đọc tài liệu kỹ thuật, họp quốc tế, giải thích kỹ thuật, phỏng vấn quốc tế và học công nghệ bằng tiếng Anh.
- Thêm năm mission schema v3 và normalize Daily Standup v2 thành mission thứ sáu; mỗi mission có baseline, input, performance, self-feedback, retry, transfer và delayed review.
- Thêm Today queue, Catalog theo capability, trang evidence tiến bộ và Settings cho backup/import/reset metadata.
- Thêm learning/progress domain thuần, lịch review 1–3–7 ngày, attempt history có giới hạn và progress aggregation theo capability.
- Thêm `focusCriterionId` optional, pure transfer assessment và regression tests cho retry/progress evidence.
- Thêm test harness React, accessibility smoke, mission matrix, storage migration, privacy và spoken timer-only fallback.

### Changed

- Refactor spoken learning loop với tiến trình bốn bước hướng người học, trạng thái
  pronunciation cá nhân hóa minh bạch và Guided Shadowing có chunk/step counter,
  nút quay lại cùng controls thân thiện với keyboard và mobile.
- Hoàn tất four-phase `practiceContexts` cho toàn bộ 12 mission v3; bổ sung
  clarification contexts và focused-retry evidence packet còn thiếu cho issue update.
- Nâng progress/backup lên v5 với `activeProcessEvidence` allowlist để perception,
  shadowing và interaction metadata sống qua reload; migrate v3/v4 không lưu hoặc
  suy diễn learner audio, transcript hay response.
- Migrate Daily Standup từ v2 sang v3 capability mission; giữ function
  yesterday–today–blocker và thêm cold baseline, retry, unseen transfer, D2/D7.
- Training mistakes vẫn nhận immediate feedback nhưng không tự tạo pronunciation
  target nếu pre/post diagnostic không kích hoạt cue.

- Nâng backup/progress contract lên `ProgressEnvelopeV4`; backup V3 được migrate
  an toàn với `process: null`, còn learner response/audio vẫn session-only.
- Bổ sung complete runbook cho baseline `technical-doc-action-b1` trước yêu cầu
  đọc một lần rồi viết từ trí nhớ; thêm retry context cho practice contract.
- Spoken capture được key theo lesson/phase/interaction turn để timer, snapshot và
  object URL không rò sang attempt kế tiếp.
- Capability task chỉ render evidence của phase hiện tại; cold baseline không lộ
  instructional input, model response hoặc transfer evidence.
- Chuyển progress sang fresh-only `ProgressEnvelopeV3`: attempt bắt buộc có duration/word count/preparation đo thật, phase checkpoint và exercise progress; từ chối toàn bộ backup v1/v2.
- Refactor spoken capture thành `idle → running → ready → reset`, không thể hoàn thành ở 0 giây và cleanup object URL theo ownership.
- Nâng Progress để hiển thị lịch sử transfer, measured metadata và lý do actionable khi chưa qualifying; navigation reset scroll/focus và ẩn scrollbar trên mobile.
- Refactor UI thành app shell, Today/Catalog/Progress/Settings, generic `LessonFlow`, section renderers và spoken/written capability tasks.
- Chuẩn hóa content bằng canonical schema v3, đồng thời giữ compatibility cho sáu lesson pronunciation v1 và Daily Standup v2 qua parse/normalization thay vì rewrite dữ liệu nguồn.
- Chuyển Zustand thành adapter mỏng trên storage contract v3 có strict validation và import fail-closed.
- Đồng bộ `PRODUCT.md`, `CONTENT.md`, `ARCHITECTURE.md`, `README.md`, `START_HERE.md` và các prompt owner theo product local-only và time-to-capability.
- Refactor self-feedback để chọn một `retry focus` từ criterion chưa đạt, bắt buộc chấm lại rubric sau retry và lưu evidence thật thay vì `not-rated`.
- Đổi Progress từ số “Độc lập” trên mọi attempt sang `Transfer attempts` và `qualifying transfer` đạt toàn bộ rubric trong điều kiện độc lập, kèm định nghĩa công khai.

### Removed

- Xóa migration/compatibility progress pre-release, `legacy-unknown` và nhánh bảo toàn completion cũ.
- Xóa các bản thảo Markdown legacy không executable đã được thay bằng owner docs và curriculum JSON.
- Xóa `PROJECT_CONVENTIONS.md` lỗi thời cùng các prompt triển khai/tổng quát trùng với Harnix workflow và `IMPROVEMENT_PROMPT.md`.
- Xóa asset scaffold Vite/React, sprite không dùng, compatibility facade không importer và wrapper parser/type cũ trùng canonical content layer.
- Xóa performance completion helper cũ; learning loop hiện dùng state machine canonical trong domain.

### Security

- Listener/process evidence mới chỉ persist boolean, count và content-owned ID;
  learner audio, transcript và nội dung trả lời tiếp tục chỉ tồn tại trong session.
- Từ chối external audio URL trong content; bundled audio chỉ dùng đường dẫn
  `/audio/...` đã giới hạn và TTS chạy qua browser API tại thiết bị.
- Không persist hoặc upload audio, transcript hay nội dung câu trả lời; written response chỉ tồn tại trong session và audio chỉ dùng local object URL có cleanup.
- Backup chỉ chứa metadata allowlist; import malformed hoặc sai version bị từ chối mà không thay state hiện tại.
- Dependency audit sau refactor không còn vulnerability đã biết.

### Verification

- Thêm regression test cho parse/validation `practiceContexts`, độ khác biệt giữa
  ba evidence packet và phase isolation trong UI.
- Regression suite hiện tại đạt 28 test files và 112 tests; lint và production build đều PASS.
- Manual QA desktop/mobile xác nhận bốn spoken mission mới vào đúng cold baseline và Daily Standup đi trọn perception/shadowing, interruption/clarification, retry và unseen transfer. P2 cũng đi trọn technical read-once → extraction → application → performance, xác nhận source/model được khóa đúng lúc, ba tốc độ TTS hoạt động, requested locale/giới hạn synthetic hiển thị rõ và viewport 390px không tràn ngang. Console không có app-origin error; đây là QA chức năng synthetic, không phải evidence về efficacy.
