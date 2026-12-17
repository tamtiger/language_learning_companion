# Áp dụng các tính năng Shadowing Studio phù hợp vào repo

- **ID:** 20261217-181041-shadowing-studio-features
- **Mode:** full
- **Status:** completed/finishing
- **Created:** 2026-12-17 18:10:41 +07:00
- **Updated:** 2026-12-17 18:29:59 +07:00

**Verdict:** PASS — all acceptance criteria met or waived

## Summary

| Item | Progress | Details |
| --- | --- | --- |
| Acceptance criteria | 100% | 5/5 met or waived |
| Required checks | 100% | 7/7 passed |
| Residual risks | 1 | risk-1: medium |

## Goal

Nghiên cứu các tính năng cốt lõi của shadowingstudio.app và tích hợp 5 tính năng phù hợp nhất với kiến trúc 100% offline/local-first của language_learning_companion: (1) nhập phụ đề SRT/VTT & ghép câu thông minh, (2) kiểm tra nói & chấm khớp từng từ trong GuidedShadowing, (3) chế độ nghe chép chính tả cả câu kèm diff từng từ trong MicroDictation, (4) ghi âm cục bộ & nghe lại trong GuidedShadowing, và (5) click-to-lookup trên transcript + phím tắt điều khiển.

## Non-goals

- Không nhúng YouTube iframe hoặc phụ thuộc backend/API AI bên ngoài
- Không thay đổi schema localStorage v6 hoặc thêm dependency npm mới
- Không xây dựng browser extension

## Relevant paths

- `src/domain/learning/customMaterial.ts`
- `src/domain/learning/fluency.ts`
- `src/domain/learning/phraseLookup.ts`
- `src/domain/learning/shadowingScoring.ts`
- `src/features/lesson-player/mediaRecorder.ts`
- `src/features/practice/deck/CustomMaterialSession.tsx`
- `src/features/practice/shared/ModelAudioPlayer.tsx`
- `src/features/practice/spoken/GuidedShadowing.tsx`
- `src/features/practice/spoken/MicroDictation.tsx`
- `tests/domain/learning/customMaterial.test.ts`
- `tests/domain/learning/shadowingScoring.test.ts`
- `tests/features/practice/deck/CustomMaterialSession.test.tsx`
- `tests/features/practice/shared/ModelAudioPlayer.test.tsx`
- `tests/features/practice/spoken/GuidedShadowing.test.tsx`
- `tests/features/practice/spoken/MicroDictation.test.tsx`

## Artifacts

- [`prd.md`](./prd.md) — outcome, scope, acceptance criteria narrative.
- [`plan.md`](./plan.md) — implementation checklist and slices.

## Code impact

| File | Status | Changes |
| --- | --- | --- |
| `src/domain/learning/customMaterial.ts` | modified | +46 / -3 |
| `src/domain/learning/shadowingScoring.ts` | added | - |
| `src/features/practice/deck/CustomMaterialSession.tsx` | modified | +41 / -10 |
| `src/features/practice/shared/ModelAudioPlayer.tsx` | modified | +60 / -2 |
| `src/features/practice/spoken/GuidedShadowing.tsx` | modified | +79 / -2 |
| `src/features/practice/spoken/MicroDictation.tsx` | modified | +75 / -13 |
| `src/features/practice/spoken/ShadowingLookupCard.tsx` | added | - |
| `src/features/practice/spoken/ShadowingSpeechPanel.tsx` | added | - |
| `tests/domain/learning/customMaterial.test.ts` | modified | +39 / -0 |
| `tests/domain/learning/shadowingScoring.test.ts` | added | - |
| `tests/features/practice/deck/CustomMaterialSession.test.tsx` | modified | +27 / -0 |
| `tests/features/practice/shared/ModelAudioPlayer.test.tsx` | modified | +34 / -1 |
| `tests/features/practice/spoken/GuidedShadowing.test.tsx` | modified | +110 / -0 |
| `tests/features/practice/spoken/MicroDictation.test.tsx` | added | - |

## Acceptance criteria

- [x] `ac-1` (met): Người dùng có thể dán hoặc tải file phụ đề .srt/.vtt vào CustomMaterialSession, hệ thống lọc bỏ timestamp, số thứ tự, thẻ HTML và gộp thành các câu hoàn chỉnh để luyện GuidedShadowing và lưu thẻ SRS cục bộ.
- [x] `ac-2` (met): Trong GuidedShadowing, người dùng có thể bật kiểm tra nói từng từ (qua startLiveSpeechRecognition hoặc nhập văn bản dự phòng khi Web Speech API không khả dụng) và xem tỷ lệ khớp cùng từng từ đúng, thiếu hoặc thừa so với câu mẫu.
- [x] `ac-3` (met): Trong MicroDictation, người dùng có thể chuyển giữa chế độ điền cụm nối âm và chế độ chép chính tả cả câu, nhận phản hồi diff từng từ khi kiểm tra đáp án.
- [x] `ac-4` (met): Trong GuidedShadowing, người dùng có thể ghi âm giọng nói cục bộ qua startLocalAudioRecording và phát lại bản ghi để tự đối chiếu với câu mẫu, giải phóng tài nguyên khi dừng hoặc rời bước.
- [x] `ac-5` (met): Trong GuidedShadowing, người dùng có thể bấm trực tiếp vào từ trên transcript để tra nghĩa ngữ cảnh (lookupPhraseContextual) và lưu thẻ SRS tại chỗ, hoặc dùng phím tắt (Space phát/dừng mẫu, ArrowLeft/ArrowRight chuyển chunk) khi không gõ trong ô nhập liệu.

## Required checks

- [x] `chk-1` (focused): Unit và component test cho nhập phụ đề SRT/VTT và tách ghép câu trong CustomMaterialSession — pass (2026-12-17 18:19:53 +07:00)
- [x] `chk-2` (focused): Unit và component test cho so sánh phát âm từng từ trong GuidedShadowing — pass (2026-12-17 18:27:55 +07:00)
- [x] `chk-3` (focused): Component test cho chế độ chép chính tả cả câu và diff từng từ trong MicroDictation — pass (2026-12-17 18:21:10 +07:00)
- [x] `chk-6` (focused): Component test cho ghi âm cục bộ và phát lại trong GuidedShadowing — pass (2026-12-17 18:28:05 +07:00)
- [x] `chk-7` (focused): Component test cho click-to-lookup trên transcript và phím tắt điều khiển audio — pass (2026-12-17 18:28:16 +07:00)
- [x] `chk-4` (full): Chạy toàn bộ suite test của dự án — pass (2026-12-17 18:29:48 +07:00)
- [x] `chk-5` (full): Chạy kiểm tra lint toàn dự án — pass (2026-12-17 18:28:17 +07:00)

## Decisions

- **trace-door** — Xếp loại Full task (two-way door)
  - _Why:_ Không đổi schema localStorage hay public contract nên dễ hoàn tác bằng 1 lần revert, nhưng chạm nhiều layer (domain + UI) và xuất phát từ research web ngoài.
- **dec-1** — Chọn 5 tính năng offline-first từ shadowingstudio.app: SRT/VTT import, word-by-word shadowing check, full-sentence dictation diff, local record & playback, click-to-lookup + shortcuts
  - _Why:_ Tận dụng hạ tầng có sẵn (CustomMaterialSession, GuidedShadowing, MicroDictation, ModelAudioPlayer, mediaRecorder, phraseLookup, speechRecognition) mà không cần backend AI hay dependency ngoài.

## Residual risks

- **risk-1** (medium) — Trình duyệt không hỗ trợ Web Speech API hoặc microphone khiến ghi âm/STT trực tiếp không chạy. Tripwire: isSpeechRecognitionSupported() trả về false hoặc getBrowserMediaSupport() === 'unsupported'. Mitigation: cung cấp ô nhập văn bản dự phòng cho chấm khớp từ và thông báo rõ ràng khi thiếu quyền mic. Stop condition: nếu test jsdom thiếu mock MediaRecorder/SpeechRecognition thì tách logic thuần sang domain.

## Evidence

- skipped (2026-12-17 18:16:27 +07:00): Task contract revised at persisted replan: Bổ sung 2 tính năng phù hợp từ Shadowing Studio theo yêu cầu người dùng: ghi âm & nghe lại giọng mình trong GuidedShadowing (ac-4) và click tra từ trên transcript + phím tắt điều khiển player (ac-5).
- `chk-1` — pass (2026-12-17 18:19:53 +07:00): npx vitest run tests/domain/learning/customMaterial.test.ts tests/features/practice/deck/CustomMaterialSession.test.tsx — exit 0
- `chk-2` — pass (2026-12-17 18:27:55 +07:00): npx vitest run tests/domain/learning/shadowingScoring.test.ts tests/features/practice/spoken/GuidedShadowing.test.tsx — exit 0 _(1 earlier rerun not shown; see task.json for full history)_
- `chk-3` — pass (2026-12-17 18:21:10 +07:00): npx vitest run tests/features/practice/spoken/MicroDictation.test.tsx — exit 0
- `chk-6` — pass (2026-12-17 18:28:05 +07:00): npx vitest run tests/features/practice/spoken/GuidedShadowing.test.tsx — exit 0 _(1 earlier rerun not shown; see task.json for full history)_
- `chk-7` — pass (2026-12-17 18:28:16 +07:00): npx vitest run tests/features/practice/spoken/GuidedShadowing.test.tsx tests/features/practice/shared/ModelAudioPlayer.test.tsx — exit 0 _(1 earlier rerun not shown; see task.json for full history)_
- `chk-5` — pass (2026-12-17 18:28:17 +07:00): npm lint — exit 0 _(1 earlier rerun not shown; see task.json for full history)_
- `chk-4` — pass (2026-12-17 18:29:48 +07:00): npm test — exit 0 _(1 earlier rerun not shown; see task.json for full history)_
