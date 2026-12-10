# PRD — P1a: Lõi Chunk & Vocab SRS và hàng đợi ôn nhanh 3 phút mỗi ngày

## 1. Bối cảnh & Mục tiêu
- Người học ngoại ngữ cần gặp lại từ vựng, cụm câu chức năng (`sentence chunks`) và câu ví dụ đúng thời điểm sắp quên để biến kiến thức thành phản xạ bật ra tự động.
- Bổ sung mô hình `+ Ôn tập` 1-click trên từ/cụm/câu ví dụ và tạo bộ thẻ cá nhân 3 cách (Nhập tay, Dán danh sách, Nhập file) cùng chuỗi ngày học nhẹ `T2–CN`.

## 2. Giả định & Ràng buộc
- `validated`: `progress_storage.ts` dùng `.strict()` trên mọi envelope, cần nâng một bước lên `storageVersion: 6` và giữ migration `v3/v4/v5 -> v6`, từ chối `v1/v2/v7+`.
- `validated`: Toàn bộ domain SRS chạy thuần trong `src/domain/progress/srs.ts` nhận `Date` (clock), không dùng `window` hoặc `localStorage`.
- Giữ local-only privacy: không gửi thẻ học hoặc bản nháp ôn tập ra ngoài; giữ bảng màu WCAG AA.

## 3. Acceptance Criteria
- `ac-1`: Domain SRS thuần tính lịch ôn (`forgot`/`hard`/`good`), trích xuất thẻ từ bài học, dựng hàng đợi ôn 3 phút, parse bộ thẻ dán/file và tính chuỗi ngày `T2–CN`.
- `ac-2`: Storage/backup nâng lên `storageVersion: 6` tương thích ngược `v3/v4/v5 -> v6`; nút `+ Ôn tập` hoạt động ngay trên từ vựng, cụm câu, câu ví dụ trong `SectionRenderer` và `GuidedShadowing`.
- `ac-3`: Phiên ôn nhanh 3 phút active recall chạy từ `TodayPage` & `App.tsx`; toàn bộ test, lint và build pass.
- `ac-4`: Modal tạo bộ thẻ hỗ trợ Nhập tay, Dán danh sách (Word/Excel/Docs), Nhập file (CSV/JSON) tới 5000 thẻ tự tạo; dải `T2–CN` trên `TodayPage` cập nhật khi hoàn tất ôn thẻ.

## 4. Non-goals
- Không đồng bộ server hay yêu cầu tài khoản.
- Chưa tích hợp STT hoặc AI Coach (thuộc P2).