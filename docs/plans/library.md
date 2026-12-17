# Kế hoạch triển khai chương trình quản lý thư viện

**Spec:** `docs/specs/library.md`

> **Cho worker triển khai:** Thực hiện tuần tự từng task theo TDD (viết test fail → chạy fail → cài đặt tối thiểu → chạy pass + kiểm spec). Kết thúc mỗi task, dừng lại để người dùng xem diff; không chạy `git add` hoặc `git commit`.

**Goal:** Xây dựng CLI quản lý mượn trả sách của thư viện câu lạc bộ đọc sách đáp ứng đủ 4 lệnh hợp đồng (`books`, `borrow`, `return`, `overdue`) và lệnh tìm kiếm mới (`search`).

**Architecture:** Tách logic dùng chung (chuẩn hóa mã/tiếng Việt, tính số bản còn, sinh mã phiếu, kiểm tra quá hạn, định dạng dòng sách) vào `src/helpers.js`, tách từng lệnh vào `src/commands/*.js`, và điều phối qua `COMMANDS` (`Map`) trong `src/app.js`. Mọi thao tác tệp JSON đi qua `src/store.js` và mọi phép tính ngày đi qua `src/dates.js`.

**Tech Stack:** Node.js thuần (CommonJS), `node:test`, `node:assert`, UTF-8, không dùng gói ngoài.

## Global Constraints

- Node thuần CommonJS (`require`, `module.exports`), UTF-8, không cài hay dùng thư viện ngoài; không sửa `package.json`.
- Mọi thao tác đọc/ghi JSON bắt buộc gọi `readData(name)` và `writeData(name, data)` trong `src/store.js`; không đọc/ghi trực tiếp vào `data/` và không sửa `data/`.
- Mọi phép tính ngày bắt buộc dùng `today()`, `addDays()`, `daysBetween()`, `formatDate()` trong `src/dates.js`.
- Không sửa `test/contract.test.js`, `docs/contract.md`, `scripts/try.js`.
- Không tự chạy `git add` hoặc `git commit`.
- Mã sách, mã bạn đọc, mã phiếu đầu vào bỏ khoảng trắng hai đầu và so khớp không phân biệt hoa thường; kết quả thành công in mã viết hoa theo dữ liệu qua `console.log` (mã thoát 0); lỗi người dùng in đúng một câu qua `console.error`, không in `console.log` (mã thoát 1, dữ liệu giữ nguyên); lỗi `Không có ...` giữ nguyên chữ người dùng gõ đã bỏ khoảng trắng hai đầu.
- Không gõ lệnh hoặc lệnh không tồn tại: in khối `USAGE` (dòng đầu là `Cách dùng:`) qua `console.error`, mã thoát 1.

## Review Focus

1. **Biến môi trường `TODAY` khác mặc định `2026-12-18`:** Nếu hardcode ngày `'2026-12-18'`, các lệnh `borrow`, `return`, `overdue` sẽ sai khi bộ chấm chạy với `TODAY` khác (ví dụ `TODAY=2026-12-23` làm `PM002` quá hạn 1 ngày). Gắn test cho Task 3, Task 4, Task 5.
2. **Sinh mã phiếu mới (`nextLoanCode`) với danh sách rỗng hoặc vượt 10 / 100 và mượn nối tiếp:** Phải trả `PM001` khi rỗng, `PM010` sau `PM009`, `PM100` sau `PM099`, và tăng đúng khi `borrow` liên tiếp hai lần (`PM010` rồi `PM011`). Gắn test cho Task 1 và Task 3.
3. **Tham số chỉ toàn khoảng trắng và chuẩn hóa tiếng Việt (`đ`/`Đ`, dấu tổ hợp NFD/NFC, không khớp mã sách/từ rời rạc):** Tham số `"   "` ở `borrow`, `return`, `search` phải bị coi là thiếu tham số (`Cách dùng: ...`, mã thoát 1); `search` chỉ khớp cụm từ liên tiếp trong `name` hoặc `author`, không khớp `book.code`. Gắn test cho Task 1, Task 3, Task 4, Task 6.
4. **Thứ tự ưu tiên lỗi của `borrow` (1→2→3→4→5→6) và `return` mã viết thường với phiếu đã trả:** Khi `BD04` vừa có sách quá hạn vừa hỏi mượn sách hết bản `S02`, phải báo quá hạn (mục 4) trước hết bản (mục 6); `return " pm001 "` phải in mã viết hoa `Phiếu PM001 đã trả ngày 02/12/2026`. Gắn test cho Task 3 và Task 4.
5. **Sắp xếp `overdue` khi hai phiếu trùng `due_date` và bảo toàn dữ liệu khi lỗi:** Hai phiếu cùng hạn trả phải sắp xếp theo mã phiếu tăng dần (`PM004` trước `PM010`), bỏ qua phiếu đã trả và phiếu hạn đúng `today()`, không làm thay đổi tệp `loans.json` khi có lỗi. Gắn test cho Task 3 và Task 5.

---

### Task 1: Xây dựng hàm dùng chung trong `src/helpers.js`

**Files:**
- Create: `src/helpers.js`
- Create: `test/helpers.test.js`

**Interfaces:**
- Consumes: Không phụ thuộc task trước (dùng hàm có sẵn `daysBetween(fromDate, toDate)` từ `src/dates.js`).
- Produces:
  - `trimInput(value: unknown): string`
  - `sameCode(a: unknown, b: unknown): boolean`
  - `findByCode(items: Array<{ code: string }>, rawCode: unknown): object | null`
  - `countAvailable(book: { code: string, copies: number }, loans: Array<{ book: string, return_date: string | null }>): number`
  - `formatBookLine(book: { code: string, name: string, author: string, copies: number }, loans: Array<{ book: string, return_date: string | null }>): string`
  - `nextLoanCode(loans: Array<{ code: string }>): string`
  - `isOverdueLoan(loan: { due_date: string, return_date: string | null }, currentDate: string): boolean`
  - `normalizeSearchText(text: unknown): string`

- [ ] **Step 1: Viết bộ unit test ban đầu trong `test/helpers.test.js`**

```js
const test = require('node:test');
const assert = require('node:assert');
const {
  trimInput, sameCode, findByCode, countAvailable,
  formatBookLine, nextLoanCode, isOverdueLoan, normalizeSearchText,
} = require('../src/helpers');

test('trimInput và findByCode xử lý khoảng trắng, hoa thường, chuỗi rỗng', () => {
  const books = [{ code: 'S03', name: 'Mạng máy tính' }];
  assert.strictEqual(trimInput('  s99  '), 's99');
  assert.strictEqual(trimInput('   '), '');
  assert.strictEqual(sameCode(' s03 ', 'S03'), true);
  assert.deepStrictEqual(findByCode(books, ' s03 '), books[0]);
  assert.strictEqual(findByCode(books, '   '), null);
  assert.strictEqual(findByCode(books, 's99'), null);
});

test('countAvailable và formatBookLine chỉ trừ phiếu chưa trả', () => {
  const book = { code: 'S01', name: 'Lập trình JS', author: 'Nguyễn Văn Hùng', copies: 2 };
  const loans = [
    { book: 'S01', return_date: '2026-12-02' },
    { book: 'S01', return_date: null },
  ];
  assert.strictEqual(countAvailable(book, loans), 1);
  assert.strictEqual(formatBookLine(book, loans), 'S01 | Lập trình JS | Nguyễn Văn Hùng | còn 1/2');
});

test('nextLoanCode sinh mã mới cho mảng rỗng, PM009 và PM099', () => {
  assert.strictEqual(nextLoanCode([]), 'PM001');
  assert.strictEqual(nextLoanCode([{ code: 'PM001' }, { code: 'PM009' }]), 'PM010');
  assert.strictEqual(nextLoanCode([{ code: 'PM099' }]), 'PM100');
});

test('isOverdueLoan phân biệt trước hạn, đúng hạn, quá hạn và đã trả', () => {
  assert.strictEqual(isOverdueLoan({ due_date: '2026-12-17', return_date: null }, '2026-12-18'), true);
  assert.strictEqual(isOverdueLoan({ due_date: '2026-12-18', return_date: null }, '2026-12-18'), false);
  assert.strictEqual(isOverdueLoan({ due_date: '2026-12-10', return_date: '2026-12-12' }, '2026-12-18'), false);
});

test('normalizeSearchText bỏ dấu tiếng Việt NFC/NFD, chuyển đ/Đ thành d, viết thường', () => {
  assert.strictEqual(normalizeSearchText('Đỗ Hoàng Yến'), 'do hoang yen');
  assert.strictEqual(normalizeSearchText('Cơ sở dữ liệu'), 'co so du lieu');
  assert.strictEqual(normalizeSearchText('MA\u0323NG'), 'mang');
});
```

- [ ] **Step 2: Chạy test để xác nhận lỗi khi chưa có `src/helpers.js`**

Run: `node --test test/helpers.test.js`
Expected: thoát mã 1 với lỗi `Cannot find module '../src/helpers'` (tệp `test/helpers.test.js` fail ở bước `require`).

- [ ] **Step 3: Cài đặt các hàm trong `src/helpers.js`**

Tạo `src/helpers.js` xuất các hàm đúng chữ ký mục **Interfaces**:
- `trimInput(value)`: `value == null ? '' : String(value).trim()`.
- `sameCode(a, b)`: chuẩn hóa `trimInput` + `.toUpperCase()`, trả `false` nếu một trong hai rỗng.
- `findByCode(items, rawCode)`: trả `null` nếu `trimInput(rawCode)` rỗng, ngược lại trả phần tử đầu tiên có `sameCode(item.code, rawCode)` hoặc `null`.
- `countAvailable(book, loans)`: `book.copies - loans.filter(l => l.return_date === null && sameCode(l.book, book.code)).length`.
- `formatBookLine(book, loans)`: `` `${book.code} | ${book.name} | ${book.author} | còn ${countAvailable(book, loans)}/${book.copies}` ``.
- `nextLoanCode(loans)`: lấy số từ các mã khớp `/^PM(\d+)$/i`, tìm `Math.max(0, ...nums) + 1`, trả `'PM' + String(next).padStart(3, '0')`.
- `isOverdueLoan(loan, currentDate)`: `loan.return_date === null && daysBetween(loan.due_date, currentDate) > 0`.
- `normalizeSearchText(text)`: `String(text || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[đĐ]/g, 'd').toLowerCase()`.

- [ ] **Step 4: Chạy lại unit test `src/helpers.js`**

Run: `node --test test/helpers.test.js`
Expected: thoát mã 0 với kết quả `tests 5`, `pass 5`, `fail 0`.

- [ ] **Step 5: Dừng để người dùng xem diff**

Dừng lại và báo người dùng kiểm tra `git diff` (không chạy `git add` hay `git commit`).

---

### Task 2: Lệnh `books` và bộ điều phối lệnh trong `src/app.js`

**Files:**
- Create: `src/commands/books.js`
- Modify: `src/app.js:1-16`
- Create: `test/books.test.js`

**Interfaces:**
- Consumes:
  - Từ Task 1 (`src/helpers.js`): `formatBookLine(book, loans)`
  - Có sẵn từ `src/store.js`: `readData(name)`
- Produces:
  - `src/commands/books.js`: `booksCommand(): { code: 0, lines: string[] }`
  - `src/app.js`: `COMMANDS` (`Map<string, (args: string[]) => { code: number, lines?: string[], errors?: string[] }>`), `run(params)` điều phối lệnh theo `args[0]` đã `trim()` (trả `{ code: 1, errors: USAGE }` nếu không có trong `COMMANDS`).

- [ ] **Step 1: Viết test fail cho lệnh `books` trong `test/books.test.js`**

Tạo `test/books.test.js` dùng helper cục bộ copy `data/` ra `os.tmpdir()` để chạy `spawnSync(process.execPath, ['src/app.js', ...args], { env: { ...process.env, APP_DATA: clone, TODAY } })` và dọn dẹp trong `finally`:
- Test `'books liệt kê đủ 8 đầu sách theo thứ tự dữ liệu với số bản còn'`: chạy `['books']` với `TODAY='2026-12-18'`, `assert.strictEqual(r.status, 0)`, `assert.strictEqual(r.stderr, '')`, `assert.deepStrictEqual(r.lines, [8 dòng S01..S08 như tiêu chí 1])`.
- Test `'lệnh rỗng hoặc chỉ khoảng trắng trả USAGE và mã thoát 1'`: chạy `['   ']`, `assert.strictEqual(r.status, 1)`, `assert.deepStrictEqual(r.lines, [])`, `assert.strictEqual(r.errors[0], 'Cách dùng:')`.

- [ ] **Step 2: Chạy test để xác nhận fail trước khi cài đặt `books`**

Run: `node --test test/books.test.js`
Expected: thoát mã 1 với 1 test fail (`AssertionError` do `r.status` là `1` thay vì `0`, `r.lines` là `[]` thay vì 8 dòng sách) và 1 test pass.

- [ ] **Step 3: Tạo `src/commands/books.js` và cập nhật bộ điều phối trong `src/app.js`**

- Trong `src/commands/books.js`: định nghĩa `booksCommand()` đọc `readData('books')` và `readData('loans')`, trả `{ code: 0, lines: books.map(book => formatBookLine(book, loans)) }`.
- Trong `src/app.js`: giữ nguyên `USAGE` hiện tại (chỉ sửa phần từ `run` trở lên để thêm `require('./commands/books')` và `const COMMANDS = new Map([['books', booksCommand]]);`). Trong `run(params)`: chuẩn hóa `args = Array.isArray(params) ? params : []`, `cmd = String(args[0] || '').trim()`, tra `COMMANDS.get(cmd)`; nếu không có trả `{ code: 1, errors: USAGE }`, ngược lại gọi `handler(args)`.

- [ ] **Step 4: Chạy unit test, kiểm tra tiêu chí 1 và chạy thử bộ test hợp đồng**

Run: `node --test test/books.test.js`
Expected: thoát mã 0 với `tests 2`, `pass 2`, `fail 0`.

Run: `node scripts/try.js books`
Expected: thoát mã 0, in đủ 8 dòng theo thứ tự `S01 | Lập trình JavaScript cơ bản | Nguyễn Văn Hùng | còn 1/2`, `S02 | Cấu trúc dữ liệu và giải thuật | Lê Minh Châu | còn 0/1`, `S03 | Mạng máy tính nhập môn | Trần Quốc Bảo | còn 2/3`, `S04 | Cơ sở dữ liệu | Phạm Thị Lan | còn 1/2`, `S05 | Kỹ năng thuyết trình | Đỗ Hoàng Yến | còn 1/1`, `S06 | Git cho người mới | Vũ Đức Anh | còn 1/2`, `S07 | Thiết kế giao diện web | Hoàng Mai Phương | còn 0/1`, `S08 | Toán rời rạc | Bùi Thanh Tâm | còn 1/2`, dòng cuối `mã thoát 0` (tiêu chí 1).

Run: `node --test test/contract.test.js`
Expected: thoát mã 1 với `tests 18`, `pass 3`, `fail 15` (3 ca pass là `books`, `không gõ lệnh`, `lệnh lạ`).

- [ ] **Step 5: Dừng để người dùng xem diff**

Dừng lại và báo người dùng kiểm tra `git diff` (không chạy `git add` hay `git commit`).

---

### Task 3: Lệnh `borrow <mã sách> <mã bạn đọc>`

**Files:**
- Create: `src/commands/borrow.js`
- Modify: `src/app.js`
- Create: `test/borrow.test.js`

**Interfaces:**
- Consumes:
  - Từ Task 1 (`src/helpers.js`): `trimInput`, `sameCode`, `findByCode`, `countAvailable`, `nextLoanCode`, `isOverdueLoan`
  - Từ Task 2 (`src/app.js`): `COMMANDS` và cơ chế điều phối trong `run(params)`
  - Có sẵn từ `src/store.js` & `src/dates.js`: `readData`, `writeData`, `today`, `addDays`, `formatDate`
- Produces:
  - `src/commands/borrow.js`: `borrowCommand(args: string[]): { code: 0, lines: string[] } | { code: 1, errors: string[] }`
  - `src/app.js`: đăng ký `'borrow' => borrowCommand` trong `COMMANDS`.

- [ ] **Step 1: Viết test fail cho `borrow` và các ca Review Focus trong `test/borrow.test.js`**

Tạo `test/borrow.test.js` với các ca kiểm bằng `spawnSync` trên bản sao thư mục tạm:
- `'borrow hợp lệ tạo PM010, giảm số bản còn và cho phép bạn đọc có phiếu hạn đúng hôm nay (BD05)'`: chạy `['borrow', ' s03 ', ' bd05 ']` rồi `['books']` → lệnh 1: mã thoát `0`, `stdout` là `Đã tạo phiếu PM010: S03 cho BD05, hạn trả 01/01/2027`, `stderr` rỗng; lệnh 2: dòng `S03` thành `S03 | Mạng máy tính nhập môn | Trần Quốc Bảo | còn 1/3`.
- `'borrow nối tiếp 2 lần tăng mã PM010 rồi PM011'`: chạy `['borrow', 'S03', 'BD05']` rồi `['borrow', 'S01', 'BD01']` → lệnh 2 in `Đã tạo phiếu PM011: S01 cho BD01, hạn trả 01/01/2027`.
- `'borrow thiếu tham số hoặc tham số toàn khoảng trắng trả câu cách dùng'`: chạy `['borrow', 'S01']` và `['borrow', '   ', 'BD01']` → đều mã thoát `1`, `stdout` rỗng, `stderr` là `['Cách dùng: node src/app.js borrow <mã sách> <mã bạn đọc>']`.
- `'borrow báo đúng lỗi theo thứ tự ưu tiên 2..6 và giữ nguyên dữ liệu'`:
  - `['borrow', ' s99 ', 'BD01']` → mã thoát `1`, `stderr`: `['Không có sách s99']`
  - `['borrow', 'S01', 'bd09']` → mã thoát `1`, `stderr`: `['Không có bạn đọc bd09']`
  - `['borrow', 'S02', 'BD04']` (vừa hết sách vừa quá hạn) → mã thoát `1`, `stderr`: `['BD04 có sách quá hạn, cần trả trước khi mượn']` (ưu tiên 4 trước 6)
  - `['borrow', 'S02', 'BD03']` (vừa hết sách vừa giữ 3 cuốn) → mã thoát `1`, `stderr`: `['BD03 đang mượn 3 cuốn, không mượn thêm được']` (ưu tiên 5 trước 6)
  - `['borrow', 'S02', 'BD05']` rồi `['books']` → lệnh 1 mã thoát `1`, `stderr`: `['Sách S02 đã hết bản']`; lệnh 2 dòng `S03` vẫn `còn 2/3`.
- `'borrow dùng biến TODAY khác 2026-12-18 (TODAY=2026-12-23)'`: chạy `['borrow', 'S03', 'BD01']` → mã thoát `1`, `stderr`: `['BD01 có sách quá hạn, cần trả trước khi mượn']` (do `PM002` hạn `2026-12-22`); chạy `['borrow', 'S03', 'BD05']` → mã thoát `0`, `lines`: `['Đã tạo phiếu PM010: S03 cho BD05, hạn trả 06/01/2027']`.

- [ ] **Step 2: Chạy test để xác nhận fail trước khi cài đặt `borrow`**

Run: `node --test test/borrow.test.js`
Expected: thoát mã 1 với lỗi `AssertionError` ở cả 5 test (vì `src/app.js` trả `USAGE` và mã thoát 1).

- [ ] **Step 3: Cài đặt `src/commands/borrow.js` và đăng ký vào `src/app.js`**

- Trong `src/commands/borrow.js`: cài `borrowCommand(args)`:
  1. `rawBook = trimInput(args[1])`, `rawReader = trimInput(args[2])`. Nếu `!rawBook || !rawReader` → `{ code: 1, errors: ['Cách dùng: node src/app.js borrow <mã sách> <mã bạn đọc>'] }`.
  2. Đọc `books = readData('books')`, `readers = readData('readers')`, `loans = readData('loans')`, `currentDate = today()`.
  3. Tìm `book = findByCode(books, rawBook)`. Nếu `!book` → `{ code: 1, errors: [`Không có sách ${rawBook}`] }`.
  4. Tìm `reader = findByCode(readers, rawReader)`. Nếu `!reader` → `{ code: 1, errors: [`Không có bạn đọc ${rawReader}`] }`.
  5. Nếu `loans.some(l => sameCode(l.reader, reader.code) && isOverdueLoan(l, currentDate))` → `{ code: 1, errors: [`${reader.code} có sách quá hạn, cần trả trước khi mượn`] }`.
  6. Nếu `loans.filter(l => l.return_date === null && sameCode(l.reader, reader.code)).length >= 3` → `{ code: 1, errors: [`${reader.code} đang mượn 3 cuốn, không mượn thêm được`] }`.
  7. Nếu `countAvailable(book, loans) <= 0` → `{ code: 1, errors: [`Sách ${book.code} đã hết bản`] }`.
  8. Tạo phiếu `{ code: nextLoanCode(loans), book: book.code, reader: reader.code, borrow_date: currentDate, due_date: addDays(currentDate, 14), return_date: null }`, ghi `writeData('loans', [...loans, newLoan])`, trả `{ code: 0, lines: [`Đã tạo phiếu ${newLoan.code}: ${book.code} cho ${reader.code}, hạn trả ${formatDate(newLoan.due_date)}`] }`.
- Trong `src/app.js`: `require('./commands/borrow')` và thêm `['borrow', borrowCommand]` vào `COMMANDS`.

- [ ] **Step 4: Chạy unit test, kiểm tra tiêu chí 2–11 và kiểm tra tiến độ hợp đồng**

Run: `node --test test/borrow.test.js`
Expected: thoát mã 0 với `tests 5`, `pass 5`, `fail 0`.

Run: `node scripts/try.js borrow S03 BD05`
Expected: thoát mã 0, in `Đã tạo phiếu PM010: S03 cho BD05, hạn trả 01/01/2027` và `mã thoát 0` (tiêu chí 2).

Run: `node scripts/try.js borrow " s03 " " bd05 "`
Expected: thoát mã 0, in `Đã tạo phiếu PM010: S03 cho BD05, hạn trả 01/01/2027` và `mã thoát 0` (tiêu chí 3).

Run: `node scripts/try.js borrow S03 BD05 + books`
Expected: thoát mã 0; lệnh 1 in `Đã tạo phiếu PM010: S03 cho BD05, hạn trả 01/01/2027` (`mã thoát 0`), lệnh 2 có dòng `S03 | Mạng máy tính nhập môn | Trần Quốc Bảo | còn 1/3` (`mã thoát 0`) (tiêu chí 4).

Run: `node scripts/try.js borrow S01`
Expected: thoát mã 1, in `Cách dùng: node src/app.js borrow <mã sách> <mã bạn đọc>` và `mã thoát 1` (tiêu chí 5).

Run: `node scripts/try.js borrow " s99 " BD01`
Expected: thoát mã 1, in `Không có sách s99` và `mã thoát 1` (tiêu chí 6).

Run: `node scripts/try.js borrow S01 bd09`
Expected: thoát mã 1, in `Không có bạn đọc bd09` và `mã thoát 1` (tiêu chí 7).

Run: `node scripts/try.js borrow S05 BD04`
Expected: thoát mã 1, in `BD04 có sách quá hạn, cần trả trước khi mượn` và `mã thoát 1` (tiêu chí 8).

Run: `node scripts/try.js borrow S02 BD03`
Expected: thoát mã 1, in `BD03 đang mượn 3 cuốn, không mượn thêm được` và `mã thoát 1` (tiêu chí 9).

Run: `node scripts/try.js borrow S02 BD05`
Expected: thoát mã 1, in `Sách S02 đã hết bản` và `mã thoát 1` (tiêu chí 10).

Run: `node scripts/try.js borrow S02 BD05 + books`
Expected: thoát mã 0; lệnh 1 in `Sách S02 đã hết bản` (`mã thoát 1`), lệnh 2 in nguyên 8 dòng sách như ban đầu gồm `S03 | Mạng máy tính nhập môn | Trần Quốc Bảo | còn 2/3` (`mã thoát 0`) (tiêu chí 11).

Run: `node --test test/contract.test.js`
Expected: thoát mã 1 với `tests 18`, `pass 12`, `fail 6` (chỉ còn 4 ca `return` và 2 ca `overdue`).

- [ ] **Step 5: Dừng để người dùng xem diff**

Dừng lại và báo người dùng kiểm tra `git diff` (không chạy `git add` hay `git commit`).

---

### Task 4: Lệnh `return <mã phiếu>`

**Files:**
- Create: `src/commands/return.js`
- Modify: `src/app.js`
- Create: `test/return.test.js`

**Interfaces:**
- Consumes:
  - Từ Task 1 (`src/helpers.js`): `trimInput`, `findByCode`
  - Từ Task 2 (`src/app.js`): `COMMANDS` và cơ chế điều phối trong `run(params)`
  - Có sẵn từ `src/store.js` & `src/dates.js`: `readData`, `writeData`, `today`, `daysBetween`, `formatDate`
- Produces:
  - `src/commands/return.js`: `returnCommand(args: string[]): { code: 0, lines: string[] } | { code: 1, errors: string[] }`
  - `src/app.js`: đăng ký `'return' => returnCommand` trong `COMMANDS`.

- [ ] **Step 1: Viết test fail cho `return` và các ca Review Focus trong `test/return.test.js`**

Tạo `test/return.test.js` với các ca kiểm bằng `spawnSync` trên bản sao thư mục tạm:
- `'return đúng hạn, đúng ngày hạn (PM008) và trả trễ hạn (PM003)'`:
  - `['return', 'PM004']` → mã thoát `0`, `lines`: `['Đã trả phiếu PM004: S03 của BD03']`
  - `['return', 'pm008']` → mã thoát `0`, `lines`: `['Đã trả phiếu PM008: S01 của BD05']`
  - `['return', 'PM003']` → mã thoát `0`, `lines`: `['Đã trả phiếu PM003: S04 của BD04 (trễ 8 ngày)']`
- `'return cập nhật return_date giúp sách tăng bản còn và giải phóng lượt mượn'`: chạy `['return', 'PM004']` rồi `['borrow', 'S03', 'BD03']` → lệnh 2 mã thoát `0`, `lines`: `['Đã tạo phiếu PM010: S03 cho BD03, hạn trả 01/01/2027']`.
- `'return thiếu mã, khoảng trắng, không tồn tại, đã trả với mã viết thường'`:
  - `['return']` và `['return', '   ']` → mã thoát `1`, `stdout` rỗng, `stderr`: `['Cách dùng: node src/app.js return <mã phiếu>']`
  - `['return', 'pm999']` → mã thoát `1`, `stderr`: `['Không có phiếu pm999']`
  - `['return', ' pm001 ']` → mã thoát `1`, `stderr`: `['Phiếu PM001 đã trả ngày 02/12/2026']`
- `'return dùng TODAY=2026-12-23 tính đúng trễ 1 ngày cho PM002'`: chạy `['return', 'PM002']` với `TODAY='2026-12-23'` → mã thoát `0`, `lines`: `['Đã trả phiếu PM002: S02 của BD01 (trễ 1 ngày)']`.

- [ ] **Step 2: Chạy test để xác nhận fail trước khi cài đặt `return`**

Run: `node --test test/return.test.js`
Expected: thoát mã 1 với lỗi `AssertionError` ở cả 4 test (vì `src/app.js` trả `USAGE` và mã thoát 1).

- [ ] **Step 3: Cài đặt `src/commands/return.js` và đăng ký vào `src/app.js`**

- Trong `src/commands/return.js`: cài `returnCommand(args)`:
  1. `rawCode = trimInput(args[1])`. Nếu `!rawCode` → `{ code: 1, errors: ['Cách dùng: node src/app.js return <mã phiếu>'] }`.
  2. Đọc `loans = readData('loans')`. Tìm `loan = findByCode(loans, rawCode)`. Nếu `!loan` → `{ code: 1, errors: [`Không có phiếu ${rawCode}`] }`.
  3. Nếu `loan.return_date !== null` → `{ code: 1, errors: [`Phiếu ${loan.code} đã trả ngày ${formatDate(loan.return_date)}`] }`.
  4. Lấy `currentDate = today()`, cập nhật `return_date: currentDate` cho phiếu tương ứng thành mảng mới rồi gọi `writeData('loans', updatedLoans)`.
  5. Tính `lateDays = daysBetween(loan.due_date, currentDate)`. Nếu `lateDays > 0` trả `{ code: 0, lines: [`Đã trả phiếu ${loan.code}: ${loan.book} của ${loan.reader} (trễ ${lateDays} ngày)`] }`, ngược lại trả `{ code: 0, lines: [`Đã trả phiếu ${loan.code}: ${loan.book} của ${loan.reader}`] }`.
- Trong `src/app.js`: `require('./commands/return')` và thêm `['return', returnCommand]` vào `COMMANDS`.

- [ ] **Step 4: Chạy unit test, kiểm tra tiêu chí 12–17 và kiểm tra tiến độ hợp đồng**

Run: `node --test test/return.test.js`
Expected: thoát mã 0 với `tests 4`, `pass 4`, `fail 0`.

Run: `node scripts/try.js return PM004`
Expected: thoát mã 0, in `Đã trả phiếu PM004: S03 của BD03` và `mã thoát 0` (tiêu chí 12).

Run: `node scripts/try.js return pm008`
Expected: thoát mã 0, in `Đã trả phiếu PM008: S01 của BD05` và `mã thoát 0` (tiêu chí 13).

Run: `node scripts/try.js return PM003`
Expected: thoát mã 0, in `Đã trả phiếu PM003: S04 của BD04 (trễ 8 ngày)` và `mã thoát 0` (tiêu chí 14).

Run: `node scripts/try.js return`
Expected: thoát mã 1, in `Cách dùng: node src/app.js return <mã phiếu>` và `mã thoát 1` (tiêu chí 15).

Run: `node scripts/try.js return pm999`
Expected: thoát mã 1, in `Không có phiếu pm999` và `mã thoát 1` (tiêu chí 16).

Run: `node scripts/try.js return pm001`
Expected: thoát mã 1, in `Phiếu PM001 đã trả ngày 02/12/2026` và `mã thoát 1` (tiêu chí 17).

Run: `node --test test/contract.test.js`
Expected: thoát mã 1 với `tests 18`, `pass 16`, `fail 2` (chỉ còn 2 ca `overdue`).

- [ ] **Step 5: Dừng để người dùng xem diff**

Dừng lại và báo người dùng kiểm tra `git diff` (không chạy `git add` hay `git commit`).

---

### Task 5: Lệnh `overdue` và vượt qua 18 ca test hợp đồng

**Files:**
- Create: `src/commands/overdue.js`
- Modify: `src/app.js`
- Create: `test/overdue.test.js`

**Interfaces:**
- Consumes:
  - Từ Task 1 (`src/helpers.js`): `isOverdueLoan`
  - Từ Task 2 (`src/app.js`): `COMMANDS` và cơ chế điều phối trong `run(params)`
  - Có sẵn từ `src/store.js` & `src/dates.js`: `readData`, `today`, `daysBetween`, `formatDate`
- Produces:
  - `src/commands/overdue.js`: `overdueCommand(): { code: 0, lines: string[] }`
  - `src/app.js`: đăng ký `'overdue' => overdueCommand` trong `COMMANDS`.

- [ ] **Step 1: Viết test fail cho `overdue` và các ca Review Focus trong `test/overdue.test.js`**

Tạo `test/overdue.test.js` với các ca kiểm bằng `spawnSync` trên bản sao thư mục tạm:
- `'overdue liệt kê đúng hạn sớm trước, bỏ qua PM008 hạn đúng hôm nay và phiếu đã trả'`: chạy `['overdue']` với `TODAY='2026-12-18'` → mã thoát `0`, `lines`: `['PM003 | S04 | BD04 | hạn 10/12/2026 | trễ 8 ngày', 'PM009 | S07 | BD02 | hạn 15/12/2026 | trễ 3 ngày']`.
- `'overdue sắp xếp theo mã phiếu tăng dần khi hai phiếu cùng due_date'`: ghi thêm phiếu giả lập `PM010` và `PM004` cùng `due_date: '2026-12-10'` và `return_date: null` vào `loans.json` trong thư mục tạm, chạy `['overdue']` → `PM003` và `PM004` đứng trước `PM010`.
- `'overdue với TODAY=2026-12-23 gồm thêm PM008 (trễ 5 ngày) và PM002 (trễ 1 ngày)'`: chạy `['overdue']` với `TODAY='2026-12-23'` → mã thoát `0`, 4 dòng theo thứ tự `PM003`, `PM009`, `PM008`, `PM002`.

- [ ] **Step 2: Chạy test để xác nhận fail trước khi cài đặt `overdue`**

Run: `node --test test/overdue.test.js`
Expected: thoát mã 1 với lỗi `AssertionError` ở cả 3 test (vì `src/app.js` trả `USAGE` và mã thoát 1).

- [ ] **Step 3: Cài đặt `src/commands/overdue.js` và đăng ký vào `src/app.js`**

- Trong `src/commands/overdue.js`: cài `overdueCommand()`:
  1. Đọc `loans = readData('loans')`, `currentDate = today()`.
  2. Lọc `overdueLoans = loans.filter(l => isOverdueLoan(l, currentDate))`.
  3. Sắp xếp bản sao theo `daysBetween(b.due_date, a.due_date) || a.code.localeCompare(b.code, 'en', { numeric: true })` (hạn sớm trước, cùng hạn xếp theo mã phiếu tăng dần).
  4. Nếu `overdueLoans.length === 0` trả `{ code: 0, lines: ['Không có phiếu quá hạn'] }`.
  5. Ngược lại trả `{ code: 0, lines: overdueLoans.map(l => `${l.code} | ${l.book} | ${l.reader} | hạn ${formatDate(l.due_date)} | trễ ${daysBetween(l.due_date, currentDate)} ngày`) }`.
- Trong `src/app.js`: `require('./commands/overdue')` và thêm `['overdue', overdueCommand]` vào `COMMANDS`.

- [ ] **Step 4: Chạy unit test, kiểm tra tiêu chí 18–19 và chạy 18 ca test hợp đồng**

Run: `node --test test/overdue.test.js`
Expected: thoát mã 0 với `tests 3`, `pass 3`, `fail 0`.

Run: `node scripts/try.js overdue`
Expected: thoát mã 0, in `PM003 | S04 | BD04 | hạn 10/12/2026 | trễ 8 ngày`, `PM009 | S07 | BD02 | hạn 15/12/2026 | trễ 3 ngày` và `mã thoát 0` (tiêu chí 18).

Run: `node scripts/try.js return PM003 + return PM009 + overdue`
Expected: thoát mã 0; lần lượt in `Đã trả phiếu PM003: S04 của BD04 (trễ 8 ngày)` (`mã thoát 0`), `Đã trả phiếu PM009: S07 của BD02 (trễ 3 ngày)` (`mã thoát 0`), `Không có phiếu quá hạn` (`mã thoát 0`) (tiêu chí 19).

Run: `npm test`
Expected: thoát mã 0 với tổng `37` ca (`18` ca `test/contract.test.js` và `19` unit test trong `helpers`, `books`, `borrow`, `return`, `overdue`), `pass 37`, `fail 0`.

- [ ] **Step 5: Dừng để người dùng xem diff**

Dừng lại và báo người dùng kiểm tra `git diff` (không chạy `git add` hay `git commit`).

---

### Task 6: Lệnh `search <từ khóa>` và cập nhật khối `USAGE` đủ 5 lệnh

**Files:**
- Create: `src/commands/search.js`
- Modify: `src/app.js`
- Modify: `AGENTS.md:3-7`
- Create: `test/search.test.js`

**Interfaces:**
- Consumes:
  - Từ Task 1 (`src/helpers.js`): `normalizeSearchText`, `formatBookLine`
  - Từ Task 2 (`src/app.js`): `USAGE`, `COMMANDS` và cơ chế điều phối trong `run(params)`
  - Có sẵn từ `src/store.js`: `readData`
- Produces:
  - `src/commands/search.js`: `searchCommand(args: string[]): { code: 0, lines: string[] } | { code: 1, errors: string[] }`
  - `src/app.js`: `USAGE` có thêm dòng lệnh thứ 5 `search <từ khóa>` và đăng ký `'search' => searchCommand` trong `COMMANDS`.
  - `AGENTS.md`: bổ sung ví dụ lệnh `node scripts/try.js search du lieu` trong mục `## Lệnh`.

- [ ] **Step 1: Viết test fail cho `search`, `USAGE` 5 lệnh và các ca Review Focus trong `test/search.test.js`**

Tạo `test/search.test.js` với các ca kiểm bằng `spawnSync` trên bản sao thư mục tạm:
- `'search tìm theo tên sách và tên tác giả (không dấu, chữ đ/Đ, chữ hoa, một từ khóa)'`:
  - `['search', 'du', 'lieu']` → mã thoát `0`, `lines`: `['S02 | Cấu trúc dữ liệu và giải thuật | Lê Minh Châu | còn 0/1', 'S04 | Cơ sở dữ liệu | Phạm Thị Lan | còn 1/2']`
  - `['search', 'do', 'hoang', 'yen']` → mã thoát `0`, `lines`: `['S05 | Kỹ năng thuyết trình | Đỗ Hoàng Yến | còn 1/1']`
  - `['search', 'hung']` → mã thoát `0`, `lines`: `['S01 | Lập trình JavaScript cơ bản | Nguyễn Văn Hùng | còn 1/2']`
  - `['search', 'MẠNG']` → mã thoát `0`, `lines`: `['S03 | Mạng máy tính nhập môn | Trần Quốc Bảo | còn 2/3']`
- `'search không tìm theo mã sách, không khớp từ rời rạc, trả thông báo khi không có kết quả'`:
  - `['search', 'python']` → mã thoát `0`, `lines`: `['Không tìm thấy sách phù hợp']`
  - `['search', 'S01']` → mã thoát `0`, `lines`: `['Không tìm thấy sách phù hợp']`
  - `['search', 'du thuat']` → mã thoát `0`, `lines`: `['Không tìm thấy sách phù hợp']`
- `'search thiếu từ khóa hoặc chỉ khoảng trắng báo lỗi cách dùng'`:
  - `['search']` và `['search', '   ']` → mã thoát `1`, `stdout` rỗng, `stderr`: `['Cách dùng: node src/app.js search <từ khóa>']`
- `'lệnh lạ in USAGE đầy đủ 5 lệnh gồm search <từ khóa>'`:
  - `['delete-all']` → mã thoát `1`, `stdout` rỗng, `errors[0]` là `'Cách dùng:'`, có dòng chứa `'danh sách sách và số bản còn'`, và dòng cuối `errors` chứa `'search <từ khóa>'`.

- [ ] **Step 2: Chạy test để xác nhận fail trước khi cài đặt `search`**

Run: `node --test test/search.test.js`
Expected: thoát mã 1 với lỗi `AssertionError` ở cả 4 test (chưa có lệnh `search` và `USAGE` chưa có `search <từ khóa>`).

- [ ] **Step 3: Cài đặt `src/commands/search.js` và cập nhật `src/app.js`**

- Trong `src/commands/search.js`: cài `searchCommand(args)`:
  1. `keyword = args.slice(1).join(' ').trim()`. Nếu `!keyword` → `{ code: 1, errors: ['Cách dùng: node src/app.js search <từ khóa>'] }`.
  2. `normKeyword = normalizeSearchText(keyword)`.
  3. Đọc `books = readData('books')`, `loans = readData('loans')`.
  4. Lọc các phần tử `books` theo thứ tự gốc khi `normalizeSearchText(book.name).includes(normKeyword) || normalizeSearchText(book.author).includes(normKeyword)`.
  5. Nếu rỗng → `{ code: 0, lines: ['Không tìm thấy sách phù hợp'] }`; ngược lại `{ code: 0, lines: matched.map(book => formatBookLine(book, loans)) }`.
- Trong `src/app.js`: thêm phần tử `'  node src/app.js search <từ khóa>                tìm sách theo tên sách hoặc tác giả'` vào cuối mảng `USAGE`, `require('./commands/search')` và thêm `['search', searchCommand]` vào `COMMANDS`.

- [ ] **Step 4: Thêm lệnh mới vào mục `## Lệnh` của `AGENTS.md`**

Thêm dòng `- Tìm nhanh đầu sách theo tên hoặc tác giả: \`node scripts/try.js search du lieu\`` vào mục `## Lệnh` của `AGENTS.md` (ngay dưới các lệnh `node scripts/try.js ...` hiện có).

- [ ] **Step 5: Chạy unit test, kiểm tra tiêu chí 20–26 và chạy `npm test`**

Run: `node --test test/search.test.js`
Expected: thoát mã 0 với `tests 4`, `pass 4`, `fail 0`.

Run: `node scripts/try.js search du lieu`
Expected: thoát mã 0, in `S02 | Cấu trúc dữ liệu và giải thuật | Lê Minh Châu | còn 0/1`, `S04 | Cơ sở dữ liệu | Phạm Thị Lan | còn 1/2` và `mã thoát 0` (tiêu chí 20).

Run: `node scripts/try.js search do hoang yen`
Expected: thoát mã 0, in `S05 | Kỹ năng thuyết trình | Đỗ Hoàng Yến | còn 1/1` và `mã thoát 0` (tiêu chí 21).

Run: `node scripts/try.js search hung`
Expected: thoát mã 0, in `S01 | Lập trình JavaScript cơ bản | Nguyễn Văn Hùng | còn 1/2` và `mã thoát 0` (tiêu chí 22).

Run: `node scripts/try.js search MẠNG`
Expected: thoát mã 0, in `S03 | Mạng máy tính nhập môn | Trần Quốc Bảo | còn 2/3` và `mã thoát 0` (tiêu chí 23).

Run: `node scripts/try.js search python`
Expected: thoát mã 0, in `Không tìm thấy sách phù hợp` và `mã thoát 0` (tiêu chí 24).

Run: `node scripts/try.js search`
Expected: thoát mã 1, in `Cách dùng: node src/app.js search <từ khóa>` và `mã thoát 1` (tiêu chí 25).

Run: `node scripts/try.js delete-all`
Expected: thoát mã 1, in 6 dòng hướng dẫn có dòng đầu `Cách dùng:`, dòng chứa `danh sách sách và số bản còn`, dòng chứa `search <từ khóa>` và dòng cuối `mã thoát 1` (tiêu chí 26).

Run: `npm test`
Expected: thoát mã 0 với tổng `41` ca (`18` ca `test/contract.test.js` và `23` unit test trong `helpers`, `books`, `borrow`, `return`, `overdue`, `search`), `pass 41`, `fail 0`.

- [ ] **Step 6: Dừng để người dùng xem diff**

Dừng lại và báo người dùng kiểm tra `git diff` (không chạy `git add` hay `git commit`).
