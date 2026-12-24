# Kế hoạch: Không mất nội dung STAR khi mở hai tab và giữ được dữ liệu đang cách ly

## Lát cắt (RED rồi GREEN)

- [x] [chk-star] Đọc lại map STAR trước khi ghi và xóa (ac-1, ac-2, ac-3, ac-4)
- [x] [chk-star] Nghe storage của khóa STAR, giữ nháp đang sửa (ac-1, ac-2, ac-3, ac-4)
- [x] [chk-export] Tải chuỗi raw khi cách ly, không ghi Lần xuất cuối (ac-5, ac-6)
- [x] Chạy check toàn bộ (chk-suite, chk-lint) và cập nhật tài liệu theo quy tắc repo.

## File và hợp đồng

- src/shared/hooks/useAppStore.ts: handleStorageEvent, addStory/updateStory/removeStory.
- src/infrastructure/storage/starStoryText.ts: khóa STAR.
- src/features/settings/Settings.tsx: exportBackup.
- CHANGELOG.md: ghi mục Fixed.

## Rủi ro và hoàn tác

- Đồng bộ nhầm ghi đè nháp đang gõ: giữ test starDraftKeep xanh; test đỏ thì dừng.
- File dữ liệu cách ly không nhập lại được bằng nút Import; chỉ dùng để giữ dữ liệu.
- Hoàn tác: revert thay đổi mã của task; không có migration dữ liệu phải đảo.
