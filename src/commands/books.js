const { readData } = require('../store');
const { formatBookLine } = require('../helpers');

// Liệt kê toàn bộ đầu sách theo thứ tự trong dữ liệu kèm số bản còn
function booksCommand() {
  const books = readData('books');
  const loans = readData('loans');
  return {
    code: 0,
    lines: books.map((book) => formatBookLine(book, loans)),
  };
}

module.exports = { booksCommand };
