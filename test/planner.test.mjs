import test from 'node:test';
import assert from 'node:assert/strict';
import { generatePlan, buildIntervalPhases } from '../planner.js';

// 2026-12-14 起：周一 A，周二 B，周六恢复（可选），周三和周日休息（不打球时）
const MON = new Date(2026, 11, 14);
const TUE = new Date(2026, 11, 15);
const WED = new Date(2026, 11, 16);
const SAT = new Date(2026, 11, 19);
const SUN = new Date(2026, 11, 20);
const DELOAD_MON = new Date(2027, 0, 4);
const WEEK3_MON = new Date(2026, 11, 28);
const CYCLE2_WEEK3 = new Date(2027, 0, 25);
const startDate = MON;

const exercises = plan => plan.cards.filter(c => c.type === 'exercise');

test('A day: warmup, 2 lower + glute medius + 2 core, easy cardio', () => {
  const plan = generatePlan(MON);
  assert.equal(plan.kind, 'A');
  assert.equal(plan.cards[0].id, 'warmup');
  assert.deepEqual(exercises(plan).map(e => e.slot), ['下肢 1', '下肢 2', '臀中肌', '核心 1', '核心 2']);
  assert.equal(plan.cards.at(-1).id, 'zone2');
  assert.equal(plan.cards.at(-1).type, 'steady');
  assert.ok(plan.estimatedTotalMinutes >= 40 && plan.estimatedTotalMinutes <= 65, `${plan.estimatedTotalMinutes} min`);
});

test('B day: 2 upper + core + zone 2', () => {
  const plan = generatePlan(TUE);
  assert.equal(plan.kind, 'B');
  const ex = exercises(plan);
  assert.deepEqual(ex.map(e => e.slot), ['上肢 1', '上肢 2', '核心 1', '核心 2']);
  assert.equal(plan.cards.at(-1).type, 'steady');
});

test('recovery day trains the glute medius and has no footwork drills', () => {
  for (const opts of [{}, { playDays: [3, 6] }]) {
    const plan = generatePlan(opts.playDays ? new Date(2026, 11, 17) : SAT, opts);
    assert.equal(plan.kind, 'recovery');
    assert.ok(!plan.cards.some(c => c.id === 'shadow-footwork'));
    assert.ok(plan.cards.find(c => c.id === 'pelvic-core').steps.some(x => x.name.includes('侧卧抬腿')));
  }
});

test('rest and play days have no session cards', () => {
  assert.equal(generatePlan(SUN).isTrainingDay, false);
  const play = generatePlan(WED, { playDays: [3] });
  assert.equal(play.kind, 'play');
  assert.equal(play.isTrainingDay, false);
  assert.ok(play.nextTrainingDay);
});

test('progression: starts at 2 sets, builds up, deloads in week 4', () => {
  const sets = d => exercises(generatePlan(d, { startDate }))[0].sets;
  assert.deepEqual([MON, WEEK3_MON, DELOAD_MON, CYCLE2_WEEK3].map(sets), [2, 3, 2, 4]);
});

test('without a start date every day shows week 1', () => {
  assert.equal(generatePlan(CYCLE2_WEEK3).phaseLabel, generatePlan(MON, { startDate }).phaseLabel);
});

test('low-impact version holds in every week and variant', () => {
  for (const d of [MON, TUE, WEEK3_MON, CYCLE2_WEEK3]) for (const variant of [0, 1]) {
    const plan = generatePlan(d, { startDate, variant });
    const ids = plan.cards.map(c => c.id);
    ['copenhagen-plank-short', 'goblet-lateral-lunge', 'cable-wood-chopper', 'cable-pallof-press', 'one-arm-dumbbell-row', 'rower-intervals', 'rower-easy'].forEach(id => assert.ok(!ids.includes(id), id));
    ['滑冰跳', '垫步', '侧弓步', '弓步转体'].forEach(w => assert.ok(!plan.cards[0].steps.some(s => s.name.includes(w)), w));
    if (plan.kind === 'A') assert.ok(ids.includes('side-lying-hip-abduction'));
  }
});

test('loaded moves progress by response, never by week', () => {
  const rules = {
    'bulgarian-split-squat': /大腿最低到水平.*不痛.*才加.*退回/,
    'step-up': /大腿最低到水平.*不痛.*才加.*退回/,
    'single-leg-rdl': /不痛.*才加.*退回/,
    'g4-single-arm-pulldown': /右手从最轻.*会痛就停/,
    'seated-single-arm-press-left': /不跟着每周加.*会痛就停/,
  };
  const seen = new Set();
  for (let week = 0; week < 8; week++) for (const base of [MON, TUE]) for (const variant of [0, 1]) {
    const d = new Date(base.getFullYear(), base.getMonth(), base.getDate() + week * 7);
    exercises(generatePlan(d, { startDate, variant })).filter(e => rules[e.id]).forEach(e => {
      seen.add(e.id);
      assert.match(e.note, rules[e.id], e.id);
      assert.equal(e.cue, undefined, e.id);
    });
  }
  assert.deepEqual([...seen].sort(), Object.keys(rules).sort());
});

test('each session has 4-5 strength moves, all counted moves use 8-10 reps', () => {
  for (const d of [MON, TUE]) for (const variant of [0, 1]) {
    const ex = exercises(generatePlan(d, { variant }));
    const count = ex.length + ex.filter(e => e.superset).length;
    assert.ok(count >= 4 && count <= 5, `${count} moves`);
    ex.filter(e => !e.reps.includes('秒')).forEach(e => assert.match(e.reps, /^8–10 次/, e.name));
  }
});

test('right hand only does the light pulldown', () => {
  for (const d of [MON, TUE, SAT, CYCLE2_WEEK3]) for (const variant of [0, 1]) {
    const plan = generatePlan(d, { startDate, variant });
    exercises(plan).filter(e => e.slot.startsWith('上肢') && e.id !== 'g4-single-arm-pulldown').forEach(e => assert.match(e.reps, /只练左手/, e.id));
    exercises(plan).filter(e => /哑铃/.test(e.equipment) && !e.slot.startsWith('上肢')).forEach(e => assert.match(e.equipment, /左手/, e.id));
    assert.ok(!JSON.stringify(plan.cards).includes('划船机'));
  }
});

test('variant swaps to alternates and back', () => {
  const ids = v => exercises(generatePlan(MON, { variant: v })).map(e => e.id);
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
  const all = [MON, TUE, SAT].flatMap(d => [0, 1].flatMap(v => exercises(generatePlan(d, { variant: v }))));
  const banned = ['barbell-squat', 'pull-ups', 'kettlebell-swing', 'burpee', 'laying-leg-raises'];
  all.forEach(e => assert.ok(!banned.includes(e.id), e.id));
});

test('interval phases: warmup, N work with N-1 easy between, cooldown', () => {
  const phases = buildIntervalPhases({ warmupSec: 120, workSec: 15, easySec: 30, rounds: 3, cooldownSec: 120 });
  assert.deepEqual(phases.map(p => p.kind), ['easy', 'work', 'easy', 'work', 'easy', 'work', 'easy']);
  assert.equal(phases.reduce((s, p) => s + p.sec, 0), 120 + 45 + 60 + 120);
});
