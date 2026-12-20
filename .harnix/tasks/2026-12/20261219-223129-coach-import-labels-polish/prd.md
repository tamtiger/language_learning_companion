# PRD: Gợi ý chấm, lỗi nhập backup, ô chọn chủ đề và nhãn Cài đặt dễ hiểu

Epic: `20261219-204909-weekly-goal-star-prep`, member thêm sau vòng dùng thử 2. Thứ tự chạy: A, B, D (task này), C. C vẫn là task cuối và phát hành 2.2.0 một lần.

## 1. Context & Problem Statement (Bối cảnh & Vấn đề)

Người dùng dùng thử vòng 2 trên giao diện thật và báo các phát hiện sau; mỗi mục đã được đối chiếu với mã:

- **N1 (đúng, trung bình).** `src/domain/learning/aiCoachFeedback.ts` dòng 124-127: phần tử yêu cầu ("problem", "what I tried", "one question") được tách thành từ rồi kiểm `lower.includes(từ)` trên bản nháp. Bản nháp tự nhiên không chứa chữ "tried" hay "question" nên luôn báo "chạm 0/3".
- **N2 (đúng).** Dòng 68 luôn nối câu "Next, I will keep the team updated as soon as it is verified." vào "bản viết lại từ ý của bạn", tức thêm ý người học chưa nói.
- **N3 (đúng).** `Settings.tsx` dòng 90 nối nguyên `result.error` (zod hoặc `JSON.parse`) vào thông báo tiếng Việt: "Unsupported storage version 2", "Unrecognized key(s)", "Unexpected token".
- **N6 (đúng).** `FluencyDrillSession.tsx` đưa mọi bài có `performanceTask` (hơn 50) vào một ô chọn, lẫn bài nghe, đọc, viết.
- **N8 (đúng).** `Settings.tsx` hiện "(targetLanguage)" và "(nativeLanguage)" và liệt kê mọi `LANGUAGE_PROFILES` dù nội dung học chỉ có tiếng Anh.

## 2. Scope & Boundaries (Phạm vi & Ranh giới)

- **In-Scope**: so khớp khái niệm cho gợi ý chấm cục bộ; bỏ câu tự thêm; Việt hóa lỗi nhập backup ở tầng giao diện; `<optgroup>` cho ô chọn chủ đề Phản xạ; nhãn và lựa chọn ngôn ngữ trong Cài đặt; một check chạy thật trên trình duyệt.
- **Out-of-Scope (Non-Goals)**:
  - Không đổi lớp lưu trữ, schema, `storageVersion`, chuỗi lỗi gốc của `parseBackup`.
  - Không đổi `buildFluencyPrompts`, không đổi nội dung bài học, không thêm AI thật hay gọi mạng.
  - Không xóa ngôn ngữ khỏi `LANGUAGE_PROFILES`, không đổi ô "Ngôn ngữ hướng dẫn" ngoài việc bỏ tên trường.
  - Không đổi version và CHANGELOG (task C làm).

## 3. Anchored Acceptance Criteria (Tiêu chí Nghiệm thu Cốt lõi)

Văn bản đầy đủ: `harnix status --criteria`. Theo check hẹp:

- **ac-1 đến ac-4** (`chk-coach-feedback`); **ac-5 đến ac-7** (`chk-backup-errors`).
- **ac-8** (`chk-fluency-groups`); **ac-9, ac-10** (`chk-language-labels`).
- **ac-11** (`chk-exercise-ui`, kịch bản `e2e/import-labels.mjs`).
- **ac-12** (`chk-conventions`, `chk-lint`, `chk-typecheck`, `check-suite`).

## 4. Architectural & Safety Constraints (Ràng buộc Kiến trúc & An toàn)

- Việt hóa lỗi chỉ ở tầng giao diện (`describeBackupError` thuần); thông báo luôn giữ tên khóa hoặc đường dẫn để người học biết sai ở đâu và dữ liệu hiện tại luôn được giữ nguyên.
- Không `useAppStore()` không selector; file mới dưới 300 dòng; tách `LanguageSettings.tsx` và `backupErrorMessages.ts` khỏi `Settings.tsx`.
- Không có test cũ nào bị đổi; test cũ của gợi ý chấm phải xanh nguyên văn.
- Check trình duyệt thật: cổng 5183, `--host 127.0.0.1`, phiên trình duyệt tạm (localStorage trống), không đọc hay ghi dữ liệu thật; ảnh chụp ghi ở `.harnix/tmp/e2e/` (bị ignore), không commit.
- Không commit, không tạo nhánh khi chưa được duyệt.

## 5. Assumptions (Giả định)

| # | Giả định | Trạng thái | Tác động nếu sai |
|---|---|---|---|
| 1 | Chỉ bài A2 hỏi đồng nghiệp có ba phần tử trên; các bài khác dùng phần tử khác | validated một bài (`workplace-ask-for-help-a2.json` dòng 342-346), assumed cho bài còn lại | Thấp: phần tử không có khái niệm vẫn so theo chữ như cũ |
| 2 | `result.error` của lớp lưu trữ luôn bắt đầu bằng đường dẫn khóa hoặc là thông báo `JSON.parse`/zod | assumed | Trung bình: lỗi lạ rơi về câu chung "Backup không hợp lệ" kèm mã lỗi rút gọn |
| 3 | jsdom hỗ trợ `<optgroup>` và thuộc tính `disabled` của `<option>` | validated (DOM chuẩn) | Thấp |
| 4 | Chrome hoặc Edge có trên máy và Playwright do `harnix tool` tìm được | validated (đã mở trình duyệt thử ngày 2026-12-19) | Trung bình: check chỉ đạt mức `partial` |
| 5 | Người học chưa dùng ngôn ngữ ngoài tiếng Anh | assumed | Thấp: mục đã lưu vẫn hiển thị |

## 6. Premortem (chi tiết ở `--add-risk`)

`r-coach-concept-false-positive`, `r-settings-file-size`, `r-e2e-environment`.
