# Bắt đầu ở đây

English Companion là app local-only giúp bạn luyện sáu capability dùng trực tiếp trong nghề Software Engineer:

- Giao tiếp tiếng Anh tự tin trong công việc.
- Đọc tài liệu kỹ thuật mà không cần bản dịch.
- Tham gia họp với đồng nghiệp quốc tế.
- Giải thích ý tưởng kỹ thuật bằng tiếng Anh.
- Phỏng vấn và làm việc tại công ty nước ngoài.
- Học công nghệ mới hoàn toàn bằng tiếng Anh.

## Cách học nhanh nhất

1. Mở **Today** và làm baseline capability được đề xuất. Nếu mới bắt đầu, vào **Catalog** và chọn
   "Bắt đầu với A2" để đi từ bài ngắn nhất lên B1.
2. Đọc evidence packet của phase (nếu task cung cấp) và chỉ dùng dữ kiện có trong đó.
3. Tạo output trước khi xem model answer; đánh dấu rõ fact và điều chưa chắc chắn.
4. Đọc input/scaffold, làm auto-check nếu có.
5. Với learning-loop pilot: nghe pretest, học cue cần thiết, luyện functional
   chunks bằng shadowing → delayed imitation → variation.
6. Đọc hợp đồng đầu ra, rồi nói hoặc viết trong timebox; nếu ghi âm, nghe lại
   trước khi tiếp tục.
7. Trả lời clarification/repair turn, rồi tự đánh giá rubric trung thực.
8. Chọn một ưu tiên để retry và làm transfer với evidence mới.
9. Quay lại Today khi review đến hạn.

Mỗi mission chia thành ba phiên (thử sức và học; luyện và sửa; vận dụng mới). Bạn có thể dừng sau mỗi phiên: app
nhớ phiên, giai đoạn và phần đang đọc, và Today cho biết phiên tiếp theo mất khoảng bao lâu.

Mục tiêu không phải hoàn thành nhiều bài mà là transfer độc lập trong task giống công việc thật.

## Chạy từ mã nguồn

Cần Node 22.12 trở lên (xem `engines` trong `package.json` và `.nvmrc`), sau đó chạy `npm install` và `npm run dev`.

## Privacy

App chạy offline-first. Audio và nội dung bạn nói hoặc viết chỉ ở phiên hiện tại, không lưu; lựa chọn trắc nghiệm đang làm dở được lưu để làm tiếp. Văn bản STAR lưu trong trình duyệt này và không vào backup. Thẻ SRS bạn tự tạo hoặc lưu từ tài liệu của mình được lưu và có trong backup, nên đừng đưa thông tin mật vào thẻ. Chỉ khi bạn bật AI Coach, nội dung mới được gửi tới endpoint bạn cấu hình. Speech-to-Text dùng của trình duyệt, nên tùy trình duyệt âm thanh có thể được gửi tới dịch vụ của hãng. Nếu trình duyệt không hỗ trợ hoặc từ chối microphone, bạn vẫn luyện bằng timer-only fallback.

## Thuật ngữ trong learning loop

- **Baseline**: lượt làm đầu tiên trước khi xem input hoặc model.
- **Retry**: lượt sửa có trọng tâm sau khi tự đối chiếu rubric.
- **Transfer**: dùng cùng kỹ năng trong một tình huống mới.
- **Qualifying transfer**: transfer đáp ứng rubric, độ dài/thời gian và điều kiện độc lập.
- **Review**: lượt kiểm tra lại theo lịch để củng cố khả năng dùng độc lập.
- **Functional chunk**: khung câu gắn với một chức năng như phản biện, làm rõ,
  recap hoặc repair; bạn thay slot để phản xạ thay vì học thuộc script.
- **Pronunciation cue**: chỉ dẫn ngắn cho âm/nhịp có thể làm người nghe hiểu sai;
  IPA chỉ là ký hiệu hỗ trợ, không cần học toàn bộ trước khi nói.

## Nội dung hiện có

- Bốn mươi sáu mission: mỗi capability có một bài A2 để vào nghề và ít nhất sáu bài B1 hoặc B2, kèm lộ trình
  phỏng vấn, lộ trình làm việc, sáu bài nghe hội thoại và sáu bài đọc tài liệu dài.
- Mỗi bài có từ vựng chuyên ngành kèm phần ôn lại và các bài tự kiểm đa dạng (điền, sắp xếp, ghép, sửa lỗi).
- `Actionable issue update` là pilot có evidence packet riêng cho baseline,
  transfer và review; hãy phản hồi nếu dữ kiện thiếu, thừa hoặc khó hiểu.
- Mọi bài nói (24 bài: 21 mission và 3 bài của track 80/20) có perception, pronunciation cue, guided shadowing, listen-back và
  interaction/repair.
- Daily Standup và sáu lesson pronunciation vẫn chạy qua normalization; các bài
  pronunciation v1 là knowledge/reference quiz, không phải đánh giá phát âm khi nói.
- Artifact có nguồn thật hiển thị provenance; scenario độc lập ghi rõ là dữ liệu
  mô phỏng/non-production và không cần network để học.
- Catalog có thể lọc theo lộ trình, kỹ năng và CEFR.
- Trên Today, thẻ **Mục tiêu tuần** cho soạn 2 câu chuyện STAR (chỉ lưu trên máy này), nhóm Phiên
  nhanh có **Mock T7**; đặt số phút học mỗi tuần trong **Cài đặt**.

Chi tiết product xem `PRODUCT.md`; content schema v3 xem `CONTENT.md`; kiến trúc và migration xem `ARCHITECTURE.md`.
