# Product — English Capability Engine for Software Engineers

## Product outcome

Ứng dụng giúp Software Engineer Việt Nam rút ngắn **time-to-capability**: từ lần baseline đầu tiên đến khi thực hiện độc lập một nhiệm vụ công việc bằng tiếng Anh và transfer được sang tình huống mới.

Sáu outcome tối cao:

1. Giao tiếp tiếng Anh tự tin trong công việc.
2. Đọc tài liệu kỹ thuật mà không cần bản dịch.
3. Tham gia họp với đồng nghiệp quốc tế.
4. Giải thích ý tưởng kỹ thuật bằng tiếng Anh.
5. Phỏng vấn và làm việc tại công ty nước ngoài.
6. Học công nghệ mới hoàn toàn bằng tiếng Anh.

Ứng dụng là **capability-first**, không phải thư viện bài đọc hoặc quiz. Mỗi mission chạy learning loop: baseline → input → auto-check → performance → self-feedback → retry → transfer → delayed review, chia thành ba phiên ngắn (thử sức và học; luyện và sửa; vận dụng mới) để một lập trình viên chỉ có 10 đến 15 phút vẫn làm xong một phiên.

## Người dùng và công việc cần làm

Người dùng chính là lập trình viên Việt Nam tự học, có ít thời gian và cần dùng tiếng Anh ngay trong standup, issue update, đọc docs, giải thích trade-off, phỏng vấn và học API/framework mới.

Một phiên học tốt phải:

- bắt đầu bằng nhiệm vụ nghề nghiệp rõ ràng và cho biết phiên hiện tại kéo dài khoảng bao lâu (Today: "Phiên n/3 · khoảng m phút");
- thấy trước hợp đồng đầu ra gồm timebox, độ dài mục tiêu và các thành phần bắt buộc;
- tạo spoken hoặc written output trong timebox;
- cho người học tự đối chiếu rubric có cấu trúc;
- khi rubric còn gap, chọn đúng một `retry focus` rồi chấm lại toàn bộ rubric sau retry;
- yêu cầu retry và transfer, không hoàn thành chỉ vì trả lời quiz;
- quay lại đúng practice đến hạn (lịch ôn tính theo ngày địa phương) và quay lại đúng phiên, giai đoạn và phần input đang dở;
- cho thấy evidence theo capability thay vì một điểm trình độ mơ hồ.

## North-star và evidence

North-star: thời gian đến transfer attempt đầu tiên đạt toàn bộ rubric trong điều kiện độc lập đã khai báo.

Một `qualifying transfer` phải là transfer đã hoàn tất, có rubric không rỗng với mọi
criterion `met`, đồng thời không dùng tiếng Việt, bản dịch, model answer, không
vượt `maxHints`, time limit, thời gian chuẩn bị và min/max output do task khai báo; bài nói có yêu
cầu thì phải nghe lại kèm checklist và đủ lượt tương tác. Transfer chưa đạt chưa hoàn tất mission:
mission ở lại giai đoạn transfer và chưa được lên lịch ôn. Progress phân biệt rõ transfer attempt
với qualifying transfer thay vì suy diễn mastery.

Evidence được lưu (Progress hiện hiển thị số attempt, transfer gần đây và lý do chưa đạt; không phải
mục nào dưới đây cũng có màn hình xem):

- baseline, transfer và review attempts;
- rubric criterion `met/not-met/not-rated`;
- rubric criterion được chọn làm retry focus và rubric chấm lại sau retry;
- independence signals: dùng tiếng Việt/bản dịch/model answer, số hint, preparation time;
- duration đo thật, word count cho written output và lý do transfer chưa qualifying;
- lần thực hành gần nhất và lần review kế tiếp.
- với các bài nói: perception pre/post counts, số bước training/shadowing,
  listen-back, cue-to-speech latency, interaction turns và cờ audio variability.

Completion count chỉ là metadata phụ. App không suy diễn proficiency score khi không có human/validated assessment.

## Offline-first và privacy

- Toàn bộ learning flow cốt lõi chạy local-only trong browser (100% không phát sinh request mạng khi tắt opt-in).
- Không bắt buộc account, cloud sync hay paid API.
- Audio, written response, live STT transcript, WPM và phản hồi sửa câu chỉ sống trong session; không persist vào `ProgressEnvelope` và không xuất ra JSON backup.
- **Opt-in Browser STT & AI Coach (tùy chọn):** người học có thể chủ động bật Speech-to-Text trình duyệt (tính WPM và đối chiếu từ khóa trong phiên) và/hoặc AI Coach (Local LLM endpoint hoặc BYOK HTTPS API key) để nhận 3 ý sửa lỗi, Personalized Rewrite và bảng nâng cấp cụm từ.
- **Tách biệt bí mật:** cấu hình endpoint/model lưu cục bộ riêng biệt, BYOK API key chỉ giữ trong `sessionStorage` của phiên hiện tại và tuyệt đối không xuất ra file backup JSON; khi tắt hoặc lỗi mạng luôn fallback 100% cục bộ offline.
- Progress backup (`storageVersion: 7`) chỉ chứa allowlisted metadata (`lessonProgress`, `storyBank`, `srsProgress`, `savedCardIds`, `customDecks`, `dailyStreak`, `studyLog`, `interviewMocks`, `settings`), không gồm tùy chọn người học như mục tiêu tuần, mức vượt cấp và lộ trình; thẻ tự tạo có thể chứa câu từ tài liệu của bạn. Backup được validate trước khi import. Backup có thêm trường tùy chọn `weeklySummary` ({weekStart, studyMinutes, starStories}, chỉ để tham khảo); bản cũ của app sẽ từ chối file backup có trường `weeklySummary`.
- **Văn bản STAR (ngoại lệ cục bộ):** bốn phần Situation, Task, Action, Result do người học viết chỉ nằm trong khóa localStorage riêng `language-companion-star-story-text-v1`, không vào persist chính và không vào backup; backup chỉ có nhãn câu chuyện.
- Media permission chỉ được hỏi sau thao tác rõ ràng của người dùng và luôn có timer-only fallback.
- **Phạm vi offline.** Service worker precache toàn bộ app và nội dung; lần mở đầu tiên cần có
  mạng, sau đó học được khi offline. Dữ liệu chỉ nằm trong một trình duyệt (không đồng bộ giữa
  thiết bị). App xin lưu trữ bền vững (`navigator.storage.persist`), hiện trạng thái trong Cài
  đặt và nhắc xuất backup định kỳ khi có tiến độ mà quá 7 ngày chưa xuất; trình duyệt có thể từ
  chối nên backup là lớp bảo vệ chính.
- Model audio ưu tiên nguồn đóng gói có provenance; pilot hiện dùng speech
  synthesis tại thiết bị, được gắn nhãn rõ và không gửi text ra dịch vụ của app. TTS dùng giọng
  của máy (Web Speech): ưu tiên giọng cài sẵn chạy offline, một số giọng cần mạng, và app báo
  trạng thái phát thật thay vì giả định đã phát.

## Scope hiện hành

- Bốn mươi sáu mission executable. Mỗi outcome có một mission A2 làm lối vào và ít nhất sáu mission B1 hoặc B2
  (có cả hai level); outcome 5 có thêm lộ trình phỏng vấn (giới thiệu bản thân, story bank, system design, coding
  think-aloud, hỏi lại người phỏng vấn, đàm phán offer) và outcome 1 có lộ trình làm việc (feedback, 1:1,
  performance review, small talk, code review comment).
- Mười hai bài luyện nghe hội thoại nhiều giọng và đọc tài liệu dài (sáu bài mỗi loại), mỗi bài kết thúc bằng một
  nhiệm vụ viết; Progress hiển thị tiến độ nghe và đọc dài.
- Mỗi mission có 8 đến 15 từ hoặc collocation chuyên ngành, phần ôn từ vựng và ít nhất 30% bài tự kiểm không phải
  trắc nghiệm (điền, sắp xếp, ghép, sửa lỗi).
- Today xếp bài theo level trong từng capability (A2 trước) và bỏ qua bài A2 mới khi người học đã học bài cao hơn.
- Mission `workplace-issue-update-b1` là pilot realism đầu tiên: baseline,
  transfer và review có evidence packet riêng để người học tổng hợp fact,
  uncertainty, impact, owner và request thay vì phải tự bịa dữ kiện.
- Sáu pronunciation lesson schema v1 tiếp tục chạy qua content normalization như
  bài knowledge/reference; Daily Standup đã được migrate sang spoken v3.
- Pronunciation completion yêu cầu mọi auto-check đúng; restart xóa toàn bộ exercise
  progress. Kết quả này không đánh giá spoken production, accent accuracy hoặc efficacy.
- Mọi spoken mission (21 bài) chạy chuỗi perception → cue theo lỗi diagnostic →
  functional chunks → guided shadowing/delayed imitation/variation → listen-back
  → scripted clarification/interruption/repair → retry/transfer/review.
- Bốn mission đọc docs/log thuộc `technical-reading` và `technology-learning`
  chạy `ReadingLadderV1`: read once rồi ẩn source → trích action/constraint/evidence
  → explain/apply → unseen transfer → delayed retrieval bằng source mới.
- Model audio cho chọn `0.75×/0.9×/1×/1.15×/1.25×`, hỗ trợ lặp đoạn `Lặp A–B`, `Ngắt nhịp 3s` và hiển thị requested locale. Đây là
  synthetic device voice exposure, không phải human accent sample hoặc bằng chứng
  người học đã nghe hiểu accent quốc tế.
- Các công cụ tăng tốc tiếp thu cục bộ gồm **Chunk & Vocab SRS** (active recall 3 phút, tạo bộ thẻ 3 cách, chuỗi `T2–CN`), **Phản xạ 60–45–30s**, **Nghe điền nối âm**, **rút dần gợi ý Dễ/Vừa/Khó**, **Tra cứu nhanh 1–4 từ** (Speaking vs Writing + lỗi người Việt hay gặp), **Core 80/20 Track (A2–C1)** song song track SWE, **Quick Placement + Kiểm tra vượt cấp (Test-out không khóa bài)** và **Học từ tài liệu của bạn**.
- Cấu hình ngôn ngữ mục tiêu (`targetLanguage`, mặc định `'en'`), `nativeLanguage`, locale TTS/STT và chế độ đếm đơn vị (`word` vs `character`) được tách khỏi UI hardcode. Có sẵn cấu hình cho `ja`/`zh`/`ko`/`es`/`fr`/`de` nhưng chưa có bài học nên chưa chọn được.
- Pronunciation trong capability loop chỉ dạy tối đa hai cue làm thay đổi khả
  năng nghe hiểu hoặc ý nghĩa; IPA hỗ trợ cue, không phải syllabus bắt buộc độc lập.
- Schema v3 là authoring contract mới; JSON dưới `content/**/*.json` là executable source of truth.
- Mọi source artifact được phân loại: source-backed v3 resolve provenance thật,
  còn scenario độc lập ghi rõ synthetic/non-production. Standard không bảo chứng
  endpoint, metric, command hoặc incident hư cấu.
- Markdown curriculum legacy đã được loại bỏ; curriculum executable chỉ nằm trong `content/**/*.json`.

Các pilot chỉ xác nhận content contract và learning flow có thể chạy với evidence
theo từng phase. Chưa có learner study hoặc listener calibration nên không được
suy diễn rằng app đã cải thiện phát âm, phản xạ hay hiệu quả học tập.

## Rollout gate P0 → P1 → P2

- **P0:** hai spoken pilot, synthetic content, local TTS và process
  metadata; gate là usability/flow/privacy, không phải efficacy.
- **P1:** 6 spoken missions có context/interaction đa dạng; cue chỉ
  dựa trên lỗi pre/post diagnostic trong phiên. Listener protocol ghi
  `evidence observed`, chưa có listener result hoặc efficacy claim.
- **P2:** 4 technical reading missions có read-once/extract/apply và
  delayed unseen source; TTS có tốc độ điều chỉnh cùng requested locale trung thực.
  Study protocol đã decision-complete nhưng chưa có participant data; chỉ human
  calibration mới có thể hỗ trợ claim về intelligibility hoặc transfer.

- **P3 (hiện tại):** phủ A2 đến B2 cho cả sáu capability, nghe và đọc dài, từ vựng chuyên ngành, phiên học và
  checkpoint. Vẫn chưa có participant data nên chưa có claim về hiệu quả học tập.

Rollback theo content flag: bỏ `learningLoop` khỏi spoken task sẽ trả mission về
capability flow chuẩn mà không làm mất progress đã lưu.

## Non-goals

- Gamification là mục tiêu chính.
- Dạy toàn bộ general English hoặc sản xuất hàng chục lesson trong một increment.
- Tự động upload dữ liệu học tập, thu âm hoặc response khi người dùng chưa bật opt-in AI Coach hoặc lưu bất kỳ API key nào vào progress backup.
- Tự động tuyên bố người học đạt B1/B2/C1 từ self-rubric.

## Source of truth

- `PRODUCT.md`: outcome, privacy, product behavior và success evidence.
- `CONTENT.md`: schema v3, content invariants và authoring rules.
- `ARCHITECTURE.md`: runtime boundaries, storage và verification.
- `START_HERE.md`: hành trình người học.
- `README.md` (root): developer quickstart.

Khi tài liệu mâu thuẫn, owner file theo lĩnh vực ở trên thắng; prompts phải dẫn chiếu owner docs thay vì sao chép contract.
