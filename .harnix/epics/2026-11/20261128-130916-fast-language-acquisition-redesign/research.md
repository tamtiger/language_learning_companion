# Research — Khảo sát ForumFlash Study (`https://www.forumflashstudy.com/`)

- **Ngày khảo sát:** 2026-11-28
- **Phương pháp:** Mở và tương tác trực tiếp bằng Playwright trên `https://www.forumflashstudy.com/` (`/`, `/review`, `/hoc-lieu`, `/cong-cu`, `/roadmap/ngu-phap/a1`, `/roadmap/tu-vung/education`, `/cong-cu/tra-cuu-tu-vung`).

## 1. Tính năng quan sát được trên ForumFlash Study

1. **Trang chủ & Chuỗi học tập nhẹ (`/`)**:
   - Hiển thị lộ trình 6 bậc CEFR (A1–C2), cây tiến độ XP và chuỗi ngày học liên tiếp (`T2–CN`: *"Học một bài hoặc ôn thẻ để nhóm lửa"*).
2. **Bộ thẻ ôn tập linh hoạt (`/review`)**:
   - Nút `"+ Ôn tập"` gắn trực tiếp trên cả **thẻ từ vựng** lẫn **câu ví dụ trong phần lý thuyết** để đẩy ngay vào hàng đợi ôn tập.
   - Modal `+ Tạo bộ thẻ` hỗ trợ 3 cách nạp dữ liệu thực tế của người học: **Nhập tay**, **Dán danh sách** (từ Word, Excel, Google Docs), và **Nhập từ file**.
3. **Lộ trình ngữ pháp 3 mức độ & Bài vượt cấp (`/roadmap/ngu-phap/a1`)**:
   - Mỗi bài chia 3 mức luyện tập **Dễ (★☆☆) → Vừa (★★☆) → Khó (★★★)** (*"Mức Dễ: Bộ câu cơ bản nhất của bài, giữ nguyên gợi ý"*).
   - Có **Làm bài vượt cấp** (theo chặng A1–C2 hoặc 30 câu theo chủ đề từ vựng) để người học khá hơn không bị kẹt ở phần đã biết.
4. **Công cụ tập trung theo một việc (`/cong-cu` & `/cong-cu/tra-cuu-tu-vung`)**:
   - **Chấm Writing có Personalized Rewrite:** Trả band theo 4 tiêu chí, chỗ cần sửa, **bảng từ vựng gợi ý** và **một bài viết lại từ chính bài của người học**.
   - **Tra cứu từ vựng theo ngữ cảnh dùng thật:** Nhập 1–4 từ → xem nghĩa, cách dùng riêng trong Speaking vs Writing, **lỗi hay gặp**, câu mẫu band cao và phát âm; tự gợi ý sửa lỗi chính tả khi gõ nhầm.

## 2. Phân loại áp dụng vào Epic `20261128-130916-fast-language-acquisition-redesign`

| Ý tưởng từ ForumFlash Study | Quyết định | Ánh xạ vào Epic | Lý do SLA / Thực tế |
|---|---|---|---|
| Nút `"+ Ôn tập"` trên cả từ vựng lẫn câu ví dụ + tạo bộ thẻ bằng Nhập tay / Dán danh sách / Nhập file + chuỗi ngày học nhẹ T2–CN | **Đem về** | **P1a** (`20261128-130918-p1-chunk-vocab-srs`) | Giảm ma sát tạo thẻ SRS từ bài học lẫn tài liệu ngoài (Word/Excel/Docs), tạo thói quen ôn 3 phút mỗi ngày. |
| Rút dần gợi ý 3 mức độ (`Dễ / Vừa / Khó`) cho cùng một cấu trúc/cụm câu | **Đem về** | **P1b** (`20261128-130919-p1-fluency-drill-and-listening-player`) | Áp dụng nguyên lý *scaffolding fading* giúp người học chuyển từ nhìn mẫu sang tự bật ra phản xạ. |
| Personalized Rewrite từ chính bài của người học + bảng cụm từ nâng cấp + Tra cứu nhanh từ/cụm 1–4 từ theo ngữ cảnh Speaking/Writing & lỗi hay gặp | **Đem về** | **P2** (`20261128-130920-p2-stt-and-opt-in-ai-coach`) | Giải quyết "tự chấm mù": sửa trên chính ý của người học giúp nhớ nhanh hơn đọc một bài mẫu xa lạ. |
| Bài kiểm tra vượt cấp theo chặng/chủ đề (Test-out) | **Đem về** | **P3** (`20261128-130921-p3-real-material-tracks-and-multilang-core`) | Giúp người học nhảy thẳng tới vùng kiến thức `i+1` thay vì mất thời gian làm lại bài quá dễ. |
| Khóa tuyến tính tuần tự từ bài 01 A1 ("Hoàn thành chặng trước để mở") | **Không bê về** | — | Trái mục tiêu học nhanh nhất: người đi làm cần vào thẳng tình huống mình sắp dùng hôm nay. |
| Bắt buộc đăng nhập mới cho tra từ / xem thẻ từ vựng | **Không bê về** | — | Phá vỡ nguyên tắc local-first, mở app là học ngay không rào cản tài khoản. |
| Chấm biểu đồ IELTS Task 1 thuần thi cử & hệ thống XP cày cây | **Không bê về** | — | Không phục vụ mục tiêu giao tiếp và làm việc thực tế, dễ biến thành gamification hình thức. |
