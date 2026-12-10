# PRD — P0: Cắt ma sát UI, đưa thực hành lên màn hình đầu và sửa GuidedShadowing

## 1. Bối cảnh & bằng chứng review UI
- Audit trực tiếp bằng Playwright trên `http://127.0.0.1:5174/` ở hai viewport `1440×900` và `390×844` ghi nhận:
  - Bài nói `daily-standup-b1` tốn **73 cú click**, màn hình Input cao **3460px**, nút `Bắt đầu ghi âm` ở Baseline bị đẩy xuống **y=1487** (desktop) và **y=1955** (mobile).
  - `PerceptionPractice` (14 câu TTS tổng hợp) chặn trước khi người học chạm tới `Sentence chunks`.
  - `GuidedShadowing` tính `chunkIndex = index % chunks.length` làm 4 chunk nhảy lệch bước và bước `variation` chưa có tương tác điền slot.
  - Navbar trên `390×844` cắt chữ `Cài đặt`; nhiều nhãn nội bộ lộ trên UI; bài nói ngắn 2 giây bị báo `Output ngắn hơn yêu cầu`.

## 2. Mục tiêu, Phạm vi & Giả định
- **Mục tiêu:** Đưa người học tới hành động nói/viết hoặc luyện nhanh cụm câu ngay trong màn hình đầu tiên mà không phá vỡ learning integrity hay storage V5.
- **Giả định đã kiểm chứng (`validated`):**
  - `learning_loop.ts` đã hỗ trợ sẵn `optedOut: true` trong `COMPLETE_PERCEPTION`.
  - `App.test.tsx` kiểm tra chặt bảng màu tương phản WCAG AA và class `no-scrollbar` trên thanh điều hướng chính.
  - `scripts/check-changelog-rule` và `scripts/check-release.mjs` yêu cầu đồng bộ version giữa `package.json`, `package-lock.json` và đầu `CHANGELOG.md`.

## 3. Acceptance Criteria nguyên tử
- `ac-1`: Thanh điều hướng chính trong `App.tsx` hiển thị đủ 4 tab không cắt chữ trên mobile `390×844` (`scrollWidth <= clientWidth`); `vite.config.ts` bỏ qua `**/.harnix/**` khi watch.
- `ac-2`: `TodayPage` tách rõ lối vào `Phiên nhanh 3–5 phút` (mở thẳng `GuidedShadowing` chỉ bằng 1 click) và `Tình huống đầy đủ 10–15 phút`, giữ nguyên nhiệm vụ hôm nay và 6 đường tắt công việc.
- `ac-3`: `CapabilityTask` thu gọn khung yêu cầu đầu ra/nguồn phụ và bố cục tối ưu để nút `Bắt đầu ghi âm` / ô nháp ở lượt đầu nằm trong màn hình đầu tiên trên desktop `1440×900` (`y + height <= 900`); `LearningLoopPractice` cho phép bỏ qua 14 câu `PerceptionPractice` trong 1 click (`optedOut: true`).
- `ac-4`: `GuidedShadowing` giữ cố định chunk đang chọn qua đủ các bước luyện, cho phép chuyển giữa các chunk và có ô nhập thay slot tương tác hiển thị câu hoàn chỉnh ở bước `variation`.
- `ac-5`: Thay các nhãn học thuật (`Capability-first · local-only`, `Observed evidence`, `Pronunciation legacy`, `Self-rubric`) bằng tiếng Việt hướng hành động; `ProgressPage` và `CapabilityTask` hiển thị `'Thời lượng nói ngắn hơn yêu cầu'` cho bài nói ngắn.
- `ac-6`: Bảo toàn khôi phục `activePhase` và local-only privacy; nâng version đồng bộ lên `1.2.0` và pass toàn bộ test, lint, build, release check.

## 4. Premortem & Ràng buộc
- **Nguy cơ thất bại lớn nhất:** Đổi nhãn hoặc cấu trúc DOM làm gãy các query ngữ nghĩa của `CapabilityTask.test.tsx`, `LessonFlow.test.tsx`, `App.test.tsx` (axe contrast). Được bắt tự động bởi `chk-ui-focused` và `check-suite`.
- **Non-goals:** Không thay đổi `storageVersion: 5`, chưa thêm SRS dài hạn (P1a) hay STT/AI (P2).