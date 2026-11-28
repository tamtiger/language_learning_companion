# PRD: P1a: Lõi Chunk & Vocab SRS và hàng đợi ôn nhanh 3 phút mỗi ngày

## 1. Context & Problem Statement (Bối cảnh & Vấn đề)
Xây dựng hệ thống Spaced Repetition (SRS) ở cấp độ cụm câu (sentence chunks) và từ vựng, tự động gom từ bài học cộng thêm nút lưu cụm khó để tạo phiên ôn tập chủ động (active recall) 3 phút mỗi ngày ngay trên TodayPage.

## 2. Scope & Boundaries (Phạm vi & Ranh giới)
- **In-Scope**:
  - P1a: Lõi Chunk & Vocab SRS và hàng đợi ôn nhanh 3 phút mỗi ngày
- **Out-of-Scope (Non-Goals)**:
  - Không gửi dữ liệu thẻ học lên server
  - Chưa tích hợp STT hoặc AI chấm câu (P2)

## 3. Anchored Acceptance Criteria (Tiêu chí Nghiệm thu Cốt lõi)
- **ac-1**: Domain SRS thuần (nhận clock) tính lịch ôn và phân loại trạng thái nhớ (Quên / Khó / Nhớ tốt) cho từng cụm câu/từ vựng từ dữ liệu bài học.
- **ac-2**: Lưu trữ tiến độ SRS tương thích ngược với local storage/backup v5 và có nút 'Lưu để ôn' ngay trên các cụm câu/từ vựng trong SectionRenderer và GuidedShadowing.
- **ac-3**: Phiên ôn nhanh 3 phút dạng active recall (nghe/gợi ý tiếng Việt -> tự nói hoặc gõ lại cụm tiếng Anh) hoạt động từ TodayPage; toàn bộ test, lint và build pass.
- **ac-4**: Hỗ trợ nút '+ Ôn tập' 1-click trên cả từ vựng, cụm câu lẫn câu ví dụ trong bài học; cho phép tự tạo bộ thẻ cá nhân bằng 3 cách (Nhập tay, Dán danh sách từ Word/Excel/Docs, Nhập file CSV/JSON); hiển thị chuỗi ngày học nhẹ (T2–CN) ghi nhận khi hoàn tất phiên ôn thẻ 3 phút.

## 4. Architectural & Safety Constraints (Ràng buộc Kiến trúc & An toàn)
- Bảo đảm ranh giới kiến trúc và tính toàn vẹn của mã nguồn.
- Giữ vững các invariant hiện tại, tuân thủ TDD và phòng ngừa hồi quy (regression).
- Mọi thay đổi tuân thủ AGENTS.md và các guide trong .harnix/spec/guides/ của dự án, và không để lọt rò rỉ bảo mật.
