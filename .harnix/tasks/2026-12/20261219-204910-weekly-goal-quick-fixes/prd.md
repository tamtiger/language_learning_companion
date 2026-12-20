# PRD: Mục tiêu tuần và sửa nhỏ (phút/240, streak mission, nhắc backup, nhãn retry)

Epic: `20261219-204909-weekly-goal-star-prep`, task 1/4 (A → B → D → C; D là member thêm sau vòng dùng thử 2).

## 1. Context & Problem Statement (Bối cảnh & Vấn đề)

Người học là dev .NET hướng tới FDE, có 10 giờ/tuần, trong đó cần 4 giờ tiếng Anh. Dùng thử app như người học cho thấy bốn vấn đề nhỏ, đã đối chiếu với mã:

- **E1 (đã xác minh).** `src/features/today/TodayPage.tsx` dòng 293-295 chỉ in "tuần này {n} phút / 7 ngày gần nhất {m} phút", không có mục tiêu.
- **E4 (đã xác minh).** `recordDailyStudyActivity()` chỉ được gọi ở `SrsReviewSession.tsx:74`, `FluencyDrillSession.tsx:107`, `CustomMaterialSession.tsx:154,183`. Luồng mission (`recordCapabilityAttempt` trong `useAppStore.ts`) không gọi, nên làm xong mission Today vẫn "0 ngày liên tiếp" dù `useStudyTimer` vẫn cộng phút.
- **E4 vòng 2 (đã xác minh thêm).** Người dùng quan sát mission 4 lượt vẫn "0 ngày liên tiếp" cạnh "tuần này 12 phút"; phiên nhanh (`GuidedShadowing` mở từ `App.tsx`, `onComplete` chỉ đặt `quickPracticeDone`) và Mock T7 (`recordInterviewMock` chỉ thêm vào `interviewMocks`) cũng không ghi ngày học. Phút học tính đúng nên không đưa vào nghi ngờ.
- **E6 (đã xác minh).** `App.tsx:193` luôn render `ExportReminder`, kể cả ở trang Cài đặt (nơi đã có nút xuất và dòng "Lần xuất cuối").
- **E7 (đã xác minh, sửa vị trí).** Nhãn "Output của bạn · chỉ trong phiên này" nằm ở `LearnerOutput.tsx:7` (không phải `AttemptPhase.tsx`), dùng chung cho retry (`AttemptPhase.tsx:47-52`), `FeedbackPhase.tsx:13` và `InteractionPhase.tsx`. Ở retry nó là bài của lượt trước, còn đề và dữ kiện đã đổi (`practiceContexts.retry` có ở mọi bài có performanceTask). Vòng 2: khối "Model để đối chiếu" cạnh đó (`AttemptPhase.tsx:52`) cũng là mẫu của đề cũ nên cần nhãn tương ứng.

## 2. Scope & Boundaries (Phạm vi & Ranh giới)

- **In-Scope**:
  - `weeklyGoalMinutes` (mặc định 240, 30 đến 1200, số nguyên) trong learnerPreferences, ô nhập trong Cài đặt, Today hiện "X/240 phút".
  - Ghi chuỗi ngày học trong `recordCapabilityAttempt`.
  - Ẩn `ExportReminder` ở trang Cài đặt.
  - Gắn nhãn "Bài lượt trước (đề khác)" cho khối bài cũ ở retry (viết và nói) và nhãn "Mẫu của đề lượt trước (để đối chiếu)" cho khối mẫu.
  - Tính ngày học cho phiên nhanh, Mock T7 và mọi lần ghi phút học lớn hơn 0 (quyết định `d-streak-all-flows`).
  - Check chạy thật trên trình duyệt (`e2e/_helpers.mjs`, `e2e/weekly-goal.mjs`).
- **Out-of-Scope (Non-Goals)**:
  - Không đổi `storageVersion`, envelope, backup hay `weeklySummary` (thuộc task B).
  - Không đưa `weeklyGoalMinutes` vào backup (preference nằm ở khóa localStorage riêng).
  - Không đổi cách đếm phút (`useStudyTimer`), không đổi streak của SRS, luyện phản xạ, tài liệu riêng (chỉ thêm ghi ngày học ở `addStudyMinutes`, phiên nhanh và Mock T7).
  - Không lưu việc bấm "Để sau" của nhắc backup (vẫn chỉ trong phiên, quyết định `d-reminder-session-dismiss`).
  - Không thêm thông báo "đạt mục tiêu", không gợi ý bài theo mục tiêu (task B), không gọn Today (task C).
  - Không đổi `isExportOverdue`, không ẩn nhắc backup trong flow tập trung.
  - Không đổi nội dung bài học.

## 3. Anchored Acceptance Criteria (Tiêu chí Nghiệm thu Cốt lõi)

Văn bản đầy đủ: `harnix status --criteria`. Tóm tắt theo check hẹp:

- **ac-1, ac-2** (`chk-goal-pref`): mặc định 240, dữ liệu hỏng về 240 mà không mất `testedOutLevels` và `preferredTrack`.
- **ac-3, ac-4** (`chk-goal-settings`): nhập hợp lệ thì lưu; không hợp lệ thì báo lỗi và giữ giá trị cũ.
- **ac-5, ac-6, ac-7** (`chk-today-goal`): Today hiện "0/240", "95/240", "/300".
- **ac-8, ac-9, ac-10, ac-11** (`chk-attempt-streak`): một lượt luyện tính một ngày học; cùng ngày không cộng thêm; ngày liền sau cộng; lượt không đạt vẫn tính.
- **ac-12** (`chk-today-streak`): Today hiện "1 ngày liên tiếp".
- **ac-13, ac-14** (`chk-export-reminder`): ẩn ở Cài đặt, còn ở Today và Tiến bộ.
- **ac-15, ac-16, ac-17** (`chk-retry-label`): nhãn retry (viết, nói), nhãn tự đánh giá giữ nguyên.
- **ac-19** (`chk-retry-label`): nhãn khối mẫu của đề cũ ở retry.
- **ac-20, ac-21, ac-22** (`chk-streak-flows`): Mock T7, phiên nhanh và mọi lần ghi phút học tính ngày học, Today nhất quán.
- **ac-23** (`chk-exercise-ui`, kịch bản `e2e/weekly-goal.mjs`): luồng chính chạy thật trên trình duyệt, không console.error, pageerror hay 4xx/5xx.
- **ac-18** (`check-suite`, `chk-lint`, `chk-typecheck`): toàn bộ test, lint, typecheck exit 0.

## 4. Architectural & Safety Constraints (Ràng buộc Kiến trúc & An toàn)

- Tương thích ngược 100%: không đổi schema backup hay `ProgressEnvelope`; learnerPreferences cũ (không có `weeklyGoalMinutes`) phải đọc được và nhận 240.
- Viết test thất bại trước (RED) rồi mới sửa (GREEN); không nới hay xóa test cũ để cho qua. Test cũ chỉ đổi khi đặc tả đổi, và nằm trong danh sách ở `plan.md`.
- Không nhúng id tiêu chí hoặc id check vào comment mã hay tên test (quy ước `.harnix/spec/guides/common.md`).
- Không component nào subscribe cả store (`tests/conventions/storeSelectors.test.ts`).
- Không in bí mật hay đường dẫn tuyệt đối vào log.
- Check trình duyệt thật: cổng 5183, `--host 127.0.0.1`, phiên trình duyệt tạm (localStorage trống), không đọc hay ghi dữ liệu thật của người dùng; ảnh chụp ở `.harnix/tmp/e2e/` (bị ignore), không commit; giả lập thời gian chỉ bằng `page.clock.runFor` từng nhịp tối đa 2000 ms, không `fastForward`.
- Giữ nguyên các thay đổi của người dùng ngoài phạm vi (cây làm việc sạch khi bắt đầu; nhánh `v2`). Không commit, không tạo nhánh khi chưa được duyệt.

## 5. Assumptions (Giả định)

| # | Giả định | Trạng thái | Tác động nếu sai |
|---|---|---|---|
| 1 | `recordDailyStudyActivity` chỉ được gọi ở 4 vị trí liệt kê | validated (`harnix repo-map --refs`, grep) | Thấp |
| 2 | `ExportReminder` render không điều kiện theo trang ở `App.tsx:193` | validated | Thấp |
| 3 | learnerPreferences nằm ở khóa riêng `language-companion-learner-prefs-v1`, không có trong backup | validated (`learnerPreferences.ts`, `createCapabilityBackup`) | Cao nếu sai (cần migration) |
| 4 | `sumThisWeek` tính từ thứ Hai địa phương | validated (`studyTime.ts`) | Thấp |
| 5 | Mọi bài có `performanceTask` đều có `practiceContexts.retry` khác ngữ cảnh lượt chính | validated (quét content/missions) | Nhãn "(đề khác)" sai với bài thiếu retry context |
| 6 | 30 đến 1200 phút là khoảng hợp lý cho mục tiêu tuần | assumed | Thấp, đổi hằng số |
| 7 | Mọi lượt đã lưu (kể cả chưa đạt) nên tính là ngày học | assumed (quyết định d-streak-in-store) | Trung bình: streak dễ tăng hơn kỳ vọng |
| 9 | Chrome hoặc Edge có trên máy và Playwright do `harnix tool` tìm được | validated (đã mở trình duyệt thử 2026-12-19) | Trung bình: check chỉ đạt mức `partial` |
| 10 | `GuidedShadowing` hoàn tất có thể kích hoạt trong test bằng mock | assumed | Trung bình: hạ ac-21 xuống cấp store và báo |
| 8 | Test cũ có kỳ vọng `dailyStreak` bằng 0 sau khi lưu lượt luyện | unknown (đã grep, chưa thấy; kiểm lại khi chạy suite) | Trung bình |

## 6. Premortem (tóm tắt, chi tiết ở `--add-risk`)

- Ghi streak làm vỡ test cũ: tripwire là test store đỏ; stop khi quá 3 test cũ đỏ cùng lý do.
- Trường mới làm mất preference cũ: tripwire là ac-2 đỏ; stop khi load trả mặc định toàn bộ.
- Test phụ thuộc đồng hồ: dùng fake timers giữa tuần.
- Chi tiết thêm ở vòng 2: `r-e2e-environment`, `r-e2e-clock`, `r-streak-mock-test-weight`.
