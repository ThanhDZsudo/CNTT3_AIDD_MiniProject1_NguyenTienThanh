const { readData } = require('../store');
const { today, daysBetween, formatDate } = require('../dates');
const { isOverdueLoan } = require('../helpers');

// Liệt kê các phiếu mượn chưa trả đã quá hạn, sắp xếp hạn sớm trước rồi theo mã phiếu
function overdueCommand() {
  const loans = readData('loans');
  const currentDate = today();
  const overdueLoans = loans
    .filter((loan) => isOverdueLoan(loan, currentDate))
    .sort(
      (a, b) =>
        daysBetween(b.due_date, a.due_date) ||
        a.code.localeCompare(b.code, 'en', { numeric: true })
    );

  if (overdueLoans.length === 0) {
    return { code: 0, lines: ['Không có phiếu quá hạn'] };
  }

  return {
    code: 0,
    lines: overdueLoans.map(
      (loan) =>
        `${loan.code} | ${loan.book} | ${loan.reader} | hạn ${formatDate(loan.due_date)} | trễ ${daysBetween(loan.due_date, currentDate)} ngày`
    ),
  };
}

module.exports = { overdueCommand };
