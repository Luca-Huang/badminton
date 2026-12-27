// 一周安排：由"打球日"按规则推出 A 日 / B 日 / 恢复日 / 休息日。
// 规则：
// 1. 打球前一天、后一天不做 A 日
// 2. 同类训练间隔至少 48 小时
// 3. 每周至少 1 天完全休息
// 4. 恢复日最多 1 天，可做可不做，其余空档都休息

export const DAY_TYPES = {
  A: { label: 'A 日', short: 'A', theme: '下肢 + 臀中肌 + 核心' },
  B: { label: 'B 日', short: 'B', theme: '上肢 + 核心' },
  recovery: { label: '恢复日', short: '恢', theme: '在家做 · 可选' },
  play: { label: '打球日', short: '球', theme: '今天打球' },
  rest: { label: '休息日', short: '休', theme: '完全休息' },
};

// 周一开始排（0=周日）
const WEEK_ORDER = [1, 2, 3, 4, 5, 6, 0];
const pos = day => WEEK_ORDER.indexOf(day);

function combinations(list, k) {
  if (k === 0) return [[]];
  if (list.length < k) return [];
  const [head, ...rest] = list;
  return [
    ...combinations(rest, k - 1).map(c => [head, ...c]),
    ...combinations(rest, k),
  ];
}

// 一周内循环的最小间隔天数（只有 1 天时视为 7）
function minGap(days) {
  if (days.length < 2) return 7;
  const p = days.map(pos).sort((a, b) => a - b);
  let gap = 7 - p[p.length - 1] + p[0];
  for (let i = 1; i < p.length; i++) gap = Math.min(gap, p[i] - p[i - 1]);
  return gap;
}

const prevDay = d => (d + 6) % 7;
const nextDay = d => (d + 1) % 7;

// 在 candidates 里挑 k 天：间隔 >= 2，先少踩"打球后一天"，再让间隔尽量大，最后取靠前的
function pickDays(candidates, k, playSet) {
  for (let n = Math.min(k, candidates.length); n > 0; n--) {
    const options = combinations(candidates, n)
      .filter(c => minGap(c) >= 2)
      .map(c => ({
        c,
        afterPlay: c.filter(d => playSet.has(prevDay(d))).length,
        gap: minGap(c),
      }));
    if (options.length === 0) continue;
    options.sort((x, y) => x.afterPlay - y.afterPlay || y.gap - x.gap);
    return options[0].c;
  }
  return [];
}

/**
 * @param {number[]} playDays 星期几打球（0=周日）
 * @returns {Record<number, keyof DAY_TYPES>}
 */
export function buildWeekSchedule(playDays = []) {
  const playSet = new Set(playDays);
  const schedule = {};
  playDays.forEach(d => { schedule[d] = 'play'; });

  const free = () => WEEK_ORDER.filter(d => !(d in schedule));

  // 打球 2 次及以上：A 日每周 1 次就够，打球本身在练腿
  const aCount = playDays.length >= 2 ? 1 : 2;
  const aCandidates = free().filter(d => !playSet.has(prevDay(d)) && !playSet.has(nextDay(d)));
  pickDays(aCandidates, aCount, playSet).forEach(d => { schedule[d] = 'A'; });

  pickDays(free(), 2, playSet).forEach(d => { schedule[d] = 'B'; });

  const left = free();
  if (left.length > 0) {
    const restDay = left.includes(0) ? 0 : left[left.length - 1];
    schedule[restDay] = 'rest';
  }
  const spare = free();
  spare.forEach((d, i) => { schedule[d] = i === spare.length - 1 ? 'recovery' : 'rest'; });
  return schedule;
}

export function dayTypeFor(date, playDays = []) {
  return buildWeekSchedule(playDays)[date.getDay()];
}

export function isTrainingType(type) {
  return type === 'A' || type === 'B' || type === 'recovery' || type === 'play';
}

/** 必须练的日子（恢复日可选，不算） */
export function isRequiredType(type) {
  return isTrainingType(type) && type !== 'recovery';
}

/** 从开始日期算第几周（从 0 起；没设开始日期或还没到，都按 0） */
export function weeksSinceStart(date, startDate) {
  if (!startDate) return 0;
  const d = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  const days = Math.round((d - startDate) / 86400000);
  return days < 0 ? 0 : Math.floor(days / 7);
}

/** 4 周周期中的第几周：0、1、2 递增，3 降载 */
export function getCyclePhase(date, startDate) {
  return weeksSinceStart(date, startDate) % 4;
}
