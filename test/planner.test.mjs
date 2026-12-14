import test from 'node:test';
import assert from 'node:assert/strict';
import { generatePlan, buildIntervalPhases } from '../planner.js';

// 2026-12-14 起：周一 A，周二 B，周三恢复，周日休息（不打球时）
const MON = new Date(2026, 11, 14);
const TUE = new Date(2026, 11, 15);
const WED = new Date(2026, 11, 16);
const SUN = new Date(2026, 11, 20);
const DELOAD_MON = new Date(2027, 0, 4);
const WEEK3_MON = new Date(2026, 11, 28);

const exercises = plan => plan.cards.filter(c => c.type === 'exercise');

test('A day: warmup, 2 lower + 2 core, rower intervals', () => {
  const plan = generatePlan(MON);
  assert.equal(plan.kind, 'A');
  assert.equal(plan.cards[0].id, 'warmup');
  assert.deepEqual(exercises(plan).map(e => e.slot), ['下肢 1', '下肢 2', '核心 1', '核心 2']);
  assert.equal(plan.cards.at(-1).type, 'interval');
  assert.ok(plan.estimatedTotalMinutes >= 45 && plan.estimatedTotalMinutes <= 65, `${plan.estimatedTotalMinutes} min`);
});

test('B day: 2 upper with supersets + rotation core + zone 2', () => {
  const plan = generatePlan(TUE);
  assert.equal(plan.kind, 'B');
  const ex = exercises(plan);
  assert.deepEqual(ex.map(e => e.slot), ['上肢 1', '上肢 2', '核心 1', '核心 2']);
  assert.ok(ex[0].superset && ex[1].superset);
  assert.equal(plan.cards.at(-1).type, 'steady');
});

test('recovery day includes shadow footwork only when not playing', () => {
  const noPlay = generatePlan(WED);
  assert.equal(noPlay.kind, 'recovery');
  assert.ok(noPlay.cards.some(c => c.id === 'shadow-footwork'));

  const playing = generatePlan(new Date(2026, 11, 17), { playDays: [3, 6] }); // 周四 → 恢复
  assert.equal(playing.kind, 'recovery');
  assert.ok(!playing.cards.some(c => c.id === 'shadow-footwork'));
});

test('rest and play days have no session cards', () => {
  assert.equal(generatePlan(SUN).isTrainingDay, false);
  const play = generatePlan(WED, { playDays: [3] });
  assert.equal(play.kind, 'play');
  assert.equal(play.isTrainingDay, false);
  assert.ok(play.nextTrainingDay);
});

test('progression: week 3 adds a set, week 4 deloads, intervals scale', () => {
  const base = exercises(generatePlan(MON))[0];
  const week3 = exercises(generatePlan(WEEK3_MON))[0];
  const deload = exercises(generatePlan(DELOAD_MON))[0];
  assert.equal(base.sets, 3);
  assert.equal(week3.sets, 4);
  assert.equal(deload.sets, 2);
  const rounds = d => generatePlan(d).cards.at(-1).rounds;
  assert.equal(rounds(MON), 8);
  assert.equal(rounds(WEEK3_MON), 12);
  assert.equal(rounds(DELOAD_MON), 6);
});

test('side plank for the first 2 weeks, then short-lever Copenhagen', () => {
  const lateral = d => exercises(generatePlan(d))[3].id;
  assert.equal(lateral(MON), 'side-plank');
  assert.equal(lateral(WEEK3_MON), 'copenhagen-plank-short');
});

test('variant swaps to alternates and back', () => {
  const ids = v => exercises(generatePlan(TUE, { variant: v })).map(e => e.id);
  assert.notDeepEqual(ids(0), ids(1));
  assert.deepEqual(ids(0), ids(2));
});

test('same day gives the same plan', () => {
  assert.deepEqual(
    generatePlan(MON).cards.map(c => c.id),
    generatePlan(MON).cards.map(c => c.id),
  );
});

test('no exercise needs a barbell or high-IAP lift', () => {
  const all = [MON, TUE, WED].flatMap(d => [0, 1].flatMap(v => exercises(generatePlan(d, { variant: v }))));
  const banned = ['barbell-squat', 'pull-ups', 'kettlebell-swing', 'burpee', 'laying-leg-raises'];
  all.forEach(e => assert.ok(!banned.includes(e.id), e.id));
});

test('interval phases: warmup, N work with N-1 easy between, cooldown', () => {
  const phases = buildIntervalPhases({ warmupSec: 120, workSec: 15, easySec: 30, rounds: 3, cooldownSec: 120 });
  assert.deepEqual(phases.map(p => p.kind), ['easy', 'work', 'easy', 'work', 'easy', 'work', 'easy']);
  assert.equal(phases.reduce((s, p) => s + p.sec, 0), 120 + 45 + 60 + 120);
});
