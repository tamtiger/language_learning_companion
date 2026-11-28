# PRD: P3: Nội dung 80/20, học từ tài liệu thật và kiến trúc đa ngôn ngữ

## 1. Context & Problem Statement (Bối cảnh & Vấn đề)
Mở rộng app từ 12 bài SWE B1–B2 thành nền tảng học tiếng Anh 80/20 (A2–C1, giao tiếp & công việc chung song song track SWE), cho phép người học dán tài liệu thật vào để tự tạo bài shadowing/SRS cục bộ, và tách cấu hình ngôn ngữ để sẵn sàng mở rộng đa ngôn ngữ.

## 2. Scope & Boundaries (Phạm vi & Ranh giới)
- **In-Scope**:
  - P3: Nội dung 80/20, học từ tài liệu thật và kiến trúc đa ngôn ngữ
- **Out-of-Scope (Non-Goals)**:
  - Chưa sản xuất hàng loạt khóa học ngoại ngữ thứ hai ngoài tiếng Anh trong task này (chỉ chuẩn hóa kiến trúc và kiểm chứng bằng fixture)

## 3. Anchored Acceptance Criteria (Tiêu chí Nghiệm thu Cốt lõi)
- **ac-1**: Tách cấu hình targetLanguage (mặc định 'en'), nativeLanguage ('vi'), locale TTS và bộ đếm đơn vị (word vs character) khỏi component UI hardcode.
- **ac-2**: Có luồng Quick Placement 2 phút chọn trình độ/mục tiêu và gói nội dung tiếng Anh giao tiếp & công việc 80/20 song song track Software Engineer hiện có.
- **ac-3**: Tính năng 'Học từ tài liệu của bạn' cho phép dán đoạn text/email/transcript thật tại local để tách câu luyện nghe/shadowing và đẩy cụm câu vào SRS; toàn bộ test, lint và build pass.
- **ac-4**: Có Bài kiểm tra vượt cấp theo chặng/chủ đề (Test-out) bên cạnh Quick Placement để bỏ qua nội dung đã vững và gợi ý đúng trình độ i+1 mà không khóa cứng các bài học khác.

## 4. Architectural & Safety Constraints (Ràng buộc Kiến trúc & An toàn)
- Bảo đảm ranh giới kiến trúc và tính toàn vẹn của mã nguồn.
- Giữ vững các invariant hiện tại, tuân thủ TDD và phòng ngừa hồi quy (regression).
- Mọi thay đổi tuân thủ AGENTS.md và các guide trong .harnix/spec/guides/ của dự án, và không để lọt rò rỉ bảo mật.
