# PRD: STAR, story bank, tóm tắt tuần và backup tương thích

Epic: `20261219-204909-weekly-goal-star-prep`, task 2/4 (A → B → D → C; D là member thêm sau vòng dùng thử 2). Task này đụng dữ liệu lưu trữ và hợp đồng backup, nên tuân `harnix skill harnix-migration-safety`.

## 1. Context & Problem Statement (Bối cảnh & Vấn đề)

Người học cần 4 giờ tiếng Anh/tuần và 2 câu chuyện STAR bằng tiếng Anh. Các phát hiện, sau khi đối chiếu mã:

- **E2 (đúng một phần).** `buildTodayQueue` (`src/domain/progress/progress.ts`) sắp theo review, resume, baseline, new rồi theo capability và CEFR tăng dần, nên người học vào A2/B1 trước. Đã có đường tắt "Chuẩn bị phỏng vấn" (`WORK_INTENTS` trong `TodayPage.tsx`) nhưng nó chọn bài theo hàng đợi, không theo mục tiêu. `currentCefrLevel` chỉ hiển thị, không tham gia xếp hàng.
- **E3 (đúng một phần, sửa chi tiết).**
  - "Payment rollback" không nằm ở `AttemptPhase.tsx`. Đó là dữ kiện tổng hợp trong `content/missions/international-interview/behavioral-interview-ownership-b2.json` (`practiceContexts.baseline`, hiển thị bằng `PracticeContextPanel.tsx`), và retry, transfer, review dùng dữ kiện khác theo thiết kế.
  - Story bank đã tồn tại: `storyBank` trong store (`useAppStore.ts:160-165`), schema (`progressStorage.ts:145-157`) và có trong backup. Nó chỉ lưu nhãn (≤ 60 ký tự) và năng lực, "không có nội dung câu chuyện" (`storyBank.ts:5`, `docs/ARCHITECTURE.md:134`). Chưa có UI nào gọi `addStory`; chỉ `InterviewMockSession.tsx:62-63` đọc để gợi ý.
  - Bài `interview-behavioral-story-bank-b2` khai báo `storyBank.minStories: 2` nhưng không có mã nào đọc khai báo này.
- **E11 (đã xác minh).** `ProgressPage.tsx` đo theo capability; không có khối theo tuần.
- **E12 (đã xác minh một phần).** Backup v7 có `studyLog` và `interviewMocks` nhưng không có tóm tắt tuần. "Phải tải tay rồi nhập ở hub" là ràng buộc offline-first (app không gửi request mạng) và nằm phía hub; không thuộc task này.

Hợp đồng đã chốt với hub (quyết định d-1 ở repo hub): backup thêm trường TÙY CHỌN `weeklySummary: { weekStart: "YYYY-MM-DD", studyMinutes: số nguyên >= 0, starStories: số nguyên >= 0 }`, không đổi tên; bản v3 đến v7 vẫn nhập được ở hub và app. Hub chưa đọc trường này (`web/signals.py` hiện chỉ có tín hiệu CCA-F), nên định nghĩa `weekStart` là giả định.

## 2. Scope & Boundaries (Phạm vi & Ranh giới)

- **In-Scope**:
  - `weeklyFocus` ("general" hoặc "star-interview") trong learnerPreferences; hàm thuần `prioritizeForFocus`; khối "Mục tiêu tuần" trên Today với nút "Chuẩn bị 2 câu STAR" và đếm "STAR n/2".
  - Panel hai câu chuyện STAR (nhãn, năng lực, bốn phần S, T, A, R); văn bản lưu ở khóa localStorage riêng; `StoryEntry` hiện có làm chỉ mục.
  - `buildWeeklySummary`, khối "Tuần này" ở Tiến bộ, dòng xem trước tóm tắt ở Cài đặt, `weeklySummary` tùy chọn trong backup, parse chịu được trường này.
  - Cập nhật hai mục riêng tư trong `docs/PRODUCT.md` và `docs/ARCHITECTURE.md` (hợp đồng riêng tư đổi: có một khóa văn bản người dùng tự viết, chỉ cục bộ).
  - Vòng dùng thử 2: Mock T7 gợi ý câu chuyện từ kho (N5: `InterviewMockSession.tsx:63` tìm `storyBank` nhưng kho luôn rỗng vì `addStory` không có UI gọi, cùng gốc E3); khóa tương thích trường tùy chọn của backup (N4); check chạy thật trên trình duyệt (`e2e/star-story.mjs`).
- **Out-of-Scope (Non-Goals)**:
  - Không đưa văn bản STAR vào backup, envelope hay khóa persist của store.
  - Không nâng `storageVersion`, không đổi `ProgressEnvelopeSchema`.
  - Không có AI chấm hay sinh STAR; không ghi âm; không dùng văn bản STAR trong Mock T7 (chỉ nhãn như hiện có).
  - Không gắn tag vào schema nội dung; không sửa nội dung bài học.
  - Không sửa phía hub (`web/signals.py`); không tự động chuyển backup sang hub.
  - Không thêm hơn 2 ô câu chuyện, không xuất câu chuyện ra file riêng.
  - Không gọn Today, không đổi nhãn (task C); không sửa CHANGELOG hay version (task C).

## 3. Anchored Acceptance Criteria (Tiêu chí Nghiệm thu Cốt lõi)

Văn bản đầy đủ: `harnix status --criteria`. Theo check hẹp:

- **ac-1** (`chk-focus-pref`): preference `weeklyFocus`.
- **ac-2 đến ac-6** (`chk-focus-queue`): sắp xếp hàng đợi theo mục tiêu, giữ review/resume, no-op khi `general` hoặc khi bài STAR đã xong, chống lệch mã bài.
- **ac-7, ac-8** (`chk-focus-today`): Today đổi bài nhiệm vụ và nhớ lựa chọn.
- **ac-9** (`chk-star-storage`): đọc dữ liệu hỏng không ném lỗi.
- **ac-10 đến ac-15** (`chk-star-store`): lưu, từ chối giá trị sai, cập nhật, xóa, reset, import không mất văn bản.
- **ac-16, ac-22** (`chk-weekly-summary`): đếm câu đủ bốn phần; dựng `weeklySummary`.
- **ac-17, ac-18, ac-19** (`chk-star-ui`): "STAR n/2", panel hai ô, câu nói rõ phạm vi lưu.
- **ac-20, ac-21** (`chk-star-privacy`): văn bản không lọt backup hay khóa persist.
- **ac-23 đến ac-26** (`chk-backup-summary`): xuất, nhập có và không có `weeklySummary`, từ chối giá trị sai.
- **ac-27** (`chk-backup-legacy`): fixture cũ v3 đến v7 và hydrate state cũ không đổi.
- **ac-28, ac-29** (`chk-settings-backup`): nhập trong Cài đặt, dòng xem trước.
- **ac-30** (`chk-progress-week`): khối "Tuần này".
- **ac-31** (`chk-privacy-docs`, `chk-docs-layout`): tài liệu.
- **ac-33** (`chk-mock-story-hint`): Mock T7 hiện dòng gợi ý khi kho có câu chuyện đúng năng lực.
- **ac-34** (`chk-backup-optional`): trường tùy chọn thiếu vẫn nhận, khóa lạ vẫn bị từ chối.
- **ac-35** (`chk-exercise-ui`, kịch bản `e2e/star-story.mjs`): luồng chính chạy thật trên trình duyệt, không console.error, pageerror hay 4xx/5xx.
- **ac-32** (`check-suite`, `chk-lint`, `chk-typecheck`).

## 4. Architectural & Safety Constraints (Ràng buộc Kiến trúc & An toàn)

Kiểm tra theo danh mục `harnix-migration-safety`:

- **Đọc được dữ liệu cũ.** Fixture v3, v4, v5, hai biến thể v6 và v7 hiện có phải cho kết quả migrate bằng trước thay đổi (ac-27). Không sửa các file test fixture đó.
- **Idempotent.** Nhập cùng một backup hai lần cho state bằng nhau; `buildWeeklySummary` thuần, không ghi state.
- **Không đột biến ngầm.** `parseBackup`, `buildWeeklySummary`, `loadStarStoryTexts` chỉ đọc; chỉ `saveStarStory`, `removeStory`, `resetProgress` ghi.
- **Ranh giới validate.** `weeklySummary` validate bằng zod nghiêm ngặt tại `parseBackup` (số nguyên không âm, ngày `YYYY-MM-DD` hợp lệ, không khóa thừa); dữ liệu khóa văn bản STAR validate khi đọc và trả `{}` khi hỏng thay vì ném lỗi.
- **Ghi nguyên tử và rollback.** Văn bản STAR ghi bằng một lệnh `setItem` cho cả bản đồ id đến bốn phần; `StoryEntry` và văn bản được ghi cùng một thao tác `saveStarStory` (nếu ghi văn bản thất bại thì không thêm entry). Rollback: bỏ module `starStoryText.ts` và `weeklySummary` là xóa được hết; dữ liệu cũ không bị đổi định dạng.
- **Hạ cấp (rủi ro thật).** `ProgressBackupSchema` là `.strict()` và version giữ 7, nên bản app cũ từ chối backup có `weeklySummary` (xem `r-downgrade`). Phải ghi vào CHANGELOG ở task C.
- **Riêng tư.** Văn bản STAR là dữ liệu cá nhân: không vào backup, không vào khóa persist của store, không log. Nhãn câu chuyện đã nằm trong backup từ thiết kế v6 và panel phải nói rõ điều này.
- Viết test thất bại trước; không sửa test cũ để cho qua; không nhúng id tiêu chí hoặc id check vào comment hay tên test.
- Component không subscribe cả store; mỗi file feature mới dưới 300 dòng.
- Không commit, không tạo nhánh khi chưa được duyệt. Giữ nguyên thay đổi ngoài phạm vi của người dùng.

## 5. Assumptions (Giả định)

| # | Giả định | Trạng thái | Tác động nếu sai |
|---|---|---|---|
| 1 | Chưa có UI nào gọi `addStory`; `storyBank.minStories` chưa được mã đọc | validated (`harnix repo-map --refs`, grep) | Thấp |
| 2 | Hai bài STAR có `performanceTask`, không có `track`, nằm trong lịch mặc định (track software-engineer) | validated (quét JSON) | Cao: hàng đợi không chứa bài thì ac-7 sai |
| 3 | `parseBackup` hiện chỉ tách `exportedAt` rồi gọi `migrateProgressEnvelope` strict | validated (`progressStorage.ts`) | Cao nếu không tách `weeklySummary` thì mọi backup mới bị từ chối |
| 4 | zustand chỉ persist các trường trong `partialize` (`PersistedAppState`) | validated (`useAppStore.ts`) | Cao: sai thì văn bản STAR lọt vào khóa persist |
| 5 | Hub định nghĩa `weekStart` là thứ Hai địa phương | assumed (hub chưa đọc trường; hợp đồng chỉ nói `YYYY-MM-DD`) | Trung bình: lệch tuần khi xuất vào Chủ nhật |
| 6 | Người dùng chấp nhận lưu văn bản STAR cục bộ (không backup) và hai mục tài liệu riêng tư được sửa | assumed (người dùng đề xuất lưu cục bộ; chưa xác nhận sửa tài liệu) | Cao: cần xác nhận trước khi implement; phương án thay thế là chỉ lưu nhãn (`r-docs-contract`) |
| 7 | Khóa mất khi trình duyệt dọn dữ liệu; backup không cứu được văn bản STAR | validated (theo thiết kế) | Trung bình: người dùng mất hai câu chuyện, cần nói rõ trong panel (ac-19) |
| 8 | "Từ vựng A2 quá dễ với dev 10 năm" (E9) | unknown, thuộc task C | Không ảnh hưởng task này |
| 10 | Chrome hoặc Edge có trên máy và Playwright do `harnix tool` tìm được | validated (đã mở trình duyệt thử 2026-12-19) | Trung bình: check chỉ đạt mức `partial` |
| 11 | Backup v7 thiếu `studyLog` và `interviewMocks` vẫn nhập được, khóa lạ bị từ chối (người dùng quan sát vòng 2) | validated bởi người dùng, test khóa lại ở ac-34 | Thấp |
| 9 | `studyLog` đủ 90 ngày; `sumThisWeek` đúng quanh múi giờ | validated (`studyTime.ts`) | Thấp |

## 6. Premortem (tóm tắt, chi tiết ở `--add-risk`)

- `r-downgrade`: bản cũ từ chối backup mới. `r-parse-strict-strip`: quên tách `weeklySummary` nên backup mới hỏng. `r-star-privacy-leak`: văn bản STAR lọt ra ngoài khóa riêng. `r-docs-contract`: tài liệu riêng tư mâu thuẫn. `r-orphan-text`, `r-today-overlap`, `r-hub-week`, `r-bundle-size`.

## 7. Điều cần người dùng xác nhận trước khi implement

- Lưu văn bản STAR cục bộ (khóa riêng, ngoài backup) có đúng ý? Nếu không, loại ac-9 đến ac-15, ac-17 đến ac-21 và chỉ giữ nhãn (đổi sang replan).
- Định nghĩa tuần của hub (thứ Hai địa phương) khi làm task phía hub.
