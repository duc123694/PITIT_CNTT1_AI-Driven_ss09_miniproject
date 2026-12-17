# Quy ước dự án Thư viện sách

## Lệnh
- Chạy bộ test hợp đồng: `npm test`
- Chạy thử lệnh trên bản sao dữ liệu (hôm nay 18/12/2026): `node scripts/try.js books`
- Tìm sách không dấu theo tên/tác giả: `node scripts/try.js search mang`
- Chạy app trực tiếp (chỉ dùng khi thử với `APP_DATA` riêng): `node src/app.js books`

## Cấu trúc thư mục
- `src/app.js`: điểm vào CLI (`run(params)` trả `{ code, lines, errors }`).
- `src/store.js`: `readData(name)` và `writeData(name, data)` đọc/ghi JSON.
- `src/dates.js`: `today()`, `isDate()`, `addDays()`, `daysBetween()`, `formatDate()`.
- `data/`: dữ liệu thật (`books.json`, `readers.json`, `loans.json`).
- `docs/contract.md`: hợp đồng 4 lệnh cố định (`books`, `borrow`, `return`, `overdue`).
- `scripts/try.js`: chạy thử app trên bản sao tạm của `data/` với `TODAY=2026-12-18`.
- `test/contract.test.js`: bộ test hợp đồng 18 ca.

## Quy ước code
- Node thuần, CommonJS (`require` / `module.exports`), không dùng thư viện ngoài.
- Mọi thao tác đọc/ghi JSON phải qua `readData` và `writeData` trong `src/store.js`.
- Ngày hôm nay lấy qua `today()` trong `src/dates.js`, lưu dạng `YYYY-MM-DD`, in dạng `formatDate()`.
- Thành công: trả `lines` (`console.log`), `code: 0`. Lỗi người dùng: trả `errors` (`console.error`), `code: 1`, không ghi thay đổi dữ liệu.
- Mã sách, bạn đọc, phiếu không phân biệt hoa thường và bỏ khoảng trắng hai đầu; khi lỗi "Không có ..." in đúng chuỗi đã bỏ khoảng trắng hai đầu.

## Không được làm
- Không sửa tay các tệp trong `data/`.
- Không sửa `docs/contract.md`, `test/contract.test.js`, `scripts/try.js`, `package.json`.
- Không cài thêm gói npm (`npm install`).
- Không tự ý chạy `git add` hoặc `git commit`.
