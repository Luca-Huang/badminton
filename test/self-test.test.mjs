import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { SELF_TESTS, interpret, countDone, findPrevious, exportText } from '../self-test.js';

test('knee-to-wall reading depends on side difference and the 10 cm rule of thumb', () => {
  assert.equal(interpret('kneeWall', { left: '11', right: '' }), '');
  assert.match(interpret('kneeWall', { left: '11', right: '12.5' }), /两边都到了.*左右差 1\.5 cm，很常见/);
  assert.match(interpret('kneeWall', { left: '9', right: '11' }), /左边不到 10 cm.*左右差 2 cm，比多数人大/);
  assert.match(interpret('kneeWall', { left: '6', right: '9' }), /两边不到 10 cm.*左右差 3 cm，值得留意/);
});

test('every option gives a reading, except neutral weight positions', () => {
  for (const t of SELF_TESTS) {
    for (const f of t.fields.filter(f => f.options && f.key !== 'weight')) {
      for (const [value] of f.options) assert.ok(interpret(t.id, { [f.key]: value }), `${t.id}.${value}`);
    }
  }
});

test('history finds the latest earlier result and exports newest first', () => {
  const records = {
    '2026-12-01': { calf: { left: '36', right: '36.5' } },
    '2026-12-10': { calf: { left: '', right: '' }, heel: { habit: 'often' } },
    '2026-12-14': { calf: { left: '37', right: '37' } },
  };
  const calf = SELF_TESTS.find(t => t.id === 'calf');
  assert.deepEqual(findPrevious(records, '2026-12-14', calf), { date: '2026-12-01', text: '左 36 cm / 右 36.5 cm' });
  assert.equal(findPrevious(records, '2026-12-01', calf), null);
  assert.equal(countDone(records['2026-12-10']), 1);
  const text = exportText(records);
  assert.ok(text.indexOf('2026-12-14') < text.indexOf('2026-12-01'));
  assert.match(text, /脚跟会不会自己离地：经常会/);
});

test('self-test module is cached for offline use', () => {
  assert.match(readFileSync(new URL('../sw.js', import.meta.url), 'utf8'), /'\.\/self-test\.js'/);
});
