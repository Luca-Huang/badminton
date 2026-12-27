import { generatePlan, formatDate, buildIntervalPhases } from './planner.js';
import { PLAY_WARMUP, PLAY_COOLDOWN, buildSessionCards } from './program.js';
import { DAY_TYPES, buildWeekSchedule, isTrainingType, isRequiredType } from './schedule.js';
import { normalizeExerciseText } from './exercise-text.js';
import { getVideoSlots, getPrimaryVideoSlot, hasVideoContent } from './video-presenter.js';
import { SELF_TESTS, interpret, countDone, findPrevious, exportText } from './self-test.js';

// ── 状态 ────────────────────────────────────────────────
const STORAGE_KEY = 'badminton-pwa-v1';
const WEEK_ORDER = [1, 2, 3, 4, 5, 6, 0];
const WEEK_NAMES = ['日', '一', '二', '三', '四', '五', '六'];

let currentPlan   = null;
let currentIndex  = 0;          // 当前显示的卡片索引
let variant       = 0;          // 换替代动作的次数
let doneSet       = new Set();  // 已完成的卡片索引

// 普通倒计时（组间休息、低强度有氧）
let timerInterval = null;
let timerSec      = 0;
let timerRunning  = false;
let timerCardIdx  = null;

// 划船机间歇
const iv = { cardIdx: null, phases: [], phaseIdx: 0, remaining: 0, running: false, handle: null };

// ── 入口 ────────────────────────────────────────────────
init();

function init() {
  refreshPlan();
  render();
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  }
}

function getPlayDays() {
  const days = loadData().settings?.playDays;
  return Array.isArray(days) ? days : [];
}

function parseDate(text) {
  const m = text?.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  return m ? new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3])) : null;
}

// 预览别的日子：?date=2026-12-14
function today() {
  return parseDate(new URLSearchParams(location.search).get('date')) || new Date();
}

/** 第 1 周的第一天；没设过返回 null */
function getStartDate() {
  return parseDate(loadData().settings?.startDate);
}

function saveStartDate(text) {
  const d = loadData();
  d.settings = d.settings || {};
  d.settings.startDate = text;
  saveData(d);
}

function refreshPlan() {
  currentPlan = generatePlan(today(), { playDays: getPlayDays(), variant, startDate: getStartDate() });
}

// ── 主渲染 ───────────────────────────────────────────────
function render() {
  const app = document.getElementById('app');
  app.innerHTML = currentPlan.isTrainingDay ? renderTrainingDay() : renderOffDay();
  attachEvents();
  if (currentPlan.isTrainingDay) showCard(currentIndex);
}

function renderWeekStrip() {
  const today = currentPlan.date.getDay();
  return `<div class="week-strip">${WEEK_ORDER.map(d => {
    const kind = currentPlan.schedule[d];
    return `<div class="week-day kind-${kind} ${d === today ? 'today' : ''}">
      <span>${WEEK_NAMES[d]}</span><b>${DAY_TYPES[kind].short}</b></div>`;
  }).join('')}</div>`;
}

function renderNavBar() {
  return `<div class="nav-bar">
    <button class="self-test-link" id="btn-overview">📋 计划</button>
    <button class="settings-icon" id="btn-self-test" aria-label="身体自测">📏</button>
    <button class="settings-icon" id="btn-settings" aria-label="设置">⚙️</button>
  </div>`;
}

function nextMonday(date) {
  const d = new Date(date);
  d.setDate(d.getDate() + ((8 - d.getDay()) % 7 || 7));
  return d;
}

function renderStartBox() {
  const start = getStartDate();
  if (start && start <= today()) return '';
  if (start) return `<div class="start-box"><p>${formatDate(start)}开始第 1 周。日期可以在设置里改。</p></div>`;
  const monday = nextMonday(today());
  return `
    <div class="start-box">
      <p>计划还没开始，先按第 1 周的量显示。</p>
      <div class="start-actions">
        ${today().getDay() === 1 ? '' : `<button data-start="${dateKey(monday)}">${formatDate(monday)}开始</button>`}
        <button data-start="${dateKey(today())}">今天开始</button>
      </div>
    </div>`;
}

function renderOffDay() {
  const { kind, nextTrainingDay: next } = currentPlan;
  const isPlay = kind === 'play';
  const done = isCompleted(currentPlan.date);
  const body = isPlay
    ? `<div class="rest-icon">🏸</div>
       <h2>今天打球</h2>
       <p>打球就是今天的训练，健身房不加练。</p>
       <div class="play-section"><h3>🔥 上场前热身</h3><div class="step-list">${PLAY_WARMUP.map(renderStepRow).join('')}</div></div>
       <div class="play-section"><h3>🧘 打完后拉伸</h3><div class="step-list">${PLAY_COOLDOWN.map(renderStepRow).join('')}</div></div>
       <button class="complete-btn ${done ? 'done' : ''}" id="btn-play-done">${done ? '✓ 已打卡' : '打完了，打卡'}</button>`
    : `<div class="rest-icon">😴</div>
       <h2>今天完全休息</h2>
       <p>肌肉在恢复中变强。想动的话散步就好。</p>`;
  return `
    ${renderNavBar()}
    <div class="header" style="border:none">
      <div class="date">${formatDate(currentPlan.date)}</div>
      <div class="theme">${currentPlan.dayLabel}</div>
      ${renderWeekStrip()}
      ${renderStartBox()}
    </div>
    <div class="rest-day">
      ${body}
      ${next ? `<p class="next">下次训练：${formatDate(next.date)} · ${next.label}</p>` : ''}
    </div>`;
}

function dotLabel(card) {
  if (card.type === 'exercise') return card.slot[0] + card.slot.slice(-1);
  return { warmup: '热', 'foam-roll': '轴', 'pelvic-core': '核', 'shadow-footwork': '步', 'rower-intervals': '间', 'rower-easy': '划', zone2: '氧' }[card.id] || '•';
}

function renderTrainingDay() {
  const { cards } = currentPlan;
  const dots = cards.map((card, idx) =>
    `<div class="progress-dot ${currentIndex === idx ? 'active' : ''} ${doneSet.has(idx) ? 'done' : ''}" data-idx="${idx}">${dotLabel(card)}</div>`
  ).join('');

  return `
    ${renderNavBar()}
    <div class="header">
      <div class="date">${formatDate(currentPlan.date)} &nbsp;🔥 ${getStreak()} 天</div>
      <div class="theme">${currentPlan.dayLabel} · ${currentPlan.theme}</div>
      <div class="meta-row">
        <span>${currentPlan.phaseLabel} · 约${currentPlan.estimatedTotalMinutes}分钟</span>
        ${currentPlan.hasAlternates ? `<button class="refresh-btn" id="btn-refresh">🔄 ${variant % 2 ? '换回主动作' : '换替代动作'}</button>` : ''}
      </div>
      <div class="safety-note">发力时呼气，全程不憋气；单侧动作先做左边</div>
    </div>
    <div class="week-wrap">${renderWeekStrip()}${renderStartBox()}</div>
    <div class="cards-container">
      ${cards.map((card, idx) => renderCard(card, idx, cards.length)).join('')}
    </div>
    <div class="progress-bar">${dots}</div>`;
}

// ── 卡片渲染 ─────────────────────────────────────────────
function renderCard(card, idx, total) {
  switch (card.type) {
    case 'exercise': return renderExerciseCard(card, idx, total);
    case 'interval': return renderIntervalCard(card, idx, total);
    case 'steady':   return renderSteadyCard(card, idx, total);
    default:         return renderStepsCard(card, idx, total);
  }
}

function completeButton(idx, total, label) {
  const done = doneSet.has(idx);
  const text = idx === total - 1 ? '完成今天训练 ✓' : `${label} →`;
  return `<button class="complete-btn ${done ? 'done' : ''}" data-complete="${idx}">${done ? '✓ 已完成' : text}</button>`;
}

function cardCounter(idx, total) {
  return `<div class="card-counter">${idx + 1} / ${total}</div>`;
}

function renderStepsCard(card, idx, total) {
  return `
    <div class="card simple-card" data-idx="${idx}">
      <div class="simple-card-header">
        <div>${cardCounter(idx, total)}<h2>${card.icon} ${card.title}</h2></div>
        <div class="duration">约 ${card.minutes} 分钟</div>
      </div>
      <div class="simple-card-body open">
        ${card.intro ? `<p class="card-intro">${card.intro}</p>` : ''}
        <div class="step-list">${card.steps.map(renderStepRow).join('')}</div>
      </div>
      ${completeButton(idx, total, '完成')}
    </div>`;
}

function renderStepRow(step) {
  const slot = getPrimaryVideoSlot(step);
  const videoHtml = slot
    ? `<div class="step-videos">${renderVideoSlot({ ...slot, key: `${step.name}-${slot.key}` }, step.name)}</div>`
    : '';
  return `
    <div class="step-row ${slot ? '' : 'no-video'}">
      <div class="step-info">
        <div class="step-name">${step.name}</div>
        <div class="step-duration">${step.duration}</div>
      </div>
      ${videoHtml}
    </div>`;
}

function renderTimer(idx, totalSec, label) {
  const isCurrent = timerCardIdx === idx;
  const sec = isCurrent ? timerSec : totalSec;
  const cls = isCurrent && timerRunning ? 'running' : (isCurrent && sec === 0 ? 'done' : '');
  return `
    <div class="timer-section">
      <div>
        <div class="timer-label">${label}</div>
        <div class="timer-display ${cls}" id="timer-${idx}">${mmss(sec)}</div>
      </div>
      <div class="timer-controls">
        <button class="timer-btn ${isCurrent && timerRunning ? 'pause' : 'start'}" data-timer="${idx}" data-rest="${totalSec}">
          ${isCurrent && timerRunning ? '⏸ 暂停' : '▶ 开始'}
        </button>
        <button class="timer-btn reset" data-reset="${idx}" data-rest="${totalSec}">↺ 重置</button>
      </div>
    </div>`;
}

function renderExerciseCard(ex, idx, total) {
  const slots = getVideoSlots(ex);
  const text = normalizeExerciseText(ex);
  const videoHtml = hasVideoContent(ex)
    ? `<div class="video-box">${slots.map(slot => renderVideoSlot(slot, ex.name)).join('')}</div>
       ${ex.videoNote ? `<div class="video-note">${ex.videoNote}</div>` : ''}`
    : `<div class="video-placeholder"><div class="icon">🏋️</div><div>暂无视频演示，请按下方要领做</div></div>`;

  const notes = [ex.cue && `本周：${ex.cue}`, ex.note].filter(Boolean);
  const superset = ex.superset
    ? `<div class="reason-box superset">
        <div class="reason-title">组间穿插（利用休息时间，不额外占时）</div>
        <div class="reason-text"><b>${ex.superset.name}</b> · ${ex.superset.reps}</div>
        <div class="reason-sub">${ex.superset.note}</div>
      </div>`
    : '';

  return `
    <div class="card" data-idx="${idx}">
      <div class="card-header">
        <div>
          ${cardCounter(idx, total)}
          <div class="role-chip">${ex.slot}</div>
          <h2>${ex.name}</h2>
          <div class="equipment">${ex.equipment}</div>
          <div class="why">${ex.why}</div>
        </div>
      </div>
      ${videoHtml}
      <div class="exercise-meta">
        <div class="meta-chip">${ex.sets}组<span>组数</span></div>
        <div class="meta-chip">${ex.reps}<span>次数/时间</span></div>
        <div class="meta-chip">${ex.rest}秒<span>组间休息</span></div>
      </div>
      ${notes.length ? `<div class="reason-box"><div class="reason-text">${notes.join('<br>')}</div></div>` : ''}
      ${superset}
      ${renderTimer(idx, ex.rest, '组间休息')}
      <div class="tips-section">
        <h3>动作要领</h3>
        <ul class="tips-list">${text.tips.map(t => `<li>${t}</li>`).join('')}</ul>
        <h3 style="margin-top:10px">常见错误</h3>
        <ul class="tips-list mistakes">${text.mistakes.map(m => `<li>${m}</li>`).join('')}</ul>
      </div>
      ${completeButton(idx, total, `完成${ex.slot}`)}
    </div>`;
}

function renderIntervalCard(card, idx, total) {
  const active = iv.cardIdx === idx;
  const phases = active ? iv.phases : buildIntervalPhases(card);
  const phase = phases[active ? iv.phaseIdx : 0];
  const remaining = active ? iv.remaining : phase.sec;
  return `
    <div class="card" data-idx="${idx}">
      <div class="card-header">
        <div>
          ${cardCounter(idx, total)}
          <div class="role-chip">有氧</div>
          <h2>${card.icon} ${card.title}</h2>
          <div class="why">${card.why}</div>
        </div>
      </div>
      <div class="exercise-meta">
        <div class="meta-chip">${card.rounds}轮<span>回合</span></div>
        <div class="meta-chip">${card.workSec}秒<span>全力</span></div>
        <div class="meta-chip">${card.easySec}秒<span>轻划</span></div>
      </div>
      <div class="interval-box">
        <div class="interval-phase phase-${phase.kind}" id="iv-phase">${phase.label}</div>
        <div class="timer-display ${active && iv.running ? 'running' : ''}" id="iv-time">${mmss(remaining)}</div>
        <div class="interval-sub" id="iv-sub">前后各 ${card.warmupSec / 60} 分钟轻划；换段时会响提示音</div>
        <div class="timer-controls row">
          <button class="timer-btn ${active && iv.running ? 'pause' : 'start'}" id="iv-toggle" data-iv="${idx}">${active && iv.running ? '⏸ 暂停' : '▶ 开始'}</button>
          <button class="timer-btn reset" id="iv-reset" data-iv="${idx}">↺ 重置</button>
        </div>
      </div>
      <div class="tips-section">
        <h3>动作要领</h3>
        <ul class="tips-list">${card.tips.map(t => `<li>${t}</li>`).join('')}</ul>
      </div>
      ${completeButton(idx, total, '完成间歇')}
    </div>`;
}

function renderSteadyCard(card, idx, total) {
  return `
    <div class="card" data-idx="${idx}">
      <div class="card-header">
        <div>
          ${cardCounter(idx, total)}
          <div class="role-chip">有氧</div>
          <h2>${card.icon} ${card.title}</h2>
          <div class="equipment">${card.options}</div>
          <div class="why">${card.why}</div>
        </div>
      </div>
      ${renderTimer(idx, card.minutes * 60, '计时')}
      <div class="tips-section">
        <h3>要点</h3>
        <ul class="tips-list">${card.tips.map(t => `<li>${t}</li>`).join('')}</ul>
      </div>
      ${completeButton(idx, total, '完成有氧')}
    </div>`;
}

function renderVideoSlot(slot, exerciseName) {
  const posterAttr = slot.fallbackImage ? ` poster="${slot.fallbackImage}"` : '';
  return `
    <div class="video-frame" data-video-frame="${slot.key}">
      <div class="video-skeleton"><div class="pulse"></div><span>${slot.label} 加载中</span></div>
      <video autoplay loop muted playsinline preload="metadata"${posterAttr} data-video>
        <source src="${slot.src}" type="video/mp4">
      </video>
      <div class="video-fallback">
        <div class="icon">⚠️</div>
        <div>${slot.label}视频加载失败</div>
        <div class="hint">请参考下方动作要领：${exerciseName}</div>
      </div>
    </div>`;
}

// ── 卡片切换 ─────────────────────────────────────────────
function showCard(idx) {
  const total = currentPlan.cards.length;
  idx = Math.max(0, Math.min(idx, total - 1));
  currentIndex = idx;
  document.querySelectorAll('.card').forEach(el => {
    el.classList.toggle('active', Number(el.dataset.idx) === idx);
  });
  document.querySelectorAll('.progress-dot').forEach(el => {
    const i = Number(el.dataset.idx);
    el.classList.toggle('active', i === idx);
    el.classList.toggle('done', doneSet.has(i) && i !== idx);
  });
  window.scrollTo({ top: 0 });
}

// ── 事件绑定 ─────────────────────────────────────────────
function attachEvents() {
  bindVideoState();
  document.getElementById('btn-settings')?.addEventListener('click', renderSettings);
  document.getElementById('btn-self-test')?.addEventListener('click', renderSelfTest);
  document.getElementById('btn-overview')?.addEventListener('click', renderOverview);
  document.querySelectorAll('[data-start]').forEach(btn => {
    btn.addEventListener('click', () => {
      saveStartDate(btn.dataset.start);
      refreshPlan();
      render();
    });
  });

  document.getElementById('btn-play-done')?.addEventListener('click', () => {
    markComplete(today());
    render();
  });

  document.getElementById('btn-refresh')?.addEventListener('click', () => {
    variant++;
    stopTimer();
    stopInterval(true);
    refreshPlan();
    render();
  });

  document.querySelectorAll('.progress-dot').forEach(el => {
    el.addEventListener('click', () => showCard(Number(el.dataset.idx)));
  });

  document.querySelectorAll('[data-complete]').forEach(btn => {
    btn.addEventListener('click', () => {
      const idx = Number(btn.dataset.complete);
      doneSet.add(idx);
      btn.textContent = '✓ 已完成';
      btn.classList.add('done');
      const total = currentPlan.cards.length;
      if (idx + 1 < total) setTimeout(() => showCard(idx + 1), 400);
      if (doneSet.size === total) {
        markComplete(today());
        setTimeout(showCompleteOverlay, 600);
      }
    });
  });

  document.querySelectorAll('[data-timer]').forEach(btn => {
    btn.addEventListener('click', () => toggleTimer(Number(btn.dataset.timer), Number(btn.dataset.rest)));
  });
  document.querySelectorAll('[data-reset]').forEach(btn => {
    btn.addEventListener('click', () => resetTimer(Number(btn.dataset.reset), Number(btn.dataset.rest)));
  });

  document.getElementById('iv-toggle')?.addEventListener('click', e => toggleInterval(Number(e.currentTarget.dataset.iv)));
  document.getElementById('iv-reset')?.addEventListener('click', () => {
    stopInterval(true);
    updateIntervalUI();
  });

  initSwipe();
}

function bindVideoState() {
  document.querySelectorAll('[data-video-frame]').forEach(frame => {
    const video = frame.querySelector('video');
    if (!video) return;
    const markReady = () => { frame.classList.remove('error'); frame.classList.add('ready'); };
    const markError = () => { frame.classList.remove('ready'); frame.classList.add('error'); };
    video.addEventListener('loadeddata', markReady, { once: true });
    video.addEventListener('canplay', markReady, { once: true });
    video.addEventListener('error', markError, { once: true });
    if (!video.querySelector('source')?.src) markError();
  });
}

// ── 普通倒计时 ───────────────────────────────────────────
function mmss(sec) {
  return `${String(Math.floor(sec / 60)).padStart(2, '0')}:${String(sec % 60).padStart(2, '0')}`;
}

function toggleTimer(cardIdx, totalSec) {
  if (timerCardIdx === cardIdx && timerRunning) {
    stopTimer();
  } else {
    if (timerCardIdx !== cardIdx || timerSec === 0) {
      stopTimer();
      timerSec = totalSec;
      timerCardIdx = cardIdx;
    }
    stopInterval(false);
    timerRunning = true;
    timerInterval = setInterval(() => {
      timerSec--;
      if (timerSec <= 0) {
        timerSec = 0;
        stopTimer();
        playBeep(880);
      }
      updateTimerUI(cardIdx);
    }, 1000);
  }
  updateTimerUI(cardIdx);
}

function stopTimer() {
  clearInterval(timerInterval);
  timerRunning = false;
}

function resetTimer(cardIdx, totalSec) {
  stopTimer();
  timerSec = totalSec;
  timerCardIdx = cardIdx;
  updateTimerUI(cardIdx);
}

function updateTimerUI(cardIdx) {
  const el = document.getElementById(`timer-${cardIdx}`);
  const btn = document.querySelector(`[data-timer="${cardIdx}"]`);
  if (!el) return;
  el.textContent = mmss(timerSec);
  el.className = `timer-display${timerRunning ? ' running' : timerSec === 0 ? ' done' : ''}`;
  if (btn) {
    btn.textContent = timerRunning ? '⏸ 暂停' : '▶ 开始';
    btn.className = `timer-btn ${timerRunning ? 'pause' : 'start'}`;
  }
}

// ── 划船机间歇 ───────────────────────────────────────────
function toggleInterval(cardIdx) {
  if (iv.running) {
    stopInterval(false);
    updateIntervalUI();
    return;
  }
  const finished = iv.phaseIdx === iv.phases.length - 1 && iv.remaining === 0;
  if (iv.cardIdx !== cardIdx || iv.phases.length === 0 || finished) {
    iv.cardIdx = cardIdx;
    iv.phases = buildIntervalPhases(currentPlan.cards[cardIdx]);
    iv.phaseIdx = 0;
    iv.remaining = iv.phases[0].sec;
  }
  stopTimer();
  iv.running = true;
  iv.handle = setInterval(tickInterval, 1000);
  updateIntervalUI();
}

function tickInterval() {
  iv.remaining--;
  if (iv.remaining <= 0) {
    iv.phaseIdx++;
    if (iv.phaseIdx >= iv.phases.length) {
      iv.phaseIdx = iv.phases.length - 1;
      iv.remaining = 0;
      stopInterval(false);
      playBeep(660, 3);
      updateIntervalUI(true);
      return;
    }
    iv.remaining = iv.phases[iv.phaseIdx].sec;
    const work = iv.phases[iv.phaseIdx].kind === 'work';
    playBeep(work ? 1046 : 523, work ? 2 : 1);
  }
  updateIntervalUI();
}

function stopInterval(reset) {
  clearInterval(iv.handle);
  iv.running = false;
  if (reset) {
    iv.phases = [];
    iv.phaseIdx = 0;
    iv.remaining = 0;
  }
}

function updateIntervalUI(finished = false) {
  const phaseEl = document.getElementById('iv-phase');
  const timeEl = document.getElementById('iv-time');
  const btn = document.getElementById('iv-toggle');
  const sub = document.getElementById('iv-sub');
  if (!phaseEl || !timeEl) return;
  const card = currentPlan.cards.find(c => c.type === 'interval');
  const phases = iv.phases.length ? iv.phases : buildIntervalPhases(card);
  const phase = phases[iv.phases.length ? iv.phaseIdx : 0];
  const remaining = iv.phases.length ? iv.remaining : phase.sec;
  phaseEl.textContent = finished ? '完成 🎉' : phase.label;
  phaseEl.className = `interval-phase phase-${finished ? 'done' : phase.kind}`;
  timeEl.textContent = mmss(remaining);
  timeEl.className = `timer-display${iv.running ? ' running' : ''}`;
  if (sub && iv.phases.length) {
    const next = phases[iv.phaseIdx + 1];
    sub.textContent = finished ? '间歇结束，记得把划船机放回原位' : (next ? `下一段：${next.label}` : '最后一段');
  }
  if (btn) {
    btn.textContent = iv.running ? '⏸ 暂停' : (iv.phases.length && !finished ? '▶ 继续' : '▶ 开始');
    btn.className = `timer-btn ${iv.running ? 'pause' : 'start'}`;
  }
}

let audioCtx = null;
function playBeep(freq = 880, times = 1) {
  try {
    audioCtx = audioCtx || new AudioContext();
    for (let i = 0; i < times; i++) {
      const t = audioCtx.currentTime + i * 0.25;
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(0.4, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.2);
      osc.start(t);
      osc.stop(t + 0.2);
    }
  } catch {}
}

// ── 滑动手势 ─────────────────────────────────────────────
function initSwipe() {
  const container = document.querySelector('.cards-container');
  if (!container) return;
  let sx = 0, sy = 0;
  container.addEventListener('touchstart', e => {
    sx = e.touches[0].clientX;
    sy = e.touches[0].clientY;
  }, { passive: true });
  container.addEventListener('touchend', e => {
    const dx = e.changedTouches[0].clientX - sx;
    const dy = e.changedTouches[0].clientY - sy;
    if (Math.abs(dx) > Math.abs(dy) && Math.abs(dx) > 48) {
      showCard(dx < 0 ? currentIndex + 1 : currentIndex - 1);
    }
  }, { passive: true });
}

// ── 完成弹窗 ─────────────────────────────────────────────
function showCompleteOverlay() {
  const overlay = document.createElement('div');
  overlay.className = 'complete-overlay';
  overlay.innerHTML = `
    <div class="emoji">🏸</div>
    <h2>训练完成！</h2>
    <p>连续打卡 ${getStreak()} 天，继续保持！</p>
    <button id="btn-close-overlay">关闭</button>`;
  document.body.appendChild(overlay);
  document.getElementById('btn-close-overlay').addEventListener('click', () => overlay.remove());
}

// ── 自测页 ───────────────────────────────────────────────
function renderSelfTest() {
  stopTimer();
  stopInterval(false);
  const day = dateKey(today());
  const records = loadData().selfTests || {};
  const record = records[day] || {};
  const groups = [...new Set(SELF_TESTS.map(t => t.group))];

  document.getElementById('app').innerHTML = `
    <div class="settings-page self-test-page">
      <button class="back-btn" id="btn-back">← 返回训练</button>
      <h1>📏 身体自测</h1>
      <p class="card-intro">约 10 分钟，最好在热身前做，带一把软尺。填了就自动保存，不用一次做完。</p>
      <div class="reason-box self-test-warning">
        <div class="reason-text">一侧小腿突然肿胀、疼痛或发热，不要自测，尽快就医。</div>
      </div>
      ${groups.map(g => `
        <h2 class="self-test-group">${g}</h2>
        ${SELF_TESTS.filter(t => t.group === g).map(t => renderSelfTestItem(t, record[t.id], findPrevious(records, day, t))).join('')}`).join('')}
      <div class="self-test-footer">
        <div id="self-test-progress">${selfTestProgress(record)}</div>
        <button class="complete-btn" id="btn-copy-tests">复制全部记录</button>
        <textarea id="self-test-export" readonly hidden aria-label="自测记录"></textarea>
        <div class="settings-hint">记录只存在这台设备的浏览器里，清除网站数据会一起删掉。结果只作参考，不能代替医生诊断。</div>
      </div>
    </div>`;
  window.scrollTo({ top: 0 });

  document.getElementById('btn-back').addEventListener('click', render);
  document.querySelectorAll('[data-test-input]').forEach(input => {
    input.addEventListener('input', () => saveSelfTest(input.dataset.testInput, input.dataset.field, input.value));
  });
  document.querySelectorAll('[data-test-option]').forEach(btn => {
    btn.addEventListener('click', () => {
      const { testOption: id, field, value } = btn.dataset;
      const selected = btn.getAttribute('aria-pressed') !== 'true'; // 再点一次取消
      document.querySelectorAll(`[data-test-option="${id}"][data-field="${field}"]`).forEach(el => {
        el.setAttribute('aria-pressed', String(el === btn && selected));
      });
      saveSelfTest(id, field, selected ? value : '');
    });
  });
  document.getElementById('btn-copy-tests').addEventListener('click', copySelfTests);
}

function selfTestProgress(record) {
  return `今天已记录 ${countDone(record)} / ${SELF_TESTS.length} 项`;
}

function renderSelfTestItem(test, values = {}, previous) {
  const fields = test.fields.map(f => f.options
    ? `<div class="self-test-field">
        ${f.label ? `<div class="reason-title">${f.label}</div>` : ''}
        <div class="self-test-options" role="group" aria-label="${f.label || test.title}">
          ${f.options.map(([value, label]) =>
            `<button data-test-option="${test.id}" data-field="${f.key}" data-value="${value}" aria-pressed="${values[f.key] === value}">${label}</button>`).join('')}
        </div>
      </div>`
    : `<label class="self-test-number">${f.label}
        <input type="number" inputmode="decimal" step="0.1" min="0" data-test-input="${test.id}" data-field="${f.key}" value="${Number(values[f.key]) || ''}">
        ${f.unit}</label>`).join('');
  return `
    <section class="self-test-item">
      <h3>${test.title}</h3>
      <ol>${test.steps.map(s => `<li>${s}</li>`).join('')}</ol>
      <div class="self-test-fields">${fields}</div>
      <div class="self-test-result" id="self-test-result-${test.id}" aria-live="polite">${interpret(test.id, values)}</div>
      ${previous ? `<div class="reason-sub">上次（${previous.date}）：${previous.text}</div>` : ''}
    </section>`;
}

function saveSelfTest(id, field, value) {
  const day = dateKey(today());
  const data = loadData();
  data.selfTests = data.selfTests || {};
  const record = data.selfTests[day] = data.selfTests[day] || {};
  record[id] = { ...record[id], [field]: value };
  saveData(data);
  document.getElementById(`self-test-result-${id}`).textContent = interpret(id, record[id]);
  document.getElementById('self-test-progress').textContent = selfTestProgress(record);
}

async function copySelfTests() {
  const btn = document.getElementById('btn-copy-tests');
  const text = exportText(loadData().selfTests);
  let label = '还没有记录';
  if (text) {
    try {
      await navigator.clipboard.writeText(text);
      label = '✓ 已复制';
    } catch {
      // 浏览器不允许写剪贴板时，显示文字让用户手动复制
      const box = document.getElementById('self-test-export');
      box.hidden = false;
      box.value = text;
      box.select();
      label = '请长按下方文字复制';
    }
  }
  btn.textContent = label;
  setTimeout(() => { btn.textContent = '复制全部记录'; }, 2000);
}

// ── 计划总览（只浏览，不打卡） ─────────────────────────────
const overview = { kind: 'A', week: 0, alt: 0 };
const OVERVIEW_KINDS = [['A', 'A 日 下肢'], ['B', 'B 日 上肢'], ['recovery', '恢复日 在家']];

function renderOverview() {
  stopTimer();
  stopInterval(false);
  const { kind, week, alt } = overview;
  const cards = buildSessionCards(kind, { weeksIn: week, variant: alt });
  const schedule = buildWeekSchedule(getPlayDays());
  const count = Object.values(schedule).filter(isRequiredType).length;
  const optional = Object.values(schedule).includes('recovery');
  const minutes = cards.reduce((sum, c) => sum + c.minutes, 0);
  const moves = cards.reduce((n, c) => n + (c.type === 'exercise' ? (c.superset ? 2 : 1) : 0), 0);
  const chip = (attr, value, label, on) => `<button ${attr}="${value}" aria-pressed="${on}">${label}</button>`;

  document.getElementById('app').innerHTML = `
    <div class="settings-page overview-page">
      <button class="back-btn" id="btn-back">← 返回今天</button>
      <h1>📋 计划总览</h1>
      <p class="card-intro">每周 ${count} 次${optional ? '，体力好再加 1 次在家恢复' : ''}。这里只看内容，不会打卡。</p>
      ${renderSchedulePreview(getPlayDays())}
      <div class="self-test-options overview-tabs" role="group" aria-label="训练日">
        ${OVERVIEW_KINDS.map(([k, label]) => chip('data-ov-kind', k, label, k === kind)).join('')}
      </div>
      ${kind === 'recovery' ? '' : `
        <div class="self-test-options overview-tabs small" role="group" aria-label="第几周">
          ${[0, 1, 2, 3].map(w => chip('data-ov-week', w, `第 ${w + 1} 周`, w === week)).join('')}
        </div>`}
      <div class="overview-summary">
        <span>约 ${minutes} 分钟${moves ? ` · ${moves} 个力量动作` : ''}</span>
        ${kind !== 'A' ? '' : `<button class="refresh-btn" id="btn-ov-alt">🔄 ${alt ? '看主动作' : '看替代动作'}</button>`}
      </div>
      ${cards.map(renderOverviewCard).join('')}
    </div>`;

  document.getElementById('btn-back').addEventListener('click', render);
  const bind = (key, parse) => document.querySelectorAll(`[data-ov-${key}]`).forEach(btn => {
    btn.addEventListener('click', () => {
      overview[key] = parse(btn.getAttribute(`data-ov-${key}`));
      renderOverview();
    });
  });
  bind('kind', String);
  bind('week', Number);
  document.getElementById('btn-ov-alt')?.addEventListener('click', () => {
    overview.alt = alt ? 0 : 1;
    renderOverview();
  });
  // 展开时才加载视频，避免一次下载十几个
  document.querySelectorAll('.overview-item').forEach((el, i) => {
    el.addEventListener('toggle', () => {
      const body = el.querySelector('.overview-body');
      body.innerHTML = el.open ? renderOverviewBody(cards[i]) : '';
      if (el.open) bindVideoState();
    });
  });
}

function overviewDose(card) {
  if (card.type === 'exercise') return `${card.sets} 组 × ${card.reps}`;
  if (card.type === 'interval') return `${card.rounds} 轮`;
  return `${card.minutes} 分钟`;
}

function renderOverviewCard(card) {
  const name = card.type === 'exercise' ? card.name : `${card.icon} ${card.title}`;
  return `
    <details class="overview-item">
      <summary>
        <div>
          ${card.slot ? `<div class="role-chip">${card.slot}</div>` : ''}
          <div class="step-name">${name}</div>
          ${[card.cue, card.note].filter(Boolean).map(t => `<div class="reason-sub">${t}</div>`).join('')}
          ${card.superset ? `<div class="reason-sub">组间穿插：${card.superset.name}</div>` : ''}
        </div>
        <div class="step-duration">${overviewDose(card)}</div>
      </summary>
      <div class="overview-body"></div>
    </details>`;
}

function renderOverviewBody(card) {
  const list = (title, items, cls = '') => items?.length
    ? `<h3>${title}</h3><ul class="tips-list ${cls}">${items.map(t => `<li>${t}</li>`).join('')}</ul>` : '';
  if (card.type === 'steps') {
    return `${card.intro ? `<p class="card-intro">${card.intro}</p>` : ''}<div class="step-list">${card.steps.map(renderStepRow).join('')}</div>`;
  }
  const text = card.type === 'exercise' ? normalizeExerciseText(card) : card;
  const videos = card.type === 'exercise'
    ? (hasVideoContent(card)
      ? `<div class="video-box">${getVideoSlots(card).map(s => renderVideoSlot(s, card.name)).join('')}</div>`
      : '<p class="card-intro">这个动作还没有视频，先看文字要领。</p>')
    : '';
  const dose = card.type === 'interval'
    ? `<p class="card-intro">每轮 ${card.workSec} 秒全力 + ${card.easySec} 秒轻划，前后各 ${card.warmupSec / 60} 分钟轻划。</p>` : '';
  return `
    ${videos}
    ${card.videoNote ? `<p class="card-intro">${card.videoNote}</p>` : ''}
    <p class="card-intro">${card.why}</p>
    ${dose}
    ${card.equipment || card.options ? `<p class="card-intro">器械：${card.equipment || card.options}</p>` : ''}
    <div class="tips-section">${list('动作要领', text.tips)}${list('常见错误', text.mistakes, 'mistakes')}</div>
    ${card.superset ? `<h3>组间穿插</h3><div class="step-list">${renderStepRow({ ...card.superset, duration: card.superset.reps })}</div>` : ''}`;
}

// ── 设置页 ───────────────────────────────────────────────
function renderSettings() {
  stopTimer();
  stopInterval(false);
  const app = document.getElementById('app');
  const data = loadData();
  const reminderTime = data.settings?.reminderTime || '08:00';
  const playDays = new Set(getPlayDays());

  app.innerHTML = `
    <div class="settings-page">
      <button class="back-btn" id="btn-back">← 返回训练</button>
      <h1>⚙️ 设置</h1>

      <div class="settings-section">
        <h2>计划开始日期</h2>
        <div class="settings-row">
          <label for="start-date">第 1 周第一天</label>
          <input type="date" id="start-date" value="${data.settings?.startDate || ''}">
        </div>
        <div class="settings-hint">停练两周以上，把这里改成重新开始的日子，就从第 1 周练起。</div>
      </div>

      <div class="settings-section">
        <h2>每周哪几天打球</h2>
        <div class="play-days">
          ${WEEK_ORDER.map(d => `
            <label class="play-day ${playDays.has(d) ? 'on' : ''}">
              <input type="checkbox" data-play-day="${d}" ${playDays.has(d) ? 'checked' : ''}>周${WEEK_NAMES[d]}
            </label>`).join('')}
        </div>
        <div class="settings-hint">不选表示最近不打球。A 日会自动避开打球前一天和后一天。</div>
        <div id="schedule-preview">${renderSchedulePreview(getPlayDays())}</div>
      </div>

      <div class="settings-section">
        <h2>提醒</h2>
        <div class="settings-row">
          <label>每日提醒时间</label>
          <input type="time" id="reminder-time" value="${reminderTime}">
        </div>
      </div>

      <div class="settings-section">
        <h2>训练记录</h2>
        <div class="calendar"><div id="cal-container">${renderCalendar()}</div></div>
      </div>

      <div class="settings-section">
        <h2>关于</h2>
        <div class="settings-row" style="flex-direction:column;align-items:flex-start;gap:4px">
          <label style="font-weight:600">羽毛球专项体能训练</label>
          <span style="font-size:13px;color:var(--text-secondary)">公寓健身房版 · 每周 4 练 + 1 次可选恢复 · 4 周一轮（第 4 周降载）</span>
        </div>
      </div>
    </div>`;

  document.getElementById('btn-back').addEventListener('click', () => {
    const before = currentPlan.kind;
    refreshPlan();
    if (currentPlan.kind !== before) {
      doneSet.clear();
      currentIndex = 0;
      stopInterval(true);
    }
    render();
  });
  document.getElementById('start-date').addEventListener('change', e => saveStartDate(e.target.value));
  document.querySelectorAll('[data-play-day]').forEach(box => {
    box.addEventListener('change', () => {
      const days = [...document.querySelectorAll('[data-play-day]')]
        .filter(b => b.checked).map(b => Number(b.dataset.playDay));
      const d = loadData();
      d.settings = d.settings || {};
      d.settings.playDays = days;
      saveData(d);
      box.parentElement.classList.toggle('on', box.checked);
      document.getElementById('schedule-preview').innerHTML = renderSchedulePreview(days);
      document.getElementById('cal-container').innerHTML = renderCalendar();
      bindCalendarNav();
    });
  });
  document.getElementById('reminder-time').addEventListener('change', e => {
    const d = loadData();
    d.settings = d.settings || {};
    d.settings.reminderTime = e.target.value;
    saveData(d);
    scheduleReminder(e.target.value);
  });
  bindCalendarNav();
}

function renderSchedulePreview(playDays) {
  const schedule = buildWeekSchedule(playDays);
  return `<div class="week-strip">${WEEK_ORDER.map(d =>
    `<div class="week-day kind-${schedule[d]}"><span>${WEEK_NAMES[d]}</span><b>${DAY_TYPES[schedule[d]].short}</b></div>`
  ).join('')}</div>`;
}

// ── 打卡日历 ─────────────────────────────────────────────
let calYear, calMonth;
function renderCalendar() {
  const now = new Date();
  if (calYear === undefined) calYear = now.getFullYear();
  if (calMonth === undefined) calMonth = now.getMonth();

  const data = loadData();
  const schedule = buildWeekSchedule(getPlayDays());
  const firstDay = new Date(calYear, calMonth, 1).getDay();
  const daysInMonth = new Date(calYear, calMonth + 1, 0).getDate();
  const monthName = new Date(calYear, calMonth).toLocaleDateString('zh-CN', { year: 'numeric', month: 'long' });
  const dayLabels = WEEK_NAMES.map(d => `<div class="cal-day-label">${d}</div>`).join('');
  const emptyCells = Array(firstDay).fill('<div></div>').join('');

  const days = Array.from({ length: daysInMonth }, (_, i) => {
    const d = new Date(calYear, calMonth, i + 1);
    const kind = schedule[d.getDay()];
    let cls = `cal-day kind-${kind}`;
    if (isTrainingType(kind)) cls += ' training';
    if (data.history?.[dateKey(d)]?.completed) cls += ' completed';
    if (d.toDateString() === now.toDateString()) cls += ' today';
    return `<div class="${cls}">${i + 1}<small>${DAY_TYPES[kind].short}</small></div>`;
  }).join('');

  return `
    <div class="calendar-header">
      <button class="cal-nav" id="cal-prev">‹</button>
      <h3>${monthName}</h3>
      <button class="cal-nav" id="cal-next">›</button>
    </div>
    <div class="calendar-grid">${dayLabels}${emptyCells}${days}</div>`;
}

function bindCalendarNav() {
  const shift = delta => {
    calMonth += delta;
    if (calMonth < 0) { calMonth = 11; calYear--; }
    if (calMonth > 11) { calMonth = 0; calYear++; }
    document.getElementById('cal-container').innerHTML = renderCalendar();
    bindCalendarNav();
  };
  document.getElementById('cal-prev')?.addEventListener('click', () => shift(-1));
  document.getElementById('cal-next')?.addEventListener('click', () => shift(1));
}

// ── localStorage ─────────────────────────────────────────
function loadData() {
  try { return JSON.parse(localStorage.getItem(STORAGE_KEY)) || { history: {}, settings: {} }; }
  catch { return { history: {}, settings: {} }; }
}
function saveData(data) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}
function dateKey(date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}
function markComplete(date) {
  const data = loadData();
  data.history = data.history || {};
  data.history[dateKey(date)] = { completed: true, timestamp: Date.now(), kind: currentPlan?.kind };
  saveData(data);
}
function isCompleted(date) {
  return loadData().history?.[dateKey(date)]?.completed || false;
}

/** 连续打卡：按当前一周安排，跳过休息日和可选的恢复日，从最近一个该练的日子往回数 */
function getStreak() {
  const schedule = buildWeekSchedule(getPlayDays());
  const due = d => isRequiredType(schedule[d.getDay()]);
  let streak = 0;
  const d = new Date();
  if (!due(d) || !isCompleted(d)) d.setDate(d.getDate() - 1);
  for (let i = 0; i < 365; i++) {
    if (due(d)) {
      if (isCompleted(d)) streak++;
      else break;
    }
    d.setDate(d.getDate() - 1);
  }
  return streak;
}

// ── 通知提醒 ─────────────────────────────────────────────
function scheduleReminder(timeStr) {
  if (!('Notification' in window)) return;
  Notification.requestPermission().then(perm => {
    if (perm !== 'granted') return;
    const [h, m] = timeStr.split(':').map(Number);
    const now = new Date();
    const next = new Date();
    next.setHours(h, m, 0, 0);
    if (next <= now) next.setDate(next.getDate() + 1);
    setTimeout(() => {
      new Notification('🏸 该训练了！', {
        body: '今天的羽毛球体能训练计划已准备好',
        icon: './icons/icon-192.png',
      });
    }, next - now);
  });
}
