const { readData, writeData } = require('../store');
const { today, addDays, formatDate } = require('../dates');
const {
  trimInput,
  sameCode,
  findByCode,
  countAvailable,
  nextLoanCode,
  isOverdueLoan,
} = require('../helpers');

const LOAN_DAYS = 14;
const MAX_ACTIVE_LOANS = 3;

// Tạo phiếu mượn sách mới nếu thỏa mãn thứ tự kiểm tra hợp đồng
function borrowCommand(args) {
  const list = Array.isArray(args) ? args : [];
  const rawBook = trimInput(list[1]);
  const rawReader = trimInput(list[2]);
  if (!rawBook || !rawReader) {
    return { code: 1, errors: ['Cách dùng: node src/app.js borrow <mã sách> <mã bạn đọc>'] };
  }

  const books = readData('books');
  const readers = readData('readers');
  const loans = readData('loans');
  const currentDate = today();

  const book = findByCode(books, rawBook);
  if (!book) {
    return { code: 1, errors: [`Không có sách ${rawBook}`] };
  }

  const reader = findByCode(readers, rawReader);
  if (!reader) {
    return { code: 1, errors: [`Không có bạn đọc ${rawReader}`] };
  }

  const hasOverdue = loans.some(
    (loan) => sameCode(loan.reader, reader.code) && isOverdueLoan(loan, currentDate)
  );
  if (hasOverdue) {
    return { code: 1, errors: [`${reader.code} có sách quá hạn, cần trả trước khi mượn`] };
  }

  const activeCount = loans.filter(
    (loan) => loan.return_date === null && sameCode(loan.reader, reader.code)
  ).length;
  if (activeCount >= MAX_ACTIVE_LOANS) {
    return { code: 1, errors: [`${reader.code} đang mượn 3 cuốn, không mượn thêm được`] };
  }

  if (countAvailable(book, loans) <= 0) {
    return { code: 1, errors: [`Sách ${book.code} đã hết bản`] };
  }

  const newLoan = {
    code: nextLoanCode(loans),
    book: book.code,
    reader: reader.code,
    borrow_date: currentDate,
    due_date: addDays(currentDate, LOAN_DAYS),
    return_date: null,
  };
  writeData('loans', [...loans, newLoan]);

  return {
    code: 0,
    lines: [
      `Đã tạo phiếu ${newLoan.code}: ${book.code} cho ${reader.code}, hạn trả ${formatDate(newLoan.due_date)}`,
    ],
  };
}

module.exports = { borrowCommand };
