const { readData, writeData } = require('../store');
const { today, daysBetween, formatDate } = require('../dates');
const { trimInput, findByCode } = require('../helpers');

// Ghi nhận trả sách cho một phiếu mượn hợp lệ và báo số ngày trễ nếu quá hạn
function returnCommand(args) {
  const list = Array.isArray(args) ? args : [];
  const rawCode = trimInput(list[1]);
  if (!rawCode) {
    return { code: 1, errors: ['Cách dùng: node src/app.js return <mã phiếu>'] };
  }

  const loans = readData('loans');
  const loan = findByCode(loans, rawCode);
  if (!loan) {
    return { code: 1, errors: [`Không có phiếu ${rawCode}`] };
  }

  if (loan.return_date !== null) {
    return { code: 1, errors: [`Phiếu ${loan.code} đã trả ngày ${formatDate(loan.return_date)}`] };
  }

  const currentDate = today();
  const updatedLoans = loans.map((item) =>
    item === loan ? { ...item, return_date: currentDate } : item
  );
  writeData('loans', updatedLoans);

  const lateDays = daysBetween(loan.due_date, currentDate);
  const message =
    lateDays > 0
      ? `Đã trả phiếu ${loan.code}: ${loan.book} của ${loan.reader} (trễ ${lateDays} ngày)`
      : `Đã trả phiếu ${loan.code}: ${loan.book} của ${loan.reader}`;

  return { code: 0, lines: [message] };
}

module.exports = { returnCommand };
