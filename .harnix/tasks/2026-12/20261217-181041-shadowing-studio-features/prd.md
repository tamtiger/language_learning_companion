# PRD: Áp dụng các tính năng Shadowing Studio vào Language Learning Companion

## 1. Mục tiêu & Bối cảnh
Nghiên cứu `shadowingstudio.app` cho thấy nền tảng này mạnh ở các điểm cốt lõi giúp luyện Shadowing & Dictation hiệu quả: (1) nhập phụ đề SRT/VTT và ghép câu thông minh, (2) phản hồi khớp từng từ khi nói nhại theo câu mẫu, (3) luyện nghe chép chính tả cả câu, (4) tự ghi âm & nghe lại để đối chiếu, và (5) bấm vào từ trên transcript để tra nghĩa + điều khiển nhanh bằng phím tắt. Repo hiện tại đã có nền tảng `CustomMaterialSession`, `GuidedShadowing`, `MicroDictation`, `ModelAudioPlayer`, `mediaRecorder.ts`, `phraseLookup.ts` và `speechRecognition.ts`.

## 2. Phạm vi & Ngoài phạm vi
- **Trong phạm vi**:
  - Hỗ trợ parse nội dung `.srt` / `.vtt` (dán trực tiếp hoặc tải file) và ghép các dòng phụ đề rời thành câu hoàn chỉnh trong `CustomMaterialSession`.
  - Tích hợp kiểm tra nói nhại từng từ (live STT qua `startLiveSpeechRecognition` + fallback nhập tay) và hiển thị độ chính xác % + highlight từ đúng/thiếu/thừa trong `GuidedShadowing`.
  - Bổ sung chế độ chép chính tả cả câu kèm word-level diff trong `MicroDictation`.
  - Bổ sung ghi âm cục bộ & phát lại (`startLocalAudioRecording`) trong `GuidedShadowing`.
  - Bổ sung click-to-lookup trên từ của transcript (`lookupPhraseContextual` + lưu SRS) và phím tắt điều khiển (`Space` phát/dừng, `ArrowLeft`/`ArrowRight` chuyển chunk).
- **Ngoài phạm vi**:
  - Không tích hợp YouTube iframe, không gọi API AI trả phí, không thay đổi schema `localStorage` v6, không thêm dependency npm.

## 3. Giả định (Assumptions)
- `validated`: `CustomMaterialSession`, `GuidedShadowing`, `MicroDictation`, `speechRecognition.ts`, `mediaRecorder.ts` và `phraseLookup.ts` đều đã tồn tại và có test Vitest tương ứng.
- `validated`: Dự án dùng `oxlint` và `vitest` (qua `harnix verify-plan`).
- `assumed`: Người dùng trên trình duyệt không có Web Speech API hoặc microphone vẫn muốn kiểm tra khớp từ qua ô nhập dự phòng; tác động nếu sai: thấp, vì là fallback tùy chọn.

## 4. Yêu cầu & Hợp đồng
- `ac-1`: Parse `.srt`/`.vtt` loại bỏ `WEBVTT`, số thứ tự cue, timestamp (`-->`), thẻ HTML/VTT (`<...>`), gộp các dòng thành câu hoàn chỉnh trước khi tách tối đa `maxSentences` câu.
- `ac-2`: Pure function `compareShadowingTranscript(expected, spoken)` trả về danh sách token kèm trạng thái (`matched` | `missed` | `extra`) và `accuracy` (0–100%).
- `ac-3`: `MicroDictation` hỗ trợ 2 chế độ (`cloze` mặc định và `full-sentence`) với diff từng từ rõ ràng.
- `ac-4`: Ghi âm cục bộ trong `GuidedShadowing` sử dụng `startLocalAudioRecording()`, hiển thị `<audio controls>` để nghe lại và gọi `dispose()` + `URL.revokeObjectURL()` khi unmount/đổi chunk.
- `ac-5`: Bấm vào từ trên transcript trong `GuidedShadowing` mở thẻ tra cứu nhanh dùng `lookupPhraseContextual` + nút lưu SRS; phím tắt `Space` / `ArrowLeft` / `ArrowRight` bỏ qua khi focus đang ở `input`/`textarea`/`select`.
