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
  const clone = fs.mkdtempSync(path.join(os.tmpdir(), 'library-overdue-'));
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
    };
  } finally {
    fs.rmSync(clone, { recursive: true, force: true });
  }
}

test('overdue liệt kê đúng hạn sớm trước, bỏ qua PM008 hạn đúng hôm nay và phiếu đã trả', () => {
  const run = runChain([['overdue']], { today: '2026-12-18' });
  const [res] = run.results;
  assert.strictEqual(res.status, 0);
  assert.strictEqual(res.stderr, '');
  assert.deepStrictEqual(res.lines, [
    'PM003 | S04 | BD04 | hạn 10/12/2026 | trễ 8 ngày',
    'PM009 | S07 | BD02 | hạn 15/12/2026 | trễ 3 ngày',
  ]);
  assert.strictEqual(run.afterLoans, run.beforeLoans);

  const clearedRun = runChain([['return', 'PM003'], ['return', 'PM009'], ['overdue']], {
    today: '2026-12-18',
  });
  const emptyOverdue = clearedRun.results[2];
  assert.strictEqual(emptyOverdue.status, 0);
  assert.strictEqual(emptyOverdue.stderr, '');
  assert.deepStrictEqual(emptyOverdue.lines, ['Không có phiếu quá hạn']);
});

test('overdue sắp xếp theo mã phiếu tăng dần khi hai phiếu cùng due_date', () => {
  const run = runChain([['overdue']], {
    today: '2026-12-18',
    prepare(clone) {
      const loansPath = path.join(clone, 'loans.json');
      const loans = JSON.parse(fs.readFileSync(loansPath, 'utf8'));
      const updated = loans.map((loan) =>
        loan.code === 'PM004' ? { ...loan, due_date: '2026-12-10', return_date: null } : loan
      );
      const mockLoan = {
        code: 'PM010',
        book: 'S01',
        reader: 'BD01',
        borrow_date: '2026-11-26',
        due_date: '2026-12-10',
        return_date: null,
      };
      fs.writeFileSync(loansPath, JSON.stringify([mockLoan, ...updated], null, 2) + '\n');
    },
  });
  const [res] = run.results;
  assert.strictEqual(res.status, 0);
  assert.strictEqual(res.stderr, '');
  assert.deepStrictEqual(res.lines, [
    'PM003 | S04 | BD04 | hạn 10/12/2026 | trễ 8 ngày',
    'PM004 | S03 | BD03 | hạn 10/12/2026 | trễ 8 ngày',
    'PM010 | S01 | BD01 | hạn 10/12/2026 | trễ 8 ngày',
    'PM009 | S07 | BD02 | hạn 15/12/2026 | trễ 3 ngày',
  ]);
});

test('overdue với TODAY=2026-12-23 gồm thêm PM008 (trễ 5 ngày) và PM002 (trễ 1 ngày)', () => {
  const run = runChain([['overdue']], { today: '2026-12-23' });
  const [res] = run.results;
  assert.strictEqual(res.status, 0);
  assert.strictEqual(res.stderr, '');
  assert.deepStrictEqual(res.lines, [
    'PM003 | S04 | BD04 | hạn 10/12/2026 | trễ 13 ngày',
    'PM009 | S07 | BD02 | hạn 15/12/2026 | trễ 8 ngày',
    'PM008 | S01 | BD05 | hạn 18/12/2026 | trễ 5 ngày',
    'PM002 | S02 | BD01 | hạn 22/12/2026 | trễ 1 ngày',
  ]);
});
