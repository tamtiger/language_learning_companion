# Kế hoạch thực thi: Shadowing Studio Features

## Execution Slices

- [x] [chk-1] Slice 1 (ac-1): Viết test RED rồi hiện thực parse `.srt`/`.vtt` & ghép câu thông minh trong `src/domain/learning/customMaterial.ts`, thêm nút tải file `.srt`/`.vtt`/`.txt` trong `src/features/practice/deck/CustomMaterialSession.tsx`.
- [x] [chk-2] Slice 2 (ac-2): Viết test RED cho `compareShadowingTranscript` trong `tests/domain/learning/shadowingScoring.test.ts` và component test trong `tests/features/practice/spoken/GuidedShadowing.test.tsx`, sau đó hiện thực `src/domain/learning/shadowingScoring.ts` và tích hợp UI kiểm tra nói từng từ vào `src/features/practice/spoken/GuidedShadowing.tsx`.
- [x] [chk-3] Slice 3 (ac-3): Viết test RED trong `tests/features/practice/spoken/MicroDictation.test.tsx`, sau đó bổ sung chế độ chép chính tả cả câu và diff từng từ trong `src/domain/learning/fluency.ts` và `src/features/practice/spoken/MicroDictation.tsx`.
- [x] [chk-6] Slice 4 (ac-4): Viết test RED và tích hợp ghi âm cục bộ + nghe lại (`startLocalAudioRecording`) trong `src/features/practice/spoken/GuidedShadowing.tsx`.
- [x] [chk-7] Slice 5 (ac-5): Viết test RED và tích hợp click-to-lookup trên transcript (`lookupPhraseContextual` + lưu SRS) và phím tắt điều khiển (`Space`, `ArrowLeft`, `ArrowRight`) trong `src/features/practice/spoken/GuidedShadowing.tsx` và `src/features/practice/shared/ModelAudioPlayer.tsx`.
- [x] [chk-4] Slice 6 (ac-1, ac-2, ac-3, ac-4, ac-5): Chạy toàn bộ `npm run test` xác nhận xanh 100%.
- [x] [chk-5] Slice 7 (ac-1, ac-2, ac-3, ac-4, ac-5): Chạy `npm run lint` xác nhận không có lỗi lint.
