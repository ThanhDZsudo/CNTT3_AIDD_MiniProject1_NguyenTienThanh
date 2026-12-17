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
  const clone = fs.mkdtempSync(path.join(os.tmpdir(), 'library-return-'));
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

test('return đúng hạn, đúng ngày hạn (PM008) và trả trễ hạn (PM003)', () => {
  const cases = [
    { args: ['return', 'PM004'], expected: ['Đã trả phiếu PM004: S03 của BD03'] },
    { args: ['return', 'pm008'], expected: ['Đã trả phiếu PM008: S01 của BD05'] },
    { args: ['return', 'PM003'], expected: ['Đã trả phiếu PM003: S04 của BD04 (trễ 8 ngày)'] },
  ];

  for (const { args, expected } of cases) {
    const run = runChain([args]);
    const [res] = run.results;
    assert.strictEqual(res.status, 0);
    assert.strictEqual(res.stderr, '');
    assert.deepStrictEqual(res.lines, expected);
  }
});

test('return cập nhật return_date giúp sách tăng bản còn và giải phóng lượt mượn', () => {
  const run = runChain([['return', 'PM004'], ['books'], ['borrow', 'S03', 'BD03']]);
  const [returnRes, booksRes, borrowRes] = run.results;

  assert.strictEqual(returnRes.status, 0);
  assert.strictEqual(returnRes.stderr, '');
  assert.deepStrictEqual(returnRes.lines, ['Đã trả phiếu PM004: S03 của BD03']);

  assert.strictEqual(booksRes.status, 0);
  assert.strictEqual(booksRes.lines[2], 'S03 | Mạng máy tính nhập môn | Trần Quốc Bảo | còn 3/3');

  assert.strictEqual(borrowRes.status, 0);
  assert.strictEqual(borrowRes.stderr, '');
  assert.deepStrictEqual(borrowRes.lines, ['Đã tạo phiếu PM010: S03 cho BD03, hạn trả 01/01/2027']);

  const returnedLoan = run.loansData.find((loan) => loan.code === 'PM004');
  assert.strictEqual(returnedLoan.return_date, '2026-12-18');
});

test('return thiếu mã, khoảng trắng, không tồn tại, đã trả với mã viết thường', () => {
  for (const args of [['return'], ['return', '   ']]) {
    const run = runChain([args]);
    const [res] = run.results;
    assert.strictEqual(res.status, 1);
    assert.strictEqual(res.stdout, '');
    assert.deepStrictEqual(res.errors, ['Cách dùng: node src/app.js return <mã phiếu>']);
    assert.strictEqual(run.afterLoans, run.beforeLoans);
  }

  for (const args of [['return', 'pm999'], ['return', ' pm999 ']]) {
    const notFound = runChain([args]);
    assert.strictEqual(notFound.results[0].status, 1);
    assert.strictEqual(notFound.results[0].stdout, '');
    assert.deepStrictEqual(notFound.results[0].errors, ['Không có phiếu pm999']);
    assert.strictEqual(notFound.afterLoans, notFound.beforeLoans);
  }

  const alreadyReturned = runChain([['return', ' pm001 ']]);
  assert.strictEqual(alreadyReturned.results[0].status, 1);
  assert.strictEqual(alreadyReturned.results[0].stdout, '');
  assert.deepStrictEqual(alreadyReturned.results[0].errors, ['Phiếu PM001 đã trả ngày 02/12/2026']);
  assert.strictEqual(alreadyReturned.afterLoans, alreadyReturned.beforeLoans);
});

test('return dùng TODAY=2026-12-23 tính đúng trễ 1 ngày cho PM002', () => {
  const run = runChain([['return', 'PM002']], { today: '2026-12-23' });
  const [res] = run.results;
  assert.strictEqual(res.status, 0);
  assert.strictEqual(res.stderr, '');
  assert.deepStrictEqual(res.lines, ['Đã trả phiếu PM002: S02 của BD01 (trễ 1 ngày)']);

  const returnedLoan = run.loansData.find((loan) => loan.code === 'PM002');
  assert.strictEqual(returnedLoan.return_date, '2026-12-23');
});
