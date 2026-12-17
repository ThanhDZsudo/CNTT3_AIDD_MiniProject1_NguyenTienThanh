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

function runApp(args, today = '2026-12-18') {
  const clone = fs.mkdtempSync(path.join(os.tmpdir(), 'library-search-'));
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

test('search tìm theo tên sách và tên tác giả (không dấu, chữ đ/Đ, chữ hoa, NFD, một từ khóa)', () => {
  const cases = [
    {
      args: ['search', 'du', 'lieu'],
      expected: [
        'S02 | Cấu trúc dữ liệu và giải thuật | Lê Minh Châu | còn 0/1',
        'S04 | Cơ sở dữ liệu | Phạm Thị Lan | còn 1/2',
      ],
    },
    {
      args: ['search', '  du   lieu  '],
      expected: [
        'S02 | Cấu trúc dữ liệu và giải thuật | Lê Minh Châu | còn 0/1',
        'S04 | Cơ sở dữ liệu | Phạm Thị Lan | còn 1/2',
      ],
    },
    {
      args: ['search', 'do', 'hoang', 'yen'],
      expected: ['S05 | Kỹ năng thuyết trình | Đỗ Hoàng Yến | còn 1/1'],
    },
    {
      args: ['search', 'hung'],
      expected: ['S01 | Lập trình JavaScript cơ bản | Nguyễn Văn Hùng | còn 1/2'],
    },
    {
      args: ['search', 'MẠNG'],
      expected: ['S03 | Mạng máy tính nhập môn | Trần Quốc Bảo | còn 2/3'],
    },
    {
      args: ['search', 'MA\u0323NG'],
      expected: ['S03 | Mạng máy tính nhập môn | Trần Quốc Bảo | còn 2/3'],
    },
  ];

  for (const { args, expected } of cases) {
    const r = runApp(args);
    assert.strictEqual(r.status, 0);
    assert.strictEqual(r.stderr, '');
    assert.deepStrictEqual(r.lines, expected);
  }
});

test('search không tìm theo mã sách, không khớp từ rời rạc, trả thông báo khi không có kết quả', () => {
  for (const args of [
    ['search', 'python'],
    ['search', 'S01'],
    ['search', 'du thuat'],
    ['search', 'du', 'thuat'],
  ]) {
    const r = runApp(args);
    assert.strictEqual(r.status, 0);
    assert.strictEqual(r.stderr, '');
    assert.deepStrictEqual(r.lines, ['Không tìm thấy sách phù hợp']);
  }
});

test('search thiếu từ khóa hoặc chỉ khoảng trắng báo lỗi cách dùng', () => {
  for (const args of [['search'], ['search', '   ']]) {
    const r = runApp(args);
    assert.strictEqual(r.status, 1);
    assert.strictEqual(r.stdout, '');
    assert.deepStrictEqual(r.errors, ['Cách dùng: node src/app.js search <từ khóa>']);
  }
});

test('lệnh lạ in USAGE đầy đủ 5 lệnh gồm search <từ khóa>', () => {
  const r = runApp(['delete-all']);
  assert.strictEqual(r.status, 1);
  assert.strictEqual(r.stdout, '');
  assert.strictEqual(r.errors.length, 6);
  assert.strictEqual(r.errors[0], 'Cách dùng:');
  assert.ok(r.errors.some((line) => line.includes('danh sách sách và số bản còn')));
  assert.ok(r.errors[r.errors.length - 1].includes('search <từ khóa>'));
});
