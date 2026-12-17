# Spec: Quản lý thư viện sách câu lạc bộ

Người duyệt: Sinh viên · Trạng thái: đã duyệt

## User story

Là chị Ngọc (người phụ trách thư viện câu lạc bộ Đọc sách), mình muốn có chương trình dòng lệnh quản lý mượn trả, kiểm tra sách quá hạn và tìm kiếm nhanh sách theo tên hoặc tác giả không cần dấu, để không phải dò sổ tay từng dòng khi các bạn hỏi mượn sách.

## Tiêu chí chấp nhận

1. Xem danh sách sách: chạy `node scripts/try.js books` → in 8 dòng theo thứ tự `books.json`, dòng đầu là `S01 | Lập trình JavaScript cơ bản | Nguyễn Văn Hùng | còn 1/2` và dòng cuối là `S08 | Toán rời rạc | Bùi Thanh Tâm | còn 1/2` → mã thoát 0.
2. Mượn sách hợp lệ (không phân biệt hoa thường): chạy `node scripts/try.js borrow s03 bd05` → in `Đã tạo phiếu PM010: S03 cho BD05, hạn trả 01/01/2027` → mã thoát 0.
3. Lỗi mượn sách khi thiếu tham số: chạy `node scripts/try.js borrow S03` → in `Cách dùng: node src/app.js borrow <mã sách> <mã bạn đọc>` → mã thoát 1.
4. Lỗi mượn sách khi không có mã sách: chạy `node scripts/try.js borrow S99 BD05` → in `Không có sách S99` → mã thoát 1.
5. Lỗi mượn sách khi không có mã bạn đọc: chạy `node scripts/try.js borrow S03 BD09` → in `Không có bạn đọc BD09` → mã thoát 1.
6. Lỗi mượn sách khi bạn đọc có phiếu quá hạn: chạy `node scripts/try.js borrow S03 BD04` → in `BD04 có sách quá hạn, cần trả trước khi mượn` → mã thoát 1.
7. Lỗi mượn sách khi bạn đọc đang giữ 3 cuốn: chạy `node scripts/try.js borrow S03 BD03` → in `BD03 đang mượn 3 cuốn, không mượn thêm được` → mã thoát 1.
8. Lỗi mượn sách khi sách đã hết bản: chạy `node scripts/try.js borrow S02 BD05` → in `Sách S02 đã hết bản` → mã thoát 1.
9. Trả sách đúng hạn: chạy `node scripts/try.js return PM004` → in `Đã trả phiếu PM004: S03 của BD03` → mã thoát 0.
10. Trả sách trễ hạn: chạy `node scripts/try.js return PM003` → in `Đã trả phiếu PM003: S04 của BD04 (trễ 8 ngày)` → mã thoát 0.
11. Lỗi trả sách khi phiếu đã trả rồi: chạy `node scripts/try.js return PM001` → in `Phiếu PM001 đã trả ngày 02/12/2026` → mã thoát 1.
12. Lỗi trả sách khi không có mã phiếu: chạy `node scripts/try.js return PM999` → in `Không có phiếu PM999` → mã thoát 1.
13. Xem danh sách phiếu quá hạn: chạy `node scripts/try.js overdue` → in `PM003 | S04 | BD04 | hạn 10/12/2026 | trễ 8 ngày` ở dòng đầu và `PM009 | S07 | BD02 | hạn 15/12/2026 | trễ 3 ngày` ở dòng hai → mã thoát 0.
14. Tìm sách theo chủ đề (không dấu, chữ thường): chạy `node scripts/try.js search mang` → in `S03 | Mạng máy tính nhập môn | Trần Quốc Bảo | còn 2/3` → mã thoát 0.
15. Tìm sách theo tên tác giả (không dấu, chữ thường): chạy `node scripts/try.js search hung` → in `S01 | Lập trình JavaScript cơ bản | Nguyễn Văn Hùng | còn 1/2` → mã thoát 0.
16. Tìm sách không có kết quả: chạy `node scripts/try.js search python` → in `Không tìm thấy sách phù hợp với "python"` → mã thoát 0.
17. Lỗi tìm sách khi thiếu từ khóa: chạy `node scripts/try.js search` → in `Cách dùng: node src/app.js search <từ khóa>` → mã thoát 1.

## Ngoài phạm vi

- Không làm lệnh thêm, sửa, xóa sách hoặc bạn đọc qua dòng lệnh (chị Ngọc tự sửa tệp JSON).
- Không phân trang, không sắp xếp nâng cao hoặc lọc theo nhiều tiêu chí cho lệnh `search`.
- Không tính tiền phạt quá hạn, không gửi thông báo tự động.
