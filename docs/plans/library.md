# Plan: Quản lý thư viện sách câu lạc bộ

**Spec:** `docs/specs/library.md`

### Task 1: Hàm dùng chung và lệnh books

**Files:**
- Create: `src/library.js`
- Modify: `src/app.js`

**Interfaces:**
- Consumes: `readData`, `writeData` (`src/store.js`); `today`, `addDays`, `daysBetween`, `formatDate` (`src/dates.js`)
- Produces: `normalizeCode(s)`, `availableCopies(book, loans)`, `formatBookLine(book, loans)`, `cmdBooks()`

**Steps:**
1. Tạo `src/library.js` với `normalizeCode(s)` (trim + uppercase), `availableCopies(book, loans)` (`book.copies` trừ số phiếu `return_date === null` của sách đó), `formatBookLine(book, loans)` (`<code > | <name> | <author> | còn <avail>/<copies>`), và `cmdBooks()`.
2. Cập nhật `src/app.js` để điều phối lệnh `books` gọi `cmdBooks()`.
3. Kiểm tra bằng lệnh bên dưới và dừng lại để người dùng xem diff.

Run: `node scripts/try.js books`
Expected: In 8 dòng theo thứ tự `books.json`, dòng đầu `S01 | Lập trình JavaScript cơ bản | Nguyễn Văn Hùng | còn 1/2`, dòng cuối `S08 | Toán rời rạc | Bùi Thanh Tâm | còn 1/2`, `mã thoát 0`.

### Task 2: Lệnh borrow — kiểm tra hợp lệ và tạo phiếu mượn

**Files:**
- Modify: `src/library.js`
- Modify: `src/app.js`

**Interfaces:**
- Consumes: Task 1 (`normalizeCode`, `availableCopies`)
- Produces: `nextLoanCode(loans)`, `cmdBorrow(params)`

**Steps:**
1. Trong `src/library.js`, thêm `nextLoanCode(loans)` tìm số lớn nhất trong mã `PMxxx`, cộng 1 và `padStart(3, '0')`.
2. Thêm `cmdBorrow(params)` kiểm tra lỗi đúng thứ tự: thiếu tham số → không có sách → không có bạn đọc → bạn đọc có phiếu quá hạn (`return_date === null && due_date < today()`) → bạn đọc đang giữ 3 cuốn → sách hết bản.
3. Khi hợp lệ, thêm phiếu mới (`borrow_date: today()`, `due_date: addDays(today(), 14)`, `return_date: null`), gọi `writeData('loans', loans)`, trả về câu xác nhận.
4. Cập nhật `src/app.js` cho lệnh `borrow`, chạy kiểm tra và dừng để người dùng xem diff.

Run: `node scripts/try.js borrow s03 bd05`
Expected: `Đã tạo phiếu PM010: S03 cho BD05, hạn trả 01/01/2027` và `mã thoát 0`.

Run: `node scripts/try.js borrow S03`
Expected: `Cách dùng: node src/app.js borrow <mã sách> <mã bạn đọc>` và `mã thoát 1`.

Run: `node scripts/try.js borrow S99 BD05`
Expected: `Không có sách S99` và `mã thoát 1`.

Run: `node scripts/try.js borrow S03 BD09`
Expected: `Không có bạn đọc BD09` và `mã thoát 1`.

Run: `node scripts/try.js borrow S03 BD04`
Expected: `BD04 có sách quá hạn, cần trả trước khi mượn` và `mã thoát 1`.

Run: `node scripts/try.js borrow S03 BD03`
Expected: `BD03 đang mượn 3 cuốn, không mượn thêm được` và `mã thoát 1`.

Run: `node scripts/try.js borrow S02 BD05`
Expected: `Sách S02 đã hết bản` và `mã thoát 1`.

### Task 3: Lệnh return — trả sách và tính số ngày trễ

**Files:**
- Modify: `src/library.js`
- Modify: `src/app.js`

**Interfaces:**
- Consumes: Task 1 (`normalizeCode`)
- Produces: `cmdReturn(params)`

**Steps:**
1. Trong `src/library.js`, thêm `cmdReturn(params)` kiểm tra đúng thứ tự: thiếu mã phiếu → không có phiếu → phiếu đã trả (`return_date !== null`, in `Phiếu <CODE> đã trả ngày <dd/mm/yyyy>`).
2. Khi hợp lệ, cập nhật `return_date = today()`, ghi lại `loans` bằng `writeData`, tính `daysBetween(loan.due_date, today())`; nếu > 0 thì thêm ` (trễ <n> ngày)`.
3. Cập nhật `src/app.js` cho lệnh `return`, chạy kiểm tra và dừng để người dùng xem diff.

Run: `node scripts/try.js return PM004`
Expected: `Đã trả phiếu PM004: S03 của BD03` và `mã thoát 0`.

Run: `node scripts/try.js return PM003`
Expected: `Đã trả phiếu PM003: S04 của BD04 (trễ 8 ngày)` và `mã thoát 0`.

Run: `node scripts/try.js return PM001`
Expected: `Phiếu PM001 đã trả ngày 02/12/2026` và `mã thoát 1`.

Run: `node scripts/try.js return PM999`
Expected: `Không có phiếu PM999` và `mã thoát 1`.

### Task 4: Lệnh overdue — liệt kê phiếu quá hạn

**Files:**
- Modify: `src/library.js`
- Modify: `src/app.js`

**Interfaces:**
- Consumes: Task 1–3 (`readData`, `today`, `daysBetween`, `formatDate`)
- Produces: `cmdOverdue()`

**Steps:**
1. Trong `src/library.js`, thêm `cmdOverdue()` lọc các phiếu `return_date === null && due_date < today()`.
2. Sắp xếp theo `due_date` tăng dần, nếu bằng nhau thì theo `code` tăng dần; nếu rỗng trả `Không có phiếu quá hạn`.
3. Cập nhật `src/app.js` cho lệnh `overdue`, chạy kiểm tra và `npm test`, dừng để người dùng xem diff.

Run: `node scripts/try.js overdue`
Expected: Dòng 1 `PM003 | S04 | BD04 | hạn 10/12/2026 | trễ 8 ngày`, dòng 2 `PM009 | S07 | BD02 | hạn 15/12/2026 | trễ 3 ngày`, `mã thoát 0`.

Run: `npm test`
Expected: `pass 18` và `fail 0`.

### Task 5: Lệnh search — tìm sách không dấu theo tên hoặc tác giả

**Files:**
- Modify: `src/library.js`
- Modify: `src/app.js`
- Modify: `AGENTS.md`

**Interfaces:**
- Consumes: Task 1 (`availableCopies`, `formatBookLine`)
- Produces: `stripAccents(s)`, `cmdSearch(params)`, cập nhật `USAGE` và `AGENTS.md`

**Steps:**
1. Trong `src/library.js`, thêm `stripAccents(s)` chuẩn hóa NFD, bỏ dấu thanh và chuyển `đ`/`Đ` thành `d`, đưa về chữ thường.
2. Thêm `cmdSearch(params)`: gộp `params.slice(1).join(' ').trim()`, nếu rỗng trả `Cách dùng: node src/app.js search <từ khóa>` với `code: 1`.
3. Lọc `books` có `name` hoặc `author` chứa từ khóa sau khi `stripAccents`, giữ nguyên thứ tự; nếu không khớp trả `Không tìm thấy sách phù hợp với "<từ khóa>"` (`code: 0`).
4. Cập nhật `USAGE` và điều phối lệnh `search` trong `src/app.js`; bổ sung lệnh `node scripts/try.js search mang` vào mục Lệnh của `AGENTS.md`. Dừng để người dùng xem diff.

Run: `node scripts/try.js search mang`
Expected: `S03 | Mạng máy tính nhập môn | Trần Quốc Bảo | còn 2/3` và `mã thoát 0`.

Run: `node scripts/try.js search hung`
Expected: `S01 | Lập trình JavaScript cơ bản | Nguyễn Văn Hùng | còn 1/2` và `mã thoát 0`.

Run: `node scripts/try.js search python`
Expected: `Không tìm thấy sách phù hợp với "python"` và `mã thoát 0`.

Run: `node scripts/try.js search`
Expected: `Cách dùng: node src/app.js search <từ khóa>` và `mã thoát 1`.

Run: `npm test`
Expected: `pass 18` và `fail 0`.
