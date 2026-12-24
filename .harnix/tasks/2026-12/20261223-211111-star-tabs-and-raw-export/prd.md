# Không mất nội dung STAR khi mở hai tab và giữ được dữ liệu đang cách ly

## Mục tiêu

Người học không mất chữ STAR hay dữ liệu gốc khi mở nhiều tab hoặc khi dữ liệu lưu không đọc được.

## Tiêu chí nghiệm thu

- ac-1: Lưu hoặc xóa một câu chuyện ở tab B không làm mất chữ STAR của câu chuyện khác đã lưu ở tab A.
- ac-2: Tab đang mở hiện chữ STAR do tab khác lưu mà không cần tải lại.
- ac-3: Bản nháp STAR đang sửa dở không bị đồng bộ ghi đè.
- ac-4: Sau khi xóa toàn bộ tiến độ ở một tab, lưu ở tab kia không khôi phục chữ STAR đã xóa.
- ac-5: Khi dữ liệu đang cách ly, file tải về chứa đúng nguyên chuỗi dữ liệu đã lưu.
- ac-6: Khi dữ liệu đang cách ly, tải file không cập nhật ngày Lần xuất cuối.

## Ngoài phạm vi

- Không đổi storageVersion hay định dạng backup
- Không thêm tính năng mới
- Không đưa chữ STAR vào backup
- Không gộp hai bản sửa của cùng một câu chuyện: lần lưu sau thắng

## Giả định

- validated: handleStorageEvent chỉ xử lý khóa chính; backup không chứa starTexts.
- validated: exportBackup không kiểm trạng thái quarantined.
