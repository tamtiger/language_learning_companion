# PRD: P1b: Luyện phản xạ Fluency 60-45-30s và nâng cấp Listening/Shadowing Player

## 1. Context & Problem Statement (Bối cảnh & Vấn đề)
Bổ sung bài tập Fluency Drill (nói lặp lại cùng một ý với thời gian rút dần 60s -> 45s -> 30s) để bỏ thói quen dịch ngầm trong đầu, đồng thời nâng cấp trình phát audio (tốc độ 0.75x–1.25x, lặp câu A-B loop, dictation cụm từ nối âm).

## 2. Scope & Boundaries (Phạm vi & Ranh giới)
- **In-Scope**:
  - P1b: Luyện phản xạ Fluency 60-45-30s và nâng cấp Listening/Shadowing Player
- **Out-of-Scope (Non-Goals)**:
  - Chưa tích hợp Speech-to-Text hoặc chấm AI (P2)

## 3. Anchored Acceptance Criteria (Tiêu chí Nghiệm thu Cốt lõi)
- **ac-1**: Chế độ Fluency Drill cho phép thực hiện 3 lượt nói liên tiếp cùng một chủ đề với bộ đếm rút dần 60s -> 45s -> 30s và ghi nhận thời lượng từng lượt.
- **ac-2**: ModelAudioPlayer hỗ trợ dải tốc độ 0.75x/0.9x/1x/1.15x/1.25x, nút lặp lại cụm/câu và tùy chọn ngắt nhịp để nhại theo mượt mà.
- **ac-3**: Có bài tập nghe điền cụm từ ngắn (micro-dictation) tập trung vào từ chức năng/nối âm; toàn bộ test, lint và build pass.
- **ac-4**: Hỗ trợ 3 mức rút dần gợi ý (Dễ / Vừa / Khó) khi luyện cụm câu và phản xạ: Dễ giữ đủ mẫu và gợi ý, Vừa ẩn các slot chính để tự điền/nói, Khó chỉ giữ tình huống hoặc gợi ý tiếng Việt.

## 4. Architectural & Safety Constraints (Ràng buộc Kiến trúc & An toàn)
- Bảo đảm ranh giới kiến trúc và tính toàn vẹn của mã nguồn.
- Giữ vững các invariant hiện tại, tuân thủ TDD và phòng ngừa hồi quy (regression).
- Mọi thay đổi tuân thủ AGENTS.md và các guide trong .harnix/spec/guides/ của dự án, và không để lọt rò rỉ bảo mật.
