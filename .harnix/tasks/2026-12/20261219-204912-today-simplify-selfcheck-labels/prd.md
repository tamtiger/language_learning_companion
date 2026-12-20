# PRD: Làm gọn Today, tự kiểm rubric, định vị lần đầu, nhãn dễ hiểu

Epic: `20261219-204909-weekly-goal-star-prep`, task 4/4 (A → B → D → C; D là member thêm sau vòng dùng thử 2). Task cuối epic: phát hành 2.2.0 một lần, gom cả bốn member.

## 1. Context & Problem Statement (Bối cảnh & Vấn đề)

Đối chiếu từng phát hành với mã:

- **E5 (đúng).** `TodayPage.tsx` có thẻ "Phiên nhanh 3–5 phút" với tám nút (Ôn thẻ SRS, Bộ thẻ, Bắt đầu phiên nhanh, Phản xạ 60–45–30s, Tra cứu, Định vị / Vượt cấp, Học từ tài liệu, Mock T7) và heading h2 ngang cấp "Nhiệm vụ hôm nay" (dòng 356 và 445).
- **E8 (đúng một phần).** Số từ đã hiện ở `AttemptPhase.tsx` (`formatLanguageUnitCount`). Điểm rubric từng lượt đã được lưu (`AttemptEvidence.rubric` trong `recentAttempts` tối đa 50; `FeedbackPhase.tsx:45` lưu lượt performance, retry và transfer cũng lưu), nên khẳng định "không lưu điểm rubric" là sai. Còn thiếu: dòng đếm dấu hỏi khi bài yêu cầu "one question" (`requiredElements` của `workplace-ask-for-help-a2`) và nơi so sánh rubric các lượt. Nội dung bài viết vẫn không lưu (`docs/PRODUCT.md`, mục riêng tư).
- **E5 vòng 2 (đã xác minh thêm).** Today đầu có 21 nút nhìn thấy; bốn panel (`showDeckModal`, `showLookupModal`, `showPlacementModal`, `showGuide` ở `TodayPage.tsx` dòng 208-211) là state độc lập nên mở chồng nhau, và không có xử lý Esc nào ở panel Today (grep `Escape` không có kết quả); nút "Today" gọi `navigate('today')` nhưng không đặt lại state cục bộ của `TodayPage`.
- **E8 vòng 2 (quyết định sản phẩm).** Người học vẫn bấm "Đạt" cả bốn tiêu chí khi gợi ý báo lệch và lưu được. Quyết định `d-selfcheck-warn-not-block`: chỉ cảnh báo, không chặn lưu.
- **E9 (đúng một phần).** Nút "Định vị / Vượt cấp" (`TodayPage.tsx`) và `QuickGuidePanel` đã có; thiếu gợi ý ngay lần đầu. "Từ vựng A2 quá dễ với dev 10 năm" là nhận định chủ quan, không kiểm chứng được bằng mã, nên không đưa vào tiêu chí.
- **E10 (đúng một phần).** "Ôn thẻ / bài" ở `TodayPage.tsx:277`, "Capability" ở `CatalogPage.tsx:87`, nút "Lưu baseline", "Sang transfer", "Hoàn thành transfer", "Lưu review" và chú thích "Self-rubric" ở `src/features/practice/task`. Bảng thuật ngữ ở Tiến bộ đã giải thích Baseline và Transfer nên giữ.

## 2. Scope & Boundaries (Phạm vi & Ranh giới)

- **In-Scope**: panel Today mở độc quyền, Esc và nút Today đóng panel; cảnh báo khi tự chấm lệch gợi ý; check chạy thật trên trình duyệt cho cả bộ kịch bản `e2e/`; thu gọn thẻ Phiên nhanh; khối định vị lần đầu; dòng tự kiểm (số từ so với khoảng yêu cầu, dấu hỏi) và dòng "Rubric theo lượt"; đổi nhãn nêu ở E10; phát hành 2.2.0 (version, CHANGELOG gom A, B, D, C).
- **Out-of-Scope (Non-Goals)**:
  - Không tự chấm rubric, không chặn lưu khi tự chấm lệch với gợi ý, không lưu nội dung bài viết, không đổi schema lưu trữ hay backup.
  - Không đóng phiên ôn thẻ SRS bằng Esc (`d-esc-scope`).
  - Không đổi nội dung bài học, không đổi định danh mã hay tên test cho đẹp.
  - Không đổi khối Mục tiêu tuần và panel STAR của task B, không đổi logic hàng đợi.
  - Không đổi nhãn đã có chú giải ở Tiến bộ; không đổi bảng thuật ngữ.
  - Không sửa hub; không đánh giá độ khó từ vựng.

## 3. Anchored Acceptance Criteria (Tiêu chí Nghiệm thu Cốt lõi)

Văn bản đầy đủ: `harnix status --criteria`. Theo check hẹp:

- **ac-1 đến ac-5** (`chk-quick-group`); **ac-6 đến ac-9** (`chk-placement-prompt`).
- **ac-14** (`chk-selfcheck-domain`); **ac-10 đến ac-13** (`chk-selfcheck-ui`); **ac-15** (`chk-rubric-trend-ui`).
- **ac-16 đến ac-19** (`chk-plain-labels`).
- **ac-22, ac-23, ac-24** (`chk-today-panels`); **ac-25, ac-26, ac-27** (`chk-selfcheck-warning`).
- **ac-28** (`chk-exercise-ui`, chạy cả thư mục `e2e/`).
- **ac-20** (`chk-changelog-rule`, `chk-release`, `chk-changelog-entry`).
- **ac-21** (`check-suite`, `chk-lint`, `chk-typecheck`).

## 4. Architectural & Safety Constraints (Ràng buộc Kiến trúc & An toàn)

- Không đụng dữ liệu lưu trữ: không đổi `storageVersion`, envelope, backup, khóa localStorage. `summarizeRubricByPhase` chỉ đọc `recentAttempts`; `selfCheck` thuần, nhận chuỗi từ state cục bộ.
- Tương thích ngược: dữ liệu cũ không có gì thay đổi; không hiển thị gì sai với lượt thiếu.
- Test thất bại trước; test cũ chỉ đổi theo danh sách `d-test-changes` (cập nhật tên nút, thao tác mở nhóm, cấp heading), không nới kỳ vọng hành vi.
- Không nhúng id tiêu chí hay check vào comment; không `useAppStore()` không selector; file mới dưới 300 dòng; tách `QuickSessionGroup.tsx` và `PlacementPrompt.tsx` khỏi `TodayPage.tsx`.
- Phát hành theo `docs/RELEASE.md`: một lần, không sửa mục CHANGELOG cũ.
- Không commit, không tạo nhánh khi chưa được duyệt.

## 5. Assumptions (Giả định)

| # | Giả định | Trạng thái | Tác động nếu sai |
|---|---|---|---|
| 1 | Tám nút nằm trong cùng thẻ "Phiên nhanh" của `TodayPage.tsx` | validated | Thấp |
| 2 | Rubric từng lượt đã được lưu (performance qua FeedbackPhase, retry, transfer) | validated (`useTaskActions.ts`, `FeedbackPhase.tsx:45`) | Trung bình: sai thì ac-14 và ac-15 cần lưu thêm dữ liệu (đã loại khỏi phạm vi) |
| 3 | Chỉ bài A2 hỏi đồng nghiệp có phần tử "one question" trong `requiredElements`; phát hiện bằng `/question/i` | validated một bài, assumed cho các bài còn lại | Thấp |
| 4 | jsdom xử lý `<details>` đóng theo cách test có thể kiểm bằng thuộc tính `open` | assumed | Trung bình: có thể cần kiểm bằng `open` thay vì role (xem `r-details-a11y`) |
| 5 | Task B đã hoàn tất trước C; khối Mục tiêu tuần có file riêng | assumed (thứ tự epic) | Trung bình |
| 6 | Nhận định "từ vựng A2 quá dễ" | unknown, đã loại | Không |
| 8 | Chrome hoặc Edge có trên máy và Playwright do `harnix tool` tìm được | validated (đã mở trình duyệt thử 2026-12-19) | Trung bình: check chỉ đạt mức `partial` |
| 9 | Số nút nhìn thấy trên Today đầu là 21 (1 chính, 8 chế độ phụ, 6 đường tắt) | validated bởi người dùng dùng thử; kiểm lại bằng kịch bản | Thấp: tiêu chí dùng độ chênh (ít nhất 8), không dùng tổng |
| 7 | Ngày phát hành CHANGELOG là ngày implement | assumed | Thấp |

## 6. Premortem (chi tiết ở `--add-risk`)

`r-details-a11y`, `r-today-b-overlap`, `r-label-rename-wide`, `r-selfcheck-privacy`, `r-release-gate`; vòng 2: `r-e2e-environment`, `r-e2e-prior-scripts-break`, `r-warning-noise`.
