const { daysBetween } = require('./dates');

// Chuẩn hóa chuỗi tham số đầu vào (cắt khoảng trắng hai đầu, xử lý null/undefined)
function trimInput(value) {
  return value == null ? '' : String(value).trim();
}

// So khớp hai mã không phân biệt hoa thường và khoảng trắng hai đầu; trả false nếu một trong hai rỗng
function sameCode(a, b) {
  const normA = trimInput(a).toUpperCase();
  const normB = trimInput(b).toUpperCase();
  return Boolean(normA && normB && normA === normB);
}

// Tìm phần tử đầu tiên trong danh sách theo mã; trả null nếu rawCode rỗng hoặc không thấy
function findByCode(items, rawCode) {
  if (!Array.isArray(items) || !trimInput(rawCode)) return null;
  return items.find((item) => sameCode(item.code, rawCode)) || null;
}

// Tính số bản còn lại của một đầu sách dựa trên các phiếu chưa trả
function countAvailable(book, loans) {
  const activeCount = loans.filter(
    (loan) => loan.return_date === null && sameCode(loan.book, book.code)
  ).length;
  return book.copies - activeCount;
}

// Định dạng một dòng hiển thị sách cho lệnh books và search
function formatBookLine(book, loans) {
  return `${book.code} | ${book.name} | ${book.author} | còn ${countAvailable(book, loans)}/${book.copies}`;
}

// Sinh mã phiếu mượn kế tiếp theo số thứ tự lớn nhất hiện có (PM001, PM010, PM100...)
function nextLoanCode(loans) {
  const maxNum = loans.reduce((max, loan) => {
    const match = /^PM(\d+)$/i.exec(trimInput(loan.code));
    if (!match) return max;
    const num = Number(match[1]);
    return num > max ? num : max;
  }, 0);
  return `PM${String(maxNum + 1).padStart(3, '0')}`;
}

// Kiểm tra phiếu chưa trả đã quá hạn so với currentDate hay chưa (hạn đúng currentDate chưa quá hạn)
function isOverdueLoan(loan, currentDate) {
  return loan.return_date === null && daysBetween(loan.due_date, currentDate) > 0;
}

// Chuẩn hóa chuỗi tìm kiếm tiếng Việt: bỏ dấu tổ hợp/dựng sẵn, đổi đ/Đ thành d, viết thường
function normalizeSearchText(text) {
  return String(text == null ? '' : text)
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[đĐ]/g, 'd')
    .toLowerCase();
}

module.exports = {
  trimInput,
  sameCode,
  findByCode,
  countAvailable,
  formatBookLine,
  nextLoanCode,
  isOverdueLoan,
  normalizeSearchText,
};
