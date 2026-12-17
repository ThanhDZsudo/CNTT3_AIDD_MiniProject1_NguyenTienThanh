const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { spawnSync } = require('child_process');

const ROOT = path.join(__dirname, '..');
const APP = path.join(ROOT, 'src', 'app.js');

const EXPECTED_BOOKS = [
  'S01 | Lập trình JavaScript cơ bản | Nguyễn Văn Hùng | còn 1/2',
  'S02 | Cấu trúc dữ liệu và giải thuật | Lê Minh Châu | còn 0/1',
  'S03 | Mạng máy tính nhập môn | Trần Quốc Bảo | còn 2/3',
  'S04 | Cơ sở dữ liệu | Phạm Thị Lan | còn 1/2',
  'S05 | Kỹ năng thuyết trình | Đỗ Hoàng Yến | còn 1/1',
  'S06 | Git cho người mới | Vũ Đức Anh | còn 1/2',
  'S07 | Thiết kế giao diện web | Hoàng Mai Phương | còn 0/1',
  'S08 | Toán rời rạc | Bùi Thanh Tâm | còn 1/2',
];

function splitLines(text) {
  const result = String(text || '').replace(/\r\n/g, '\n').split('\n').map((line) => line.trimEnd());
  while (result.length && result[result.length - 1] === '') result.pop();
  return result;
}

function runApp(args, today = '2026-12-18') {
  const clone = fs.mkdtempSync(path.join(os.tmpdir(), 'library-books-'));
  fs.cpSync(path.join(ROOT, 'data'), clone, { recursive: true });
  try {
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
  } finally {
    fs.rmSync(clone, { recursive: true, force: true });
  }
}

test('books liệt kê đủ 8 đầu sách theo thứ tự dữ liệu với số bản còn', () => {
  const r = runApp(['books'], '2026-12-18');
  assert.strictEqual(r.status, 0);
  assert.strictEqual(r.stderr, '');
  assert.deepStrictEqual(r.lines, EXPECTED_BOOKS);
});

test('lệnh rỗng hoặc chỉ khoảng trắng trả USAGE và mã thoát 1', () => {
  for (const args of [[], ['   ']]) {
    const r = runApp(args);
    assert.strictEqual(r.status, 1);
    assert.deepStrictEqual(r.lines, []);
    assert.strictEqual(r.errors[0], 'Cách dùng:');
  }
});
