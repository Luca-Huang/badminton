import test from 'node:test';
import assert from 'node:assert/strict';
import { buildWeekSchedule, getCyclePhase, weeksSinceAnchor } from '../schedule.js';

const prev = d => (d + 6) % 7;
const next = d => (d + 1) % 7;
const daysOf = (s, kind) => Object.keys(s).map(Number).filter(d => s[d] === kind);

test('no play days: A Mon/Thu, B Tue/Fri, rest Sun, recovery Wed/Sat', () => {
  const s = buildWeekSchedule([]);
  assert.deepEqual(s, { 1: 'A', 2: 'B', 3: 'recovery', 4: 'A', 5: 'B', 6: 'recovery', 0: 'rest' });
});

test('play Wed + Sat matches the template in the plan doc', () => {
  const s = buildWeekSchedule([3, 6]);
  assert.deepEqual(s, { 1: 'A', 2: 'B', 3: 'play', 4: 'recovery', 5: 'B', 6: 'play', 0: 'rest' });
});

for (const playDays of [[], [3], [6], [0], [3, 6], [2, 5], [1, 4, 6], [0, 2, 4]]) {
  test(`rules hold for play days ${JSON.stringify(playDays)}`, () => {
    const s = buildWeekSchedule(playDays);
    assert.equal(Object.keys(s).length, 7);
    const play = new Set(playDays);
    // A 日不在打球前一天或后一天
    daysOf(s, 'A').forEach(d => {
      assert.ok(!play.has(next(d)), `A on ${d} is the day before play`);
      assert.ok(!play.has(prev(d)), `A on ${d} is the day after play`);
    });
    // 同类训练不连续两天
    for (const kind of ['A', 'B']) {
      daysOf(s, kind).forEach(d => assert.notEqual(s[next(d)], kind, `${kind} on consecutive days`));
    }
    // 至少一天完全休息
    assert.ok(daysOf(s, 'rest').length >= 1);
  });
}

test('4-week cycle starts on 2026-12-14 and deloads in week 4', () => {
  assert.equal(weeksSinceAnchor(new Date(2026, 11, 13)), 0);
  assert.equal(getCyclePhase(new Date(2026, 11, 14)), 0);
  assert.equal(getCyclePhase(new Date(2026, 11, 21)), 1);
  assert.equal(getCyclePhase(new Date(2027, 0, 4)), 3);
  assert.equal(getCyclePhase(new Date(2027, 0, 11)), 0);
});
