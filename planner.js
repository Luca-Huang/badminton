import { buildSessionCards, phaseFor } from './program.js';
import {
  DAY_TYPES,
  buildWeekSchedule,
  getCyclePhase,
  weeksSinceStart,
  isTrainingType,
} from './schedule.js';

/**
 * 生成指定日期的训练计划
 * @param {Date} date
 * @param {{ playDays?: number[], variant?: number, startDate?: Date|null }} options
 *   playDays：星期几打球（0=周日）；variant：换替代动作的次数；startDate：第 1 周第一天
 */
export function generatePlan(date, { playDays = [], variant = 0, startDate = null } = {}) {
  const schedule = buildWeekSchedule(playDays);
  const kind = schedule[date.getDay()];
  const phase = getCyclePhase(date, startDate);
  const weeksIn = weeksSinceStart(date, startDate);
  const base = {
    kind,
    date,
    dayLabel: DAY_TYPES[kind].label,
    theme: DAY_TYPES[kind].theme,
    phase,
    phaseLabel: phaseFor(weeksIn).label,
    schedule,
  };

  if (kind === 'play' || kind === 'rest') {
    return {
      ...base,
      isTrainingDay: false,
      cards: [],
      nextTrainingDay: findNextSessionDay(date, schedule),
    };
  }

  const cards = buildSessionCards(kind, { weeksIn, variant });
  return {
    ...base,
    isTrainingDay: true,
    cards,
    hasAlternates: kind === 'A',
    estimatedTotalMinutes: cards.reduce((sum, c) => sum + (c.minutes || 0), 0),
  };
}

function findNextSessionDay(date, schedule) {
  const d = new Date(date);
  for (let i = 1; i <= 7; i++) {
    d.setDate(d.getDate() + 1);
    const kind = schedule[d.getDay()];
    if (isTrainingType(kind) && kind !== 'play') {
      return { date: new Date(d), label: DAY_TYPES[kind].label };
    }
  }
  return null;
}

export function formatDate(date) {
  const weekDays = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'];
  return `${date.getMonth() + 1}月${date.getDate()}日 ${weekDays[date.getDay()]}`;
}

/** 间歇计时的各段：热身 → N × (全力 / 轻划) → 放松 */
export function buildIntervalPhases({ warmupSec, workSec, easySec, rounds, cooldownSec }) {
  const phases = [{ label: '热身轻划', sec: warmupSec, kind: 'easy' }];
  for (let i = 1; i <= rounds; i++) {
    phases.push({ label: `全力 ${i}/${rounds}`, sec: workSec, kind: 'work' });
    if (i < rounds) phases.push({ label: `轻划 ${i}/${rounds}`, sec: easySec, kind: 'easy' });
  }
  phases.push({ label: '放松轻划', sec: cooldownSec, kind: 'easy' });
  return phases;
}
