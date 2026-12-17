const { readData } = require('../store');
const { normalizeSearchText, formatBookLine } = require('../helpers');

// Tìm nhanh đầu sách theo cụm từ khóa trong tên sách hoặc tên tác giả
function searchCommand(args) {
  const list = Array.isArray(args) ? args : [];
  const keyword = list.slice(1).join(' ').trim().replace(/\s+/g, ' ');
  if (!keyword) {
    return { code: 1, errors: ['Cách dùng: node src/app.js search <từ khóa>'] };
  }

  const normKeyword = normalizeSearchText(keyword);
  if (!normKeyword) {
    return { code: 0, lines: ['Không tìm thấy sách phù hợp'] };
  }

  const books = readData('books');
  const loans = readData('loans');
  const matched = books.filter(
    (book) =>
      normalizeSearchText(book.name).includes(normKeyword) ||
      normalizeSearchText(book.author).includes(normKeyword)
  );

  if (matched.length === 0) {
    return { code: 0, lines: ['Không tìm thấy sách phù hợp'] };
  }

  return {
    code: 0,
    lines: matched.map((book) => formatBookLine(book, loans)),
  };
}

module.exports = { searchCommand };
