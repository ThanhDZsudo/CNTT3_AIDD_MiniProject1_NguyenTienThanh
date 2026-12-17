// Thư viện câu lạc bộ đọc sách. Chạy: node src/app.js <lệnh> [tham số]
// Hợp đồng các lệnh (kết quả in ra, câu lỗi, mã thoát): docs/contract.md.
const { booksCommand } = require('./commands/books');
const { borrowCommand } = require('./commands/borrow');
const { returnCommand } = require('./commands/return');
const { overdueCommand } = require('./commands/overdue');
const { searchCommand } = require('./commands/search');

const USAGE = [
  'Cách dùng:',
  '  node src/app.js books                           danh sách sách và số bản còn',
  '  node src/app.js borrow <mã sách> <mã bạn đọc>   tạo phiếu mượn, hạn trả sau 14 ngày',
  '  node src/app.js return <mã phiếu>               trả sách',
  '  node src/app.js overdue                         phiếu quá hạn chưa trả',
  '  node src/app.js search <từ khóa>                tìm sách theo tên sách hoặc tác giả',
];

const COMMANDS = new Map([
  ['books', booksCommand],
  ['borrow', borrowCommand],
  ['return', returnCommand],
  ['overdue', overdueCommand],
  ['search', searchCommand],
]);

// Chạy một lệnh. params: mảng chữ sau "node src/app.js", ví dụ ['borrow', 'S03', 'BD05'].
// Trả { code: mã thoát, lines: các dòng in ra màn hình (console.log), errors: các dòng báo lỗi (console.error) }.
function run(params) {
  const args = Array.isArray(params) ? params : [];
  const cmd = String(args[0] || '').trim();
  const handler = COMMANDS.get(cmd);
  if (!handler) {
    return { code: 1, errors: USAGE };
  }
  return handler(args);
}

if (require.main === module) {
  const result = run(process.argv.slice(2));
  if (result.lines) console.log(result.lines.join('\n'));
  if (result.errors) console.error(result.errors.join('\n'));
  process.exitCode = result.code;
}

module.exports = { run, USAGE, COMMANDS };
