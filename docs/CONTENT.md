# Content Contract — Schema v3

> Muốn thêm một bài mới? Làm theo [ADDING_LESSONS.md](./ADDING_LESSONS.md).

## Mục tiêu

JSON dưới `content/**/*.json` là executable curriculum và source of truth cho lesson. UI chỉ hiểu canonical content, không hardcode lesson ID, topic hoặc capability.

Authoring contract mới dùng `schemaVersion: "v3"`. Parser vẫn đọc `v1` và `v2`, sau đó migration/normalization sang `CanonicalLesson`; không rewrite source legacy tại chỗ.

Taxonomy authoring hiện tại:

```text
content/
├── missions/
│   └── <primary-capability>/
│       └── <lesson-id>.json       # 46 mission schema v3
└── reference/
    └── pronunciation/
        └── <lesson-id>.json       # 6 knowledge/reference lesson schema v1
```

Với mission, `<primary-capability>` khớp `capabilities[0]`; tên file
`<lesson-id>.json` khớp field `lessonId`. Thư mục chỉ là taxonomy để biên soạn và
tìm nội dung, không quyết định schema, capability, mode, completion semantics
hoặc runtime behavior. Schema và các field trong JSON vẫn quyết định semantics;
catalog tiếp tục khám phá toàn bộ corpus bằng glob `content/**/*.json`.

## Sáu capability ID

- `workplace-communication`
- `technical-reading`
- `international-meetings`
- `technical-explanation`
- `international-interview`
- `technology-learning`

Mỗi mission v3 có đúng một primary capability; catalog hiện có 46 mission. Mỗi capability
có một bài A2 lối vào; `international-interview` và `workplace-communication` có thêm lộ trình riêng
(sáu bài nghe hội thoại nhiều giọng và sáu bài đọc dài dùng section `listening-source` và `long-reading` với nguồn synthetic do dự án viết; phỏng vấn: tell me about yourself, story bank, system design, coding think-aloud, hỏi lại, đàm phán offer;
công việc: feedback, 1:1, small talk, performance review, code review comment). `workflowTags` mô tả workflow như `issue-update`,
`documentation`, `standup`, `tradeoff`, `interview`, `api-learning`.

## Lesson v3

Ví dụ dưới đây minh họa một policy hợp lệ; `intervalDays` là content-owned và có
thể dùng cadence khác ở từng lesson.

```json
{
  "schemaVersion": "v3",
  "lessonId": "workplace-issue-update-b1",
  "title": "Write an actionable issue update",
  "summary": "Communicate impact, next step and request.",
  "cefrLevel": "B1",
  "durationMinutes": 12,
  "learningObjectives": ["Write an actionable update without translation"],
  "capabilities": ["workplace-communication"],
  "workflowTags": ["issue-update", "async-communication"],
  "sections": [],
  "performanceTask": {},
  "reviewPolicy": { "intervalDays": [1, 3, 7] }
}
```

`sections` là ordered discriminated union:

- `brief`: `id`, `type`, `title`, `body`.
- `language-support`: `id`, `type`, `title`, `vocabulary`, `expressions`.
- `source`: `id`, `type`, `title`, `format`, `content`, cùng optional
  `provenance`; format là `prose | dialogue | meeting-notes | technical-doc |
  code-snippet`.
- `auto-check`: `id`, `type`, `title`, `exercises`; exercise hỗ trợ `choice | fill | matching | ordering`.

`performanceTask` bắt buộc với mission v3:

- identity/context: `id`, `mode: spoken | written`, `title`, `scenario`;
- loop prompts: `baselinePrompt`, `performancePrompt`, `modelResponse`, `retryPrompt`, `transferPrompt`, `reviewPrompt`;
- `outputContract`: `timeLimitSeconds`, `requiredElements`, cùng `minSeconds` cho spoken hoặc `minWords/maxWords` cho written;
- `independenceContract`: `noVietnamese`, `noTranslation`, `noModelAnswer`, `maxHints`, `preparationSeconds`;
- `feedbackPriorities`: 1–4 strings;
- `rubric`: 3–6 item có `id`, `label`, `description`.
- `practiceContexts` (optional): bộ input riêng cho `baseline`, optional `retry`,
  `transfer` và `review`. Mỗi context có `title`, `brief` và 1–4 `artifacts` theo shape của
  section `source`; artifact ID phải duy nhất trong context.
- Spoken task có thể khai báo `learningLoop.version: "v1"`: perception
  `pretest/training/posttest`, 1–2 pronunciation cues, 4–6 functional chunks,
  năm `shadowingSteps`, 2–4 listen-back checks và 1–3 interaction turns.
- Written task có thể khai báo `readingLadder.version: "v1"`: một
  `trainingSource`, 3–6 `extractionItems` có options/correct answer/feedback,
  một `applicationPrompt` và 2–5 `applicationChecklist` items. Ladder không hợp
  lệ trên spoken task; extraction ID phải unique và đáp án phải thuộc options.

`ModelAudioSource` là discriminated union:

- `bundled`: chỉ nhận đường dẫn tương đối an toàn `/audio/...`, transcript,
  `speakerId` và provenance;
- `speech-synthesis`: text, locale và voice hints; UI phải gắn nhãn TTS thử nghiệm.

Player hỗ trợ tốc độ 0.75×/0.9×/1×/1.15×/1.25×. `locale` chỉ là requested locale cho voice
tổng hợp có trên thiết bị; content và UI không được gọi nó là human accent sample.

Learning loop chỉ hợp lệ trên spoken v3 task. Perception cần ít nhất 4 pretest,
6 training có feedback và 4 posttest items. ID trong toàn loop phải duy nhất;
pronunciation cue chỉ được tham chiếu perception item tồn tại. Không dùng URL
audio bên ngoài hoặc pronunciation score không được đo/validate.

Khi có `practiceContexts`, UI phải chỉ hiện context của phase hiện tại. Baseline
không được thấy input giảng dạy, model response hoặc artifact của transfer/review.
Contract này phù hợp với nhiệm vụ cần tổng hợp nhiều bằng chứng; mission cũ không
bị ép migration nếu một prompt độc lập đã cung cấp đủ dữ kiện.

UI phải render một learner-facing summary trực tiếp từ `outputContract` trước khi
chấm output: time limit, target duration hoặc word range, và toàn bộ
`requiredElements`. Summary này không được hardcode hay thay đổi ngưỡng qualifying
transfer. Với reading ladder, retry là read-once phase giống baseline/transfer/review:
source phải được ẩn trước khi editor mở.

## Mở rộng schema (A2, nghe, đọc dài, ôn từ vựng)

Các trường dưới đây đều tùy chọn hoặc có mặc định, nên bài cũ không đổi.

- **CEFR A2.** `cefrLevel` nhận `A2`. Bài A2 bắt buộc có ít nhất một tiêu chí rubric ngôn ngữ
  (`dimension` là `accuracy`, `range` hoặc `register`) và mọi tiêu chí có `anchors`.
- **Rubric.** Mỗi tiêu chí có thể có `dimension` (`task`, `accuracy`, `range`, `register`) và
  `anchors: { met, notMet }` mô tả đạt và chưa đạt trông như thế nào; tối đa 6 tiêu chí.
- **`vocabulary-review`.** Section ôn từ đã dạy: `wordRefs` (≥ 3, phải có trong `language-support`
  của cùng bài) và `exercises` (≥ 3).
- **`listening-source`.** Hội thoại 2 đến 4 người nói: `speakers` (`id`, `label`, `locale`,
  `voiceHints`), `turns` (≥ 4), `durationSeconds` 30 đến 600, `gist` (≥ 1) và `detail` (≥ 2) câu
  hỏi, `listeningNotes` tùy chọn (ghi chú không lưu). Transcript ẩn cho đến khi người học trả lời hết
  câu hỏi hoặc bấm hiện. Giọng đọc là TTS của máy theo `locale` và `voiceHints` của người nói.
- **`long-reading`.** Bài đọc dài 300 đến 2000 từ chia thành `parts` (≥ 3, có mục lục), `skim` (≥ 1 câu
  ý chính) và `scan` (≥ 2 câu, mỗi câu có `locatePartId` trỏ tới một phần). `format` là `rfc`,
  `api-reference`, `changelog`, `log`, `issue`, `tutorial` hoặc `prose`.
- **`reviewPolicy`.** `intervalDays` tăng dần, mỗi giá trị ≤ 180 (ví dụ `[1, 3, 7, 14, 21, 45]`);
  `interleave: true` cho phép Today xen kẽ review của bài này với capability khác.
- **`contentRevision`** (mặc định 1): tăng khi bài đổi theo cách người đã học dở cần biết;
  progress ghi phiên bản lúc vòng học bắt đầu.
- **`storyBank`.** Bài phỏng vấn khai báo `competencies` (`ownership`, `conflict`, `failure`, `leadership`,
  `ambiguity`, `influence`, `mentoring`, `delivery`) và `minStories` (1 đến 5) mà người học cần có.

Nguồn trong `listening-source` và `long-reading` đi qua cùng kiểm tra provenance như `source`.

## Mission A2 lối vào

Mỗi capability có một mission A2 (10 đến 15 phút) để người mới vào đúng mức. Cổng đo được nằm ở
`tests/helpers/a2Rules.ts` và chạy trong `tests/content/a2Missions.test.ts` cho mọi bài `cefrLevel: "A2"`:

- Bài viết: `minWords` 40, `maxWords` ≤ 70, `timeLimitSeconds` ≤ 300. Bài nói: `minSeconds` 20 đến 30,
  `timeLimitSeconds` ≤ 45 và có `learningLoop` đầy đủ (schema cho phép bài nói ngắn từ 20 giây).
- Câu ngắn: chunk ≤ 8 từ, mỗi câu ≤ 14 từ, trung bình ≤ 10 từ (bài mẫu) hoặc ≤ 14 từ (nguồn).
- Prompt song ngữ giảm dần: baseline có tiếng Việt, tỉ lệ tiếng Việt không tăng ở các bước sau, review chỉ tiếng Anh.
- Rubric 3 đến 5 tiêu chí có `anchors` khác nhau, ít nhất một tiêu chí task và một tiêu chí accuracy/range/register.
- `language-support` ≥ 4 từ có collocation và ≥ 3 cụm; `auto-check` ≥ 4 bài gồm điền hoặc sắp xếp.
- `reviewPolicy` có `interleave: true` và ≥ 5 khoảng; learning loop không chứa dữ kiện chỉ có ở transfer hoặc review.
- Nguồn là tài liệu tổng hợp nên mở đầu bằng "Synthetic training artifact — non-production.".

Sáu mission: `workplace-ask-for-help-a2`, `technical-readme-steps-a2`, `learn-a-tool-from-short-docs-a2`
(viết) và `meeting-join-and-repeat-a2`, `explain-what-a-service-does-a2`, `interview-describe-your-job-a2` (nói).
Chưa có người bản ngữ rà soát; xem rủi ro trong task `add-a2-entry-missions`.

Lộ trình: Today xếp theo capability rồi level (A2, B1, B2, C1) và bỏ qua bài A2 mới khi người học đã bắt đầu
bài cao hơn cùng capability (`src/domain/progress/pathway.ts`).

## Thời lượng bài (durationMinutes)

`durationMinutes` không viết tay: nó bằng thời lượng của phiên dài nhất suy ra từ nội dung
(`commitmentMinutes` trong `src/domain/learning/sessions.ts`). Khi sửa nội dung làm đổi độ dài, chạy lại ước lượng và
cập nhật `durationMinutes`; `tests/domain/learning/sessions.test.ts` báo lệch.

## Source registry và provenance

Lesson v3 có thể khai báo `sourceRegistry` opt-in. Mỗi record bắt buộc có
`sourceId`, `kind`, `title`, `publisher`, HTTPS `canonicalUrl`,
`versionOrPublishedAt`, ngày `accessedAt` dạng `YYYY-MM-DD`, `exactLocation`,
HTTPS `licenseIdOrRightsUrl`, `reuseMode` và optional `requiredAttribution`.
Registry ID phải duy nhất.

Một source artifact có thể khai báo `provenance` gồm `origin: original | adapted |
synthetic`, một hoặc nhiều `sourceIds` duy nhất và optional `adaptationNote`.
Reference phải tồn tại trong registry; `synthetic` và `adapted` bắt buộc giải thích
phần dự án biên soạn hoặc thay đổi. Validation áp dụng đồng nhất cho source trong
`sections`, mọi `practiceContexts.*.artifacts` và
`readingLadder.trainingSource`.

Normalization resolve reference thành canonical `resolvedSources` trước khi dữ
liệu tới feature UI. Renderer không đọc registry, không suy luận license và không
fetch metadata. Link canonical/quyền chỉ mở khi người học chủ động chọn; lesson
vẫn hoạt động offline khi không mở link. Source-backed v3 dùng provenance; artifact
synthetic độc lập không được gắn nguồn trang trí và phải tự ghi learner-visible
`Synthetic training artifact — non-production.` trong content. Artifact synthetic
có `sourceIds` (đã điều chỉnh từ nguồn có thật) dùng `adaptationNote` làm phần ghi
nguồn hiển thị cho người học, nên không cần thêm dòng nhãn trên; `adaptationNote`
phải không rỗng và được khóa bằng test. Legacy không bị ép
metadata mà schema không biểu đạt, nhưng reading phải ghi rõ tình huống mô phỏng
hoặc hướng dẫn do sản phẩm biên soạn.

Pilot `daily-standup-b1` dùng Scrum Guide 2020 và CEFR Companion Volume 2020 ở
chế độ `reference-only`. Tên, metric, ticket và sự cố là mô phỏng. Khung
`yesterday–today–blocker` được ghi đúng là quy ước nhóm, không phải yêu cầu của
Scrum; B1 là rationale tham chiếu descriptor, không phải chứng nhận hay endorsement.

`learn-api-from-docs-b2` dùng RFC 9110 cho 202/503/`Retry-After` và RFC 6585 cho
429 ở chế độ `reference-only`. Pulse/Jobs/Exports/Quanta, endpoint, request token,
metric và implementation plan vẫn là fictional training data; RFC không bảo chứng
các chi tiết sản phẩm đó.

## Invariants

- Lesson, section và rubric IDs duy nhất trong scope tương ứng; exercise ID phải duy nhất trên toàn lesson, kể cả giữa nhiều section `auto-check`.
- V3 có 1 primary capability, ít nhất 1 source/input section và đúng 1 performance task.
- Spoken task chỉ có `minSeconds`; written task chỉ có `minWords/maxWords` và `minWords <= maxWords`.
- Baseline không hiển thị `modelResponse` trước attempt đầu.
- Mọi câu factual trong model response phải trace tới evidence packet hiện tại;
  phần chưa được chứng minh phải được viết thành hypothesis, proposal hoặc question.
- Transfer thay content/context nhưng giữ workflow để kiểm tra procedural transfer.
- Evidence-based prompt phải cung cấp đủ artifact ngay tại phase làm bài; không
  yêu cầu người học bịa log, tài liệu, meeting note hoặc chi tiết sự cố.
- Baseline, transfer và review dùng evidence khác nhau khi mục tiêu là kiểm tra
  khả năng áp dụng quy trình vào ngữ cảnh mới.
- Toàn bộ mission v3 có context riêng cho baseline/retry/transfer/review; retry
  giữ communicative function nhưng dùng evidence packet cập nhật hoặc khác ngữ cảnh.
- Learning-loop pilot phải có context riêng cho baseline/retry/transfer/review;
  pre/post dùng item khác nhau, không lộ transcript trước khi learner trả lời và
  không dùng tên, số, quyết định hoặc consequence distinctive của phase sau.
- Bốn technical docs missions có reading ladder và context riêng cho
  baseline/retry/transfer/review. Baseline, transfer và delayed retrieval review
  dùng unseen source; UI ẩn source trước khi learner nhập output từ trí nhớ.
- Mọi spoken v3 mission (21 bài) phải có learning loop; training miss nhận feedback
  ngay nhưng chỉ pre/post diagnostic miss mới kích hoạt pronunciation cue.
- Mỗi spoken loop có 2–3 interaction turns và ít nhất một clarification,
  misunderstanding, repair hoặc interruption.
- Functional chunks mô tả chức năng, nghĩa, slot biến đổi và model audio; variation
  phải thay dữ kiện thay vì chỉ lặp nguyên câu.
- Pronunciation lesson v1 chỉ hoàn thành knowledge quiz khi tất cả exercise trong
  auto-check đã đúng; completion này không đo spoken production, accent accuracy
  hoặc learning efficacy.
- `reviewPolicy.intervalDays` là dãy số nguyên dương tăng dần do từng lesson sở
  hữu; runtime phải dùng đúng policy của lesson thay vì áp một cadence toàn cục.
- Mọi source surface phải có provenance/reference thật hoặc disclosure synthetic
  rõ; không tạo fake registry và không copy proprietary docs.
- Không đưa secret, personal data, remote runtime asset hoặc URL bắt buộc network
  vào lesson. HTTPS canonical reference được phép nếu chỉ là link người dùng chủ động mở.

## Legacy policy

- V1: vocabulary/expressions/reading/exercises, completion theo quiz để giữ
  compatibility. Objective chỉ tuyên bố knowledge/awareness có thể kiểm tra bằng
  quiz; General American là reference dialect, còn device TTS không phải authority.
- V2: cùng base fields và spoken performance task hiện hành; được normalize sang canonical spoken task.
- Legacy lesson không bị ép có evidence giả. `sourceSchemaVersion` được giữ cho diagnostics và completion rule.

## Learning-design quality gate

Mỗi baseline mission phải có authentic input, observable output, timebox, independence conditions, rubric, retry, transfer và delayed review. Auto-check chỉ hỗ trợ comprehension; capability completion cần performance + self-rubric + transfer.

Mỗi mission v3 có đúng một `language-support` section với ít nhất ba expression
có thể tái sử dụng trong nhiệm vụ, tối thiểu ba auto-check exercise có explanation
và `performancePrompt` nói rõ đầu ra bằng tiếng Anh. Scaffold và auto-check giúp
người học hiểu input trước lượt chính; chúng không thay thế performance, rubric,
transfer hoặc chứng minh năng lực.

Renderer hiển thị đầy đủ `definition`, `technicalMeaning`, `collocations`,
`example`, `commonMistake`, `tone` và `alternatives` đã được authoring. Sáu lesson
pronunciation v1 vẫn là knowledge/reference: rule, dictionary notation và quiz
không phải audio perception, spoken production hay evidence về pronunciation
accuracy.

`practiceContexts` đã được rollout tới toàn bộ 46 mission v3 với evidence packet
riêng cho baseline/retry/transfer/review. Đây là coverage của content contract và
generic flow, không phải bằng chứng efficacy.

Mọi spoken mission (21 bài) dùng learning loop P1. TTS/metadata chỉ chứng minh flow có
thể chạy; human listener protocol ở [`EVALUATION_PROTOCOL.md`](./EVALUATION_PROTOCOL.md) mới định nghĩa
intent, critical-fact, comprehensibility và agreement evidence cần thu, nhưng hiện
chưa có dữ liệu để kết luận learner phát âm đúng hoặc giao tiếp tốt hơn.

## Viết đáp án (assessment gate)

Auto-check, perception và reading ladder phải đo hiểu thật, không đo khả năng đoán.
Runtime xáo trộn thứ tự `choice`, `ordering`, `matching`, perception và reading ladder
theo seed riêng cho mỗi lần mở bài (`src/features/lesson/optionOrder.ts`), nên vị trí
tác giả viết không có tác dụng. Điều tác giả phải đảm bảo được kiểm bằng
`tests/content/assessmentQuality.test.ts`; mọi ngưỡng nằm ở hằng số
`ASSESSMENT_THRESHOLDS` ở đầu file đó:

- 3 đến 4 lựa chọn cho mỗi perception, reading ladder và `choice` một đáp án.
- Lựa chọn dài nhất không quá 2,5 lần lựa chọn ngắn nhất, và đáp án đúng không được
  là lựa chọn dài nhất ở quá 45% item toàn corpus (60% trong một bài có từ 5 item).
- Không có hai lựa chọn trùng nhau sau khi chuẩn hóa.
- Nếu đáp án đúng xuất hiện nguyên văn trong audio hoặc source thì phải có ít nhất một
  distractor cũng xuất hiện nguyên văn; distractor là hiểu nhầm có thật (sai chủ thể,
  số liệu, nguyên nhân hoặc hành động), không phải phương án vô lý.
- Bài `ordering` không được viết `options` theo đúng thứ tự `correctAnswer`.

Chấm `fill` chuẩn hóa Unicode NFC, nháy cong/thẳng, hoa/thường, khoảng trắng và dấu câu
cuối; ký hiệu IPA giữ nguyên để các ký hiệu khác nhau vẫn khác nhau. Trường tùy chọn
`acceptedAnswers` (chỉ cho `fill`) liệt kê các dạng đáp án hợp lệ khác. Khi người học
khó gõ một ký tự, dùng `choice` thay vì `fill`.
