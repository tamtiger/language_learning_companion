# PRD: Thống kê thời gian học thật và mock cổng T7 có bấm giờ + rubric

## 1. Context & Problem Statement (Bối cảnh & Vấn đề)
Đo thời gian học thực theo ngày (studyLog), thêm chế độ Mock T7 (star-20, design-10) lưu interviewMocks, và xuất/nhập hai trường này trong backup mà không đổi storageVersion 7.

## 2. Scope & Boundaries (Phạm vi & Ranh giới)
- **In-Scope**:
  - Thống kê thời gian học thật và mock cổng T7 có bấm giờ + rubric
- **Out-of-Scope (Non-Goals)**:
  - (Chưa có non-goals bổ sung)

## 3. Anchored Acceptance Criteria (Tiêu chí Nghiệm thu Cốt lõi)
- **ac-1**: Store có studyLog dạng {YYYY-MM-DD: phút nguyên >= 0}, chỉ giữ 90 ngày gần nhất, cộng dồn theo ngày và làm tròn phút; hàm thuần được kiểm thử.
- **ac-2**: Chỉ tính thời gian khi tab đang hiển thị và người dùng ở màn học/luyện; Today hiển thị 'tuần này X phút / 7 ngày gần nhất Y phút'.
- **ac-3**: Mock T7 có hai loại star-20 (20 phút, 8 câu STAR) và design-10 (10 phút), đồng hồ đếm ngược, ghi âm tùy chọn, rubric cố định 5 tiêu chí 0-2 điểm và ngưỡng đạt là hằng số.
- **ac-4**: Kết quả mock lưu vào interviewMocks (tối đa 100 mục mới nhất) với đúng các trường id, kind, at, durationSec, rubricTotal, rubricMax, passed, recorded; không lưu nội dung câu trả lời hay audio.
- **ac-5**: Backup xuất ra có studyLog và interviewMocks; backup cũ thiếu hai trường vẫn nhập được với mặc định rỗng; round-trip xuất rồi nhập giữ nguyên; storageVersion vẫn là 7.
- **ac-6**: npm test, npm run lint, npm run build và các check changelog/release thành công; CHANGELOG và version theo quy ước repo.

## 4. Architectural & Safety Constraints (Ràng buộc Kiến trúc & An toàn)
- Bảo đảm ranh giới kiến trúc và tính toàn vẹn của mã nguồn.
- Giữ vững các invariant hiện tại, tuân thủ TDD và phòng ngừa hồi quy (regression).
- Mọi thay đổi tuân thủ AGENTS.md và các guide trong .harnix/spec/guides/ của dự án, và không để lọt rò rỉ bảo mật.
