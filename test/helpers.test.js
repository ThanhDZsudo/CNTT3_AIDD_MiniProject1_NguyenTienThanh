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
  assert.strictEqual(trimInput(null), '');
  assert.strictEqual(sameCode(' s03 ', 'S03'), true);
  assert.strictEqual(sameCode('', ''), false);
  assert.strictEqual(sameCode('   ', 'S03'), false);
  assert.deepStrictEqual(findByCode(books, ' s03 '), books[0]);
  assert.strictEqual(findByCode(books, '   '), null);
  assert.strictEqual(findByCode(books, 's99'), null);
});

test('countAvailable và formatBookLine chỉ trừ phiếu chưa trả', () => {
  const book = { code: 'S01', name: 'Lập trình JS', author: 'Nguyễn Văn Hùng', copies: 2 };
  const loans = [
    { book: 'S01', return_date: '2026-12-02' },
    { book: 'S01', return_date: null },
    { book: 'S02', return_date: null },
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
  assert.strictEqual(isOverdueLoan({ due_date: '2026-12-19', return_date: null }, '2026-12-18'), false);
  assert.strictEqual(isOverdueLoan({ due_date: '2026-12-10', return_date: '2026-12-12' }, '2026-12-18'), false);
});

test('normalizeSearchText bỏ dấu tiếng Việt NFC/NFD, chuyển đ/Đ thành d, viết thường', () => {
  assert.strictEqual(normalizeSearchText('Đỗ Hoàng Yến'), 'do hoang yen');
  assert.strictEqual(normalizeSearchText('Cơ sở dữ liệu'), 'co so du lieu');
  assert.strictEqual(normalizeSearchText('MA\u0323NG'), 'mang');
  assert.strictEqual(normalizeSearchText(null), '');
});
