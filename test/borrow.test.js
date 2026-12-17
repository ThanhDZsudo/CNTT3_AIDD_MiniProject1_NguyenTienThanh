const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { spawnSync } = require('child_process');

const ROOT = path.join(__dirname, '..');
const APP = path.join(ROOT, 'src', 'app.js');

function splitLines(text) {
  const result = String(text || '').replace(/\r\n/g, '\n').split('\n').map((line) => line.trimEnd());
  while (result.length && result[result.length - 1] === '') result.pop();
  return result;
}

function runChain(commandList, { today = '2026-12-18', prepare } = {}) {
  const clone = fs.mkdtempSync(path.join(os.tmpdir(), 'library-borrow-'));
  fs.cpSync(path.join(ROOT, 'data'), clone, { recursive: true });
  try {
    if (prepare) prepare(clone);
    const beforeLoans = fs.readFileSync(path.join(clone, 'loans.json'), 'utf8');
    const results = commandList.map((args) => {
      const res = spawnSync(process.execPath, [APP, ...args], {
        cwd: ROOT,
        encoding: 'utf8',
        env: { ...process.env, APP_DATA: clone, TODAY: today },
        timeout: 20000,
      });
      return {
        status: res.status,
        stdout: res.stdout || '',
        stderr: res.stderr || '',
        lines: splitLines(res.stdout),
        errors: splitLines(res.stderr),
      };
    });
    const afterLoans = fs.readFileSync(path.join(clone, 'loans.json'), 'utf8');
    return {
      results,
      beforeLoans,
      afterLoans,
      loansData: JSON.parse(afterLoans),
    };
  } finally {
    fs.rmSync(clone, { recursive: true, force: true });
  }
}

test('borrow hợp lệ tạo PM010, giảm số bản còn và cho phép bạn đọc có phiếu hạn đúng hôm nay (BD05)', () => {
  const run = runChain([['borrow', ' s03 ', ' bd05 '], ['books']]);
  const [borrowRes, booksRes] = run.results;
  assert.strictEqual(borrowRes.status, 0);
  assert.strictEqual(borrowRes.stderr, '');
  assert.deepStrictEqual(borrowRes.lines, ['Đã tạo phiếu PM010: S03 cho BD05, hạn trả 01/01/2027']);

  assert.strictEqual(booksRes.status, 0);
  assert.strictEqual(booksRes.stderr, '');
  assert.strictEqual(booksRes.lines[2], 'S03 | Mạng máy tính nhập môn | Trần Quốc Bảo | còn 1/3');
});

test('borrow nối tiếp 2 lần tăng mã PM010 rồi PM011 và tạo PM001 khi loans rỗng', () => {
  const seqRun = runChain([['borrow', 'S03', 'BD05'], ['borrow', 'S01', 'BD01']]);
  assert.strictEqual(seqRun.results[0].status, 0);
  assert.deepStrictEqual(seqRun.results[0].lines, ['Đã tạo phiếu PM010: S03 cho BD05, hạn trả 01/01/2027']);
  assert.strictEqual(seqRun.results[1].status, 0);
  assert.strictEqual(seqRun.results[1].stderr, '');
  assert.deepStrictEqual(seqRun.results[1].lines, ['Đã tạo phiếu PM011: S01 cho BD01, hạn trả 01/01/2027']);

  const emptyRun = runChain([['borrow', 'S03', 'BD05']], {
    prepare(clone) {
      fs.writeFileSync(path.join(clone, 'loans.json'), '[]\n');
    },
  });
  assert.strictEqual(emptyRun.results[0].status, 0);
  assert.deepStrictEqual(emptyRun.results[0].lines, ['Đã tạo phiếu PM001: S03 cho BD05, hạn trả 01/01/2027']);
});

test('borrow thiếu tham số hoặc tham số toàn khoảng trắng trả câu cách dùng', () => {
  for (const args of [['borrow'], ['borrow', 'S01'], ['borrow', '   ', 'BD01'], ['borrow', 'S01', '   ']]) {
    const run = runChain([args]);
    const [res] = run.results;
    assert.strictEqual(res.status, 1);
    assert.strictEqual(res.stdout, '');
    assert.deepStrictEqual(res.errors, ['Cách dùng: node src/app.js borrow <mã sách> <mã bạn đọc>']);
    assert.strictEqual(run.afterLoans, run.beforeLoans);
  }
});

test('borrow báo đúng lỗi theo thứ tự ưu tiên 2..6 và giữ nguyên dữ liệu', () => {
  const cases = [
    { args: ['borrow', ' s99 ', 'BD01'], expectedError: 'Không có sách s99' },
    { args: ['borrow', 'S01', 'bd09'], expectedError: 'Không có bạn đọc bd09' },
    { args: ['borrow', 'S02', 'BD04'], expectedError: 'BD04 có sách quá hạn, cần trả trước khi mượn' },
    { args: ['borrow', 'S02', 'BD03'], expectedError: 'BD03 đang mượn 3 cuốn, không mượn thêm được' },
  ];

  for (const { args, expectedError } of cases) {
    const run = runChain([args]);
    const [res] = run.results;
    assert.strictEqual(res.status, 1);
    assert.strictEqual(res.stdout, '');
    assert.deepStrictEqual(res.errors, [expectedError]);
    assert.strictEqual(run.afterLoans, run.beforeLoans);
  }

  const outOfStockRun = runChain([['borrow', 'S02', 'BD05'], ['books']]);
  const [borrowRes, booksRes] = outOfStockRun.results;
  assert.strictEqual(borrowRes.status, 1);
  assert.strictEqual(borrowRes.stdout, '');
  assert.deepStrictEqual(borrowRes.errors, ['Sách S02 đã hết bản']);
  assert.strictEqual(outOfStockRun.afterLoans, outOfStockRun.beforeLoans);

  assert.strictEqual(booksRes.status, 0);
  assert.strictEqual(booksRes.lines[2], 'S03 | Mạng máy tính nhập môn | Trần Quốc Bảo | còn 2/3');
});

test('borrow dùng biến TODAY khác 2026-12-18 (TODAY=2026-12-23)', () => {
  const overdueBd01 = runChain([['borrow', 'S03', 'BD01']], { today: '2026-12-23' });
  assert.strictEqual(overdueBd01.results[0].status, 1);
  assert.strictEqual(overdueBd01.results[0].stdout, '');
  assert.deepStrictEqual(overdueBd01.results[0].errors, ['BD01 có sách quá hạn, cần trả trước khi mượn']);

  const overdueBd05 = runChain([['borrow', 'S03', 'BD05']], { today: '2026-12-23' });
  assert.strictEqual(overdueBd05.results[0].status, 1);
  assert.deepStrictEqual(overdueBd05.results[0].errors, ['BD05 có sách quá hạn, cần trả trước khi mượn']);

  const validBd05 = runChain([['borrow', 'S03', 'BD05']], {
    today: '2026-12-23',
    prepare(clone) {
      const loansPath = path.join(clone, 'loans.json');
      const loans = JSON.parse(fs.readFileSync(loansPath, 'utf8'));
      const updated = loans.map((l) => (l.code === 'PM008' ? { ...l, return_date: '2026-12-18' } : l));
      fs.writeFileSync(loansPath, JSON.stringify(updated, null, 2) + '\n');
    },
  });
  assert.strictEqual(validBd05.results[0].status, 0);
  assert.strictEqual(validBd05.results[0].stderr, '');
  assert.deepStrictEqual(validBd05.results[0].lines, ['Đã tạo phiếu PM010: S03 cho BD05, hạn trả 06/01/2027']);
});
