# Chương trình quản lý thư viện câu lạc bộ đọc sách

Người duyệt: Nguyen Thanh · Trạng thái: đã duyệt

## User story

Là chị Ngọc (người quản lý thư viện câu lạc bộ đọc sách), mình muốn có chương trình dòng lệnh hỗ trợ mượn trả sách theo quy định, xem danh sách phiếu quá hạn và tìm nhanh đầu sách theo tên sách hoặc tên tác giả, để thay thế việc ghi chép và dò từng dòng trên sổ tay.

## Tiêu chí chấp nhận

1. Liệt kê toàn bộ đầu sách theo thứ tự trong dữ liệu books kèm số bản còn:
   `node scripts/try.js books` → `S01 | Lập trình JavaScript cơ bản | Nguyễn Văn Hùng | còn 1/2`, `S02 | Cấu trúc dữ liệu và giải thuật | Lê Minh Châu | còn 0/1`, `S03 | Mạng máy tính nhập môn | Trần Quốc Bảo | còn 2/3`, `S04 | Cơ sở dữ liệu | Phạm Thị Lan | còn 1/2`, `S05 | Kỹ năng thuyết trình | Đỗ Hoàng Yến | còn 1/1`, `S06 | Git cho người mới | Vũ Đức Anh | còn 1/2`, `S07 | Thiết kế giao diện web | Hoàng Mai Phương | còn 0/1`, `S08 | Toán rời rạc | Bùi Thanh Tâm | còn 1/2` → mã thoát 0

2. Tạo phiếu mượn hợp lệ với hạn trả sau 14 ngày kể từ hôm nay (18/12/2026 tới 01/01/2027), kể cả khi bạn đọc có phiếu hạn đúng hôm nay (BD05 có PM008 hạn 18/12/2026 chưa tính quá hạn):
   `node scripts/try.js borrow S03 BD05` → `Đã tạo phiếu PM010: S03 cho BD05, hạn trả 01/01/2027` → mã thoát 0

3. Nhập mã sách và mã bạn đọc viết thường kèm khoảng trắng vẫn khớp hợp lệ và in mã viết hoa theo dữ liệu:
   `node scripts/try.js borrow " s03 " " bd05 "` → `Đã tạo phiếu PM010: S03 cho BD05, hạn trả 01/01/2027` → mã thoát 0

4. Sau khi mượn thành công, phiếu được lưu và số bản còn của sách giảm 1:
   `node scripts/try.js borrow S03 BD05 + books` → `Đã tạo phiếu PM010: S03 cho BD05, hạn trả 01/01/2027` và dòng S03 đổi thành `S03 | Mạng máy tính nhập môn | Trần Quốc Bảo | còn 1/3` → mã thoát 0

5. Báo lỗi khi lệnh mượn thiếu tham số:
   `node scripts/try.js borrow S01` → `Cách dùng: node src/app.js borrow <mã sách> <mã bạn đọc>` → mã thoát 1

6. Báo lỗi khi mã sách không tồn tại, giữ nguyên chữ người dùng gõ (đã cắt khoảng trắng hai đầu):
   `node scripts/try.js borrow " s99 " BD01` → `Không có sách s99` → mã thoát 1

7. Báo lỗi khi mã bạn đọc không tồn tại, giữ nguyên chữ người dùng gõ:
   `node scripts/try.js borrow S01 bd09` → `Không có bạn đọc bd09` → mã thoát 1

8. Báo lỗi khi bạn đọc đang giữ phiếu quá hạn:
   `node scripts/try.js borrow S05 BD04` → `BD04 có sách quá hạn, cần trả trước khi mượn` → mã thoát 1

9. Báo lỗi khi bạn đọc đang giữ đủ 3 cuốn chưa trả (kiểm trước điều kiện sách hết bản):
   `node scripts/try.js borrow S02 BD03` → `BD03 đang mượn 3 cuốn, không mượn thêm được` → mã thoát 1

10. Báo lỗi khi sách đã hết bản:
    `node scripts/try.js borrow S02 BD05` → `Sách S02 đã hết bản` → mã thoát 1

11. Khi lệnh mượn báo lỗi thì dữ liệu giữ nguyên, số bản còn không đổi:
    `node scripts/try.js borrow S02 BD05 + books` → `Sách S02 đã hết bản` và `S03 | Mạng máy tính nhập môn | Trần Quốc Bảo | còn 2/3` → mã thoát 0

12. Trả sách đúng hạn (trước hạn trả):
    `node scripts/try.js return PM004` → `Đã trả phiếu PM004: S03 của BD03` → mã thoát 0

13. Trả sách đúng ngày hạn trả (hạn đúng 18/12/2026 không tính trễ) với mã viết thường:
    `node scripts/try.js return pm008` → `Đã trả phiếu PM008: S01 của BD05` → mã thoát 0

14. Trả sách trễ hạn kèm số ngày trễ:
    `node scripts/try.js return PM003` → `Đã trả phiếu PM003: S04 của BD04 (trễ 8 ngày)` → mã thoát 0

15. Báo lỗi khi lệnh trả thiếu mã phiếu:
    `node scripts/try.js return` → `Cách dùng: node src/app.js return <mã phiếu>` → mã thoát 1

16. Báo lỗi khi không có mã phiếu cần trả, giữ nguyên chữ người dùng gõ:
    `node scripts/try.js return pm999` → `Không có phiếu pm999` → mã thoát 1

17. Báo lỗi khi phiếu đã được trả trước đó:
    `node scripts/try.js return pm001` → `Phiếu PM001 đã trả ngày 02/12/2026` → mã thoát 1

18. Liệt kê các phiếu quá hạn chưa trả, sắp xếp hạn sớm trước (phiếu PM008 hạn đúng 18/12/2026 chưa tính quá hạn):
    `node scripts/try.js overdue` → `PM003 | S04 | BD04 | hạn 10/12/2026 | trễ 8 ngày`, `PM009 | S07 | BD02 | hạn 15/12/2026 | trễ 3 ngày` → mã thoát 0

19. Khi đã trả hết phiếu quá hạn, lệnh kiểm tra quá hạn báo không còn phiếu quá hạn:
    `node scripts/try.js return PM003 + return PM009 + overdue` → `Đã trả phiếu PM003: S04 của BD04 (trễ 8 ngày)`, `Đã trả phiếu PM009: S07 của BD02 (trễ 3 ngày)`, `Không có phiếu quá hạn` → mã thoát 0

20. Tìm sách theo cụm từ khóa không dấu trong tên sách, giữ nguyên thứ tự dữ liệu và hiện cả sách hết bản:
    `node scripts/try.js search du lieu` → `S02 | Cấu trúc dữ liệu và giải thuật | Lê Minh Châu | còn 0/1`, `S04 | Cơ sở dữ liệu | Phạm Thị Lan | còn 1/2` → mã thoát 0

21. Tìm sách theo tên tác giả không phân biệt hoa thường và bỏ dấu tiếng Việt (bao gồm Đ sang d):
    `node scripts/try.js search do hoang yen` → `S05 | Kỹ năng thuyết trình | Đỗ Hoàng Yến | còn 1/1` → mã thoát 0

22. Tìm sách theo một từ khóa trong tên tác giả:
    `node scripts/try.js search hung` → `S01 | Lập trình JavaScript cơ bản | Nguyễn Văn Hùng | còn 1/2` → mã thoát 0

23. Tìm sách theo từ khóa có dấu và viết hoa:
    `node scripts/try.js search MẠNG` → `S03 | Mạng máy tính nhập môn | Trần Quốc Bảo | còn 2/3` → mã thoát 0

24. Khi không có sách nào khớp từ khóa tìm kiếm:
    `node scripts/try.js search python` → `Không tìm thấy sách phù hợp` → mã thoát 0

25. Báo lỗi khi lệnh tìm kiếm thiếu từ khóa hoặc chỉ có khoảng trắng:
    `node scripts/try.js search` → `Cách dùng: node src/app.js search <từ khóa>` → mã thoát 1

26. Báo lỗi và in khối hướng dẫn đầy đủ 5 lệnh khi gõ lệnh không tồn tại:
    `node scripts/try.js delete-all` → `Cách dùng:`, `danh sách sách và số bản còn`, `search <từ khóa>` → mã thoát 1

## Ngoài phạm vi

- Thêm, sửa, xóa đầu sách trong dữ liệu, quản lý bạn đọc, hoặc gia hạn phiếu mượn.
- Thêm trường chủ đề riêng vào dữ liệu JSON hoặc thay đổi cấu trúc các tệp trong `data/`.
- Tìm kiếm theo mã sách hoặc khớp các từ rời rạc không đứng liền nhau.
- Giao diện web, đồ họa hoặc thao tác tương tác ngoài CLI.
