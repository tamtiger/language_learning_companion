# PRD: P2: Phản hồi sửa lỗi thực chất bằng Local STT và Opt-in AI Coach

## 1. Context & Problem Statement (Bối cảnh & Vấn đề)
Giải quyết tình trạng tự chấm mù bằng cách thêm Live Speech-to-Text (opt-in trên trình duyệt) và AI Coach tùy chọn (BYOK API key hoặc Local LLM như Ollama) trả phản hồi sửa câu 3 ý ngắn gọn, vẫn giữ 100% chế độ offline fallback khi không bật.

## 2. Scope & Boundaries (Phạm vi & Ranh giới)
- **In-Scope**:
  - P2: Phản hồi sửa lỗi thực chất bằng Local STT và Opt-in AI Coach
- **Out-of-Scope (Non-Goals)**:
  - Không bắt buộc API key hay kết nối mạng để sử dụng các tính năng học cốt lõi
  - Không gửi dữ liệu khi người dùng chưa bật opt-in rõ ràng

## 3. Anchored Acceptance Criteria (Tiêu chí Nghiệm thu Cốt lõi)
- **ac-1**: SpokenResponse hỗ trợ opt-in SpeechRecognition hiển thị live transcript chỉ trong phiên hiện tại, tốc độ nói (WPM) và đối chiếu ý/từ khóa chính.
- **ac-2**: Settings cho phép cấu hình opt-in AI Coach (Local LLM endpoint hoặc BYOK API key); sau khi nói/viết có thể nhận phản hồi 3 ý (đạt ý chưa, cách nói tự nhiên hơn, 1 lỗi lặp cần lưu SRS 1-click).
- **ac-3**: Khi tắt opt-in hoặc offline, app vận hành 100% cục bộ không lỗi và không phát sinh request mạng; toàn bộ test, lint và build pass.
- **ac-4**: AI Coach (khi bật opt-in) trả thêm bản viết/nói lại dựa trên chính ý của người học (Personalized Rewrite) kèm bảng từ/cụm nâng cấp thay vì chỉ hiện bài mẫu cố định.
- **ac-5**: Bổ sung công cụ Tra cứu nhanh từ/cụm 1–4 từ hiển thị cách dùng riêng trong Speaking vs Writing, lỗi người Việt hay gặp, câu mẫu và nút '+ Ôn tập' 1-click; cập nhật đồng bộ PRODUCT.md và ARCHITECTURE.md.

## 4. Architectural & Safety Constraints (Ràng buộc Kiến trúc & An toàn)
- Bảo đảm ranh giới kiến trúc và tính toàn vẹn của mã nguồn.
- Giữ vững các invariant hiện tại, tuân thủ TDD và phòng ngừa hồi quy (regression).
- Mọi thay đổi tuân thủ AGENTS.md và các guide trong .harnix/spec/guides/ của dự án, và không để lọt rò rỉ bảo mật.
