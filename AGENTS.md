# Quy ước dự án thư viện sách

## Lệnh
- Chạy bộ test hợp đồng: `npm test`
- Chạy thử trên bản sao dữ liệu (hôm nay 18/12/2026): `node scripts/try.js books`
- Chạy thử nhiều lệnh nối nhau trên cùng bản sao: `node scripts/try.js borrow S03 BD05 + books`
- Tìm nhanh đầu sách theo tên hoặc tác giả: `node scripts/try.js search du lieu`
- Cú pháp chạy app trực tiếp (dùng với `APP_DATA` trong test): `node src/app.js <lệnh> [tham số]`

## Cấu trúc thư mục
- `src/app.js`: điểm vào CLI, `USAGE` và hàm `run(params)` trả `{ code, lines, errors }`
- `src/store.js`: `readData(name)` và `writeData(name, data)` đọc ghi JSON qua `APP_DATA`
- `src/dates.js`: `today()`, `isDate()`, `addDays()`, `daysBetween()`, `formatDate()`, `weekday()`
- `data/`: dữ liệu thật (`books.json`, `readers.json`, `loans.json`)
- `docs/contract.md`: hợp đồng cố định 4 lệnh (`books`, `borrow`, `return`, `overdue`)
- `scripts/try.js`: chạy thử an toàn trên bản sao dữ liệu trong thư mục tạm
- `test/contract.test.js`: bộ test hợp đồng 18 ca gốc

## Quy ước code
- Dùng Node thuần, CommonJS (`require`, `module.exports`), UTF-8, không dùng thư viện ngoài.
- Mọi thao tác đọc ghi JSON phải gọi `readData` và `writeData` trong `src/store.js`, không đọc ghi trực tiếp vào `data/`.
- Mọi phép tính ngày phải dùng `today()` và các hàm tiện ích trong `src/dates.js`.
- Mã sách, mã bạn đọc, mã phiếu đầu vào bỏ khoảng trắng hai đầu và so khớp không phân biệt hoa thường; kết quả in mã viết hoa theo dữ liệu, riêng lỗi "Không có ..." giữ đúng chữ người dùng gõ đã trim.
- Kết quả hợp lệ in qua `console.log` (mã thoát 0); lỗi người dùng in đúng một câu qua `console.error`, không in `console.log` (mã thoát 1, dữ liệu giữ nguyên).

## Không được làm
- Không sửa tay hoặc ghi dữ liệu thử nghiệm vào `data/`.
- Không sửa `test/contract.test.js`, `docs/contract.md` hay `scripts/try.js`.
- Không cài gói npm (`npm install`) hay sửa `package.json`.
- Không tự chạy `git add` hoặc `git commit`.
