// 公寓健身房方案（2026-12-13）的动作和每日内容。
// 本文件会发布到公开网站：不要写病史、住址等个人信息。
// 器械：可调训练凳、Life Fitness 三合一推举、G4 综合训练器、风阻划船机、
// 哑铃（最重 20 kg）、SKLZ 长弹力带、椭圆机、跑步机、两块垫子区。

const MW = 'https://media.musclewiki.com/media/uploads/videos/branded/male-';
const mwVideo = slug => ({ videoSide: `${MW}${slug}-side.mp4`, videoFront: `${MW}${slug}-front.mp4` });

// ── 动作 ────────────────────────────────────────────────
export const MOVES = {
  bulgarianSplitSquat: {
    id: 'bulgarian-split-squat',
    name: '保加利亚分腿蹲',
    equipment: '训练凳，徒手或左手拿哑铃',
    why: '对应网前大跨步的蹬回和刹车',
    reps: '8–10 次/侧', rest: 90, sides: 2,
    tips: ['后脚脚背搭在凳上，前脚离凳约一大步', '下放 3 秒，前膝对准脚尖', '用前脚全脚掌蹬起，躯干略前倾'],
    mistakes: ['前膝内扣', '后腿用力代替前腿', '下放太快、底部弹起'],
    ...mwVideo('Dumbbells-dumbbell-bulgarian-split-squat'),
  },
  stepUp: {
    id: 'step-up',
    name: '哑铃登阶',
    equipment: '训练凳（平放锁紧），徒手或左手拿哑铃',
    why: '单腿蹬伸，替代分腿蹲',
    reps: '8–10 次/侧', rest: 90, sides: 2,
    tips: ['整只脚踩上凳面，用上面那条腿发力站起', '下凳时慢慢放，不要跳下', '凳子先确认锁紧、不晃'],
    mistakes: ['后脚蹬地借力', '上凳时膝盖内扣'],
    ...mwVideo('Kettlebells-kettlebell-step-up'),
  },
  singleLegRdl: {
    id: 'single-leg-rdl',
    name: '单腿罗马尼亚硬拉',
    equipment: '左手拿哑铃，两边都用左手',
    why: '练臀和腘绳肌，护膝、防大腿后侧拉伸',
    reps: '8–10 次/侧', rest: 90, sides: 2,
    tips: ['支撑腿微屈，髋往后推，背保持平', '哑铃沿小腿下放到感到大腿后侧拉紧', '站起时夹臀，骨盆不要翻转'],
    mistakes: ['弯腰代替屈髋', '抬起腿那侧的髋外翻'],
    videoNote: '视频是地雷管版本，这里改用哑铃，动作要领相同',
    ...mwVideo('Barbell-landmine-single-leg-romanian-deadlift'),
  },
  singleLegBridge: {
    id: 'single-leg-glute-bridge',
    name: '单腿臀桥',
    equipment: '垫子',
    why: '练臀大肌，同时要臀中肌稳住骨盆，膝盖压力小',
    reps: '8–10 次/侧', rest: 60, sides: 2,
    tips: ['仰卧屈膝，一条腿抬起，先收下腹再抬髋', '用支撑腿脚跟发力，顶端停 2 秒', '两侧骨盆始终一样高'],
    mistakes: ['腰拱起代替抬髋', '抬起那侧的骨盆往下掉'],
    ...mwVideo('Bodyweight-single-leg-glute-bridge'),
  },
  sideLyingAbduction: {
    id: 'side-lying-hip-abduction',
    name: '侧卧抬腿',
    equipment: '垫子',
    why: '专门练臀中肌，单腿支撑时稳住骨盆，减少膝盖内扣',
    reps: '8–10 次/侧', rest: 45, sides: 2,
    tips: ['侧卧，下腿弯曲，上腿伸直并稍微往后', '脚尖朝前或略朝下，脚跟带着往上抬约 30–40 度', '顶端停 2–3 秒，再用 3 秒放下', '发力感在臀部外侧偏上，不在大腿前面'],
    mistakes: ['身体往后倒', '腿往前跑，变成大腿前侧发力', '抬太高，用腰代偿'],
  },
  // 目前不安排，保留备用
  pallofPress: {
    id: 'cable-pallof-press',
    name: 'Pallof 抗旋推',
    equipment: 'G4 缆绳调到胸口高，或弹力带',
    why: '躯干抗扭转，挥拍时下半身稳；脚不动，不扭膝',
    reps: '8–10 次/侧', rest: 45, sides: 2,
    tips: ['侧对器械站，双手握把贴胸', '呼气推直，停 2 秒，身体不被拉转', '离器械远一点阻力更大'],
    mistakes: ['推出时身体跟着转', '憋气'],
    ...mwVideo('Cables-cable-pallof-press'),
  },
  sidePlank: {
    id: 'side-plank',
    name: '侧桥',
    equipment: '垫子',
    why: '腹斜肌和侧向稳定',
    reps: '20–30 秒/侧', rest: 45, sides: 2,
    tips: ['肘在肩正下方，头到脚一条直线', '持续呼吸，不憋气'],
    mistakes: ['臀部下沉或往后坐'],
    ...mwVideo('bodyweight-side-plank-up-down'),
    videoNote: '视频是侧桥上下版本，这里静止保持即可',
  },
  // 目前不安排，保留备用
  copenhagenPlank: {
    id: 'copenhagen-plank-short',
    name: '哥本哈根侧桥（短杠杆）',
    equipment: '训练凳 + 垫子',
    why: '练内收肌，大跨步时大腿内侧最容易拉伤',
    reps: '15–20 秒/侧', rest: 45, sides: 2,
    tips: ['上面那条腿的膝盖内侧搭在凳上，下面那条腿悬空或轻点地', '肘撑地，把髋抬到一条直线', '大腿根有不适立即停，退回普通侧桥'],
    mistakes: ['把小腿或脚踝搭凳（那是长杠杆，太难）', '臀部下沉'],
  },
  // 目前不安排，保留备用
  dumbbellRow: {
    id: 'one-arm-dumbbell-row',
    name: '单臂哑铃划船',
    equipment: '训练凳 + 哑铃',
    why: '练上背，平衡挥拍时的推向发力',
    reps: '8–10 次/侧', rest: 75, sides: 2,
    tips: ['同侧手和膝撑凳，背平', '肩胛先往后收，再把肘拉向髋', '下放到手臂伸直、肩胛前伸'],
    mistakes: ['转身甩重量', '耸肩用斜方肌拉'],
    ...mwVideo('Dumbbells-dumbbell-row-unilateral'),
  },
  latPulldown: {
    id: 'g4-single-arm-pulldown',
    name: '单臂高位下拉',
    equipment: 'G4 高滑轮 + 单把手',
    why: '练背阔肌，平衡挥拍时的推向发力',
    reps: '8–10 次/侧', rest: 75, sides: 2,
    tips: ['坐稳，一只手握单把手，另一只手放在大腿上', '手腕保持直，不往后弯', '先沉肩，再把肘拉向身体侧面', '慢慢放回，手臂伸直'],
    mistakes: ['身体歪向一侧或后仰借力', '耸肩'],
    ...mwVideo('machine-pulldown'),
    videoNote: '视频是双手版本，这里换单把手、一次练一边',
  },
  seatedPress: {
    id: 'seated-single-arm-press-left',
    name: '坐姿单臂哑铃推举（只练左手）',
    equipment: '训练凳（靠背调直）+ 哑铃',
    why: '过顶稳定，对应高远球和杀球的上举位置',
    reps: '8–10 次，只练左手', rest: 75, sides: 1,
    tips: ['背贴靠背，两脚踩实', '推起时呼气，肋骨下沉，不塌腰', '推到手臂贴近耳朵，再慢慢放下'],
    mistakes: ['腰往前顶', '身体歪向一侧'],
  },
  // 目前不安排，保留备用
  woodChop: {
    id: 'cable-wood-chopper',
    name: 'G4 高位绳索砍木（高到低）',
    equipment: 'G4 高滑轮 + 单手把手',
    why: '直接对应杀球时躯干的鞭打发力',
    reps: '8–10 次/侧', rest: 45, sides: 2,
    tips: ['侧对器械，双手从高处斜向拉到对侧髋外', '后脚跟抬起跟着转，膝盖和脚尖始终同方向', '先用小幅度、慢速度，呼气发力'],
    mistakes: ['只用手臂拉', '脚踩死不动，扭到膝盖', '腰椎扭转代替髋转'],
    ...mwVideo('Cables-cable-wood-chopper'),
  },
  deadBug: {
    id: 'dead-bug',
    name: '死虫',
    equipment: '垫子',
    why: '低腹压的抗伸展，稳住躯干',
    reps: '8–10 次/侧', rest: 45, sides: 2,
    tips: ['仰卧，腰贴地，手脚抬起', '对侧手脚慢慢伸远，同时呼气', '腰一离地就缩小幅度'],
    mistakes: ['腰拱起离地', '动作太快、憋气'],
    ...mwVideo('Bodyweight-dead-bug'),
  },
};

// 组间穿插的小动作（不额外占时间）
const SUPERSETS = {
  calfRaise: { name: '单腿提踵（徒手或左手拿哑铃）', reps: '10 次/侧', note: '跟腱和小腿；另一只手轻扶保持平衡', ...mwVideo('Dumbbells-dumbbell-single-leg-calf-raise') },
};

// ── 4 周进阶 ─────────────────────────────────────────────
// 每组都是 8–10 次。重量按身体反应加，不按周数加（见 NOTES）；cue（加重提示）保留备用
const CUES = {
  start: '先用轻重量，每组做完还能再做 3 次',
  hold: '重量先不变，把动作做稳',
  add: '每组都能做满 10 次，就加一点重量，从 8 次重新做起',
  deload: '重量不变，组数减少；本周做一次自测',
};

// 固定重量的动作：不跟随每周加重，用 note 显示（训练卡和总览都会出现）
const NOTES = {
  byResponseLegs: '大腿最低到水平；连续两次练时不痛、第二天不肿不僵，才加 1–2 kg；会痛或第二天肿就退回上一个重量；膝盖打软或卡住就停练',
  byResponseHinge: '连续两次练时不痛、第二天不肿不僵，才加 1–2 kg；会痛或第二天肿就退回上一个重量；膝盖打软或卡住就停练',
  lightRight: '右手从最轻的一档开始，第二天不痛再加一档；会痛就停，只练左手',
  leftOnly: '重量固定，不跟着每周加；只练左手，右手不握、不撑，会痛就停',
  forearmSupport: '按时间算，不数次数；前臂撑地，手放松不握拳',
  bridgeHold: '不加重量；能轻松做满 10 次，就在顶端多停 2 秒',
  bandLater: '先徒手；能轻松做满 10 次，再在膝盖上方加弹力带',
};

// 第一轮从少的量开始
const FIRST_CYCLE = [
  { label: '第 1 周 · 适应', mainSets: 2, coreSets: 2, rounds: 6, cue: CUES.start },
  { label: '第 2 周 · 递增', mainSets: 3, coreSets: 3, rounds: 8, cue: CUES.hold },
  { label: '第 3 周 · 递增', mainSets: 3, coreSets: 3, rounds: 10, cue: CUES.add },
  { label: '第 4 周 · 降载', mainSets: 2, coreSets: 2, rounds: 6, cue: CUES.deload },
];

const LATER_CYCLES = [
  { label: '第 1 周 · 起步', mainSets: 3, coreSets: 3, rounds: 8, cue: CUES.hold },
  { label: '第 2 周 · 递增', mainSets: 3, coreSets: 3, rounds: 10, cue: CUES.add },
  { label: '第 3 周 · 递增', mainSets: 4, coreSets: 3, rounds: 12, cue: CUES.add },
  { label: '第 4 周 · 降载', mainSets: 2, coreSets: 2, rounds: 6, cue: CUES.deload },
];

/** weeksIn 从 0 起 */
export function phaseFor(weeksIn = 0) {
  return (weeksIn < 4 ? FIRST_CYCLE : LATER_CYCLES)[weeksIn % 4];
}

// ── 热身 ────────────────────────────────────────────────
const FOAM_ROLL_STEP = { name: '泡沫轴：小腿、大腿前侧、臀、上背、背阔（不滚腰）', duration: '每处 30–60 秒' };

function warmupCard() {
  const steps = [
    FOAM_ROLL_STEP,
    { name: '椭圆机轻松踩，手轻扶固定扶手', duration: '2 分钟' },
    { name: '弹力带肩外旋：带子套在两边前臂上，不用手握', duration: '15 次' },
    { name: '侧卧胸椎转体', duration: '5 次/侧' },
    { name: '臀桥，顶端夹臀 2 秒', duration: '10 次', ...mwVideo('Bodyweight-glute-bridge') },
    { name: '弹力带侧走：带子套在膝盖上方，微蹲，膝盖对准脚尖；没有合适的带子就徒手', duration: '每侧 8 步 × 2 轮' },
  ];
  return {
    type: 'steps',
    id: 'warmup',
    icon: '🔥',
    title: '泡沫轴 + 动态热身',
    minutes: 10,
    intro: '泡沫轴可以在家先滚好；动态热身到健身房再做，不要省。',
    steps,
  };
}

// ── 打球日 ───────────────────────────────────────────────
export const PLAY_WARMUP = [
  { name: '原地踏步，手臂自然摆动', duration: '60 秒' },
  { name: '肩部大绕环', duration: '40 秒', videoFront: 'https://azopt.net/wp-content/uploads/2022/04/Arm-Circles.mp4' },
  { name: '站姿腿部前后摆动（支撑腿微屈）', duration: '30 秒/侧', videoFront: 'https://video.wixstatic.com/video/2d30c3_0482cf2d55984b27b82e483c309c7e20/1080p/mp4/file.mp4' },
  { name: '单腿钟面触地（护膝）：支撑腿微屈，另一脚依次轻点前、侧、后', duration: '40 秒/侧' },
  { name: '世界上最伟大的拉伸', duration: '40 秒/侧', ...mwVideo('Bodyweight-bodyweight-thoracic-spine-rotation') },
  { name: '挥拍发力模拟', duration: '40 秒/侧', ...mwVideo('Cables-cable-wood-chopper') },
];

export const PLAY_COOLDOWN = [
  { name: '小腿静态拉伸', duration: '30 秒', ...mwVideo('Recovery-calf-stretch-on-box-bilateral') },
  { name: '跟腱与比目鱼肌放松', duration: '30 秒/侧', ...mwVideo('Recovery-gastrocnemius-stretch-unilateral-on-wall') },
  { name: '大腿后侧拉伸', duration: '30 秒/侧', ...mwVideo('Recovery-hamstring-stretch-supine-static') },
  { name: '手腕及前臂舒缓', duration: '30 秒/侧' },
  { name: '肩胸前侧放松', duration: '30 秒/侧', ...mwVideo('chest-stretch-variation-2') },
];

// ── 卡片工厂 ─────────────────────────────────────────────
function exerciseCard(slot, move, sets, extra = {}) {
  const minutes = Math.ceil((sets * (move.sides * 40 + move.rest)) / 60);
  return { type: 'exercise', slot, ...move, sets, minutes, ...extra };
}

// 目前不安排，保留备用
function intervalCard(rounds) {
  return {
    type: 'interval',
    id: 'rower-intervals',
    icon: '🚣',
    title: '划船机回合间歇',
    why: '羽毛球是几秒到十几秒的全力加十几秒间隔，反复几十次；腿累后再练，也像决胜局。',
    warmupSec: 120,
    workSec: 15,
    easySec: 30,
    rounds,
    cooldownSec: 120,
    minutes: Math.ceil((240 + rounds * 45) / 60),
    tips: ['全力段：腿先蹬、再后仰、最后拉手', '轻划段：慢慢划，不要停', '发力时呼气，不憋气'],
  };
}

function steadyCard(minutes, options, tips = ['椭圆机只用腿发力，手轻扶固定扶手', '跑步机坡度走：坡度 6–10%，不扶扶手', '跑步机上不做冲刺']) {
  return {
    type: 'steady',
    id: 'zone2',
    icon: '🫀',
    title: `低强度有氧 ${minutes} 分钟`,
    why: '能说完整句子的强度，帮助恢复，打底有氧。',
    minutes,
    options,
    tips: ['能说完整句子，但唱不了歌', ...tips],
  };
}

// 目前不安排，保留备用
function easyRowCard(minutes) {
  return {
    ...steadyCard(minutes, '划船机，阻力调低', ['腿不收到最深，小腿垂直前就蹬出', '匀速慢划，不冲刺；膝盖或手腕会痛就停', '也可以换成椭圆机']),
    id: 'rower-easy',
    icon: '🚣',
    title: `划船机轻划 ${minutes} 分钟`,
  };
}

// ── 每日内容 ────────────────────────────────────────────
/**
 * @param {'A'|'B'|'recovery'} dayType
 * @param {{ weeksIn: number, variant: number }} ctx
 */
export function buildSessionCards(dayType, { weeksIn = 0, variant = 0 } = {}) {
  const p = phaseFor(weeksIn);
  const alt = variant % 2 === 1;

  if (dayType === 'A') {
    return [
      warmupCard(),
      exerciseCard('下肢 1', alt ? MOVES.stepUp : MOVES.bulgarianSplitSquat, p.mainSets, { note: NOTES.byResponseLegs }),
      exerciseCard('下肢 2', alt ? MOVES.singleLegBridge : MOVES.singleLegRdl, p.mainSets, { note: alt ? NOTES.bridgeHold : NOTES.byResponseHinge }),
      exerciseCard('臀中肌', MOVES.sideLyingAbduction, p.coreSets, { note: NOTES.bandLater }),
      exerciseCard('核心 1', MOVES.deadBug, p.coreSets),
      exerciseCard('核心 2', MOVES.sidePlank, p.coreSets, { note: NOTES.forearmSupport }),
      steadyCard(12, '椭圆机，或跑步机坡度走'),
    ];
  }

  if (dayType === 'B') {
    return [
      warmupCard(),
      exerciseCard('上肢 1', MOVES.latPulldown, p.mainSets, { note: NOTES.lightRight }),
      exerciseCard('上肢 2', MOVES.seatedPress, p.mainSets, { superset: SUPERSETS.calfRaise, note: NOTES.leftOnly }),
      exerciseCard('核心 1', MOVES.deadBug, p.coreSets),
      exerciseCard('核心 2', MOVES.sidePlank, p.coreSets, { note: NOTES.forearmSupport }),
      steadyCard(18, '椭圆机，或跑步机坡度走'),
    ];
  }

  if (dayType === 'recovery') {
    const cards = [
      { type: 'steps', id: 'foam-roll', icon: '🧽', title: '泡沫轴', minutes: 5, steps: [FOAM_ROLL_STEP] },
      {
        type: 'steps',
        id: 'pelvic-core',
        icon: '🎯',
        title: '瑜伽垫核心 + 臀中肌 18 分钟',
        minutes: 18,
        intro: '全程呼吸，不憋气；腹部或大腿根有任何不适就停。',
        steps: [
          { name: '仰卧骨盆后倾 + 呼气', duration: '2 × 10 次，每次停 3–5 秒' },
          { name: '臀桥（先后倾骨盆再抬起，顶端夹臀 2 秒）', duration: '3 × 10 次', ...mwVideo('Bodyweight-glute-bridge') },
          { name: '侧卧抬腿（练臀中肌，上腿稍往后，顶端停 2–3 秒）', duration: '2 × 10 次/侧' },
          { name: '死虫', duration: '3 × 8 次/侧', ...MOVES.deadBug },
          { name: '半跪髋屈肌拉伸（先夹后腿侧臀部）', duration: '2 × 30 秒/侧' },
          { name: '侧桥', duration: '2 × 20–30 秒/侧', ...MOVES.sidePlank },
        ].map(({ name, duration, videoSide, videoFront }) => ({ name, duration, videoSide, videoFront })),
      },
    ];
    cards.push(steadyCard(30, '户外快走，或健身房椭圆机', ['手表开步行记录，看时间和心率', '累的话只走 15 分钟也行']));
    return cards;
  }

  return [];
}
