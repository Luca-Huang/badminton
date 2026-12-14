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
    equipment: '训练凳 + 双手哑铃',
    why: '对应网前大跨步的蹬回和刹车',
    reps: '6–8 次/侧', rest: 90, sides: 2,
    tips: ['后脚脚背搭在凳上，前脚离凳约一大步', '下放 3 秒，前膝对准脚尖', '用前脚全脚掌蹬起，躯干略前倾'],
    mistakes: ['前膝内扣', '后腿用力代替前腿', '下放太快、底部弹起'],
    ...mwVideo('Dumbbells-dumbbell-bulgarian-split-squat'),
  },
  stepUp: {
    id: 'step-up',
    name: '哑铃登阶',
    equipment: '训练凳（平放锁紧）+ 哑铃',
    why: '单腿蹬伸，替代分腿蹲',
    reps: '8 次/侧', rest: 90, sides: 2,
    tips: ['整只脚踩上凳面，用上面那条腿发力站起', '下凳时慢慢放，不要跳下', '凳子先确认锁紧、不晃'],
    mistakes: ['后脚蹬地借力', '上凳时膝盖内扣'],
    ...mwVideo('Kettlebells-kettlebell-step-up'),
  },
  singleLegRdl: {
    id: 'single-leg-rdl',
    name: '单腿罗马尼亚硬拉',
    equipment: '对侧手持哑铃',
    why: '练臀和腘绳肌，护膝、防大腿后侧拉伸',
    reps: '8 次/侧', rest: 90, sides: 2,
    tips: ['支撑腿微屈，髋往后推，背保持平', '哑铃沿小腿下放到感到大腿后侧拉紧', '站起时夹臀，骨盆不要翻转'],
    mistakes: ['弯腰代替屈髋', '抬起腿那侧的髋外翻'],
    videoNote: '视频是地雷管版本，这里改用哑铃，动作要领相同',
    ...mwVideo('Barbell-landmine-single-leg-romanian-deadlift'),
  },
  lateralLunge: {
    id: 'goblet-lateral-lunge',
    name: '高脚杯侧弓步',
    equipment: '胸前抱一只哑铃',
    why: '对应侧向移动的刹车和蹬回',
    reps: '6 次/侧', rest: 90, sides: 2,
    tips: ['向侧边跨一大步，坐向跨出那条腿', '另一条腿伸直，两脚脚尖朝前', '用跨出腿用力蹬回原位'],
    mistakes: ['膝盖超过脚尖太多并内扣', '弯腰低头'],
    ...mwVideo('Dumbbells-dumbbell-goblet-lateral-lunge'),
  },
  pallofPress: {
    id: 'cable-pallof-press',
    name: 'Pallof 抗旋推',
    equipment: 'G4 缆绳调到胸口高，或弹力带',
    why: '躯干抗扭转，挥拍和变向时下半身稳',
    reps: '10 次/侧', rest: 45, sides: 2,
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
  copenhagenPlank: {
    id: 'copenhagen-plank-short',
    name: '哥本哈根侧桥（短杠杆）',
    equipment: '训练凳 + 垫子',
    why: '练内收肌，大跨步时大腿内侧最容易拉伤',
    reps: '15–20 秒/侧', rest: 45, sides: 2,
    tips: ['上面那条腿的膝盖内侧搭在凳上，下面那条腿悬空或轻点地', '肘撑地，把髋抬到一条直线', '大腿根有不适立即停，退回普通侧桥'],
    mistakes: ['把小腿或脚踝搭凳（那是长杠杆，太难）', '臀部下沉'],
  },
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
    id: 'g4-lat-pulldown',
    name: 'G4 高位下拉',
    equipment: 'G4 高滑轮 + 长杆',
    why: '练背阔肌，替代单臂划船',
    reps: '10 次', rest: 75, sides: 1,
    tips: ['握距略宽于肩，胸口微挺', '先沉肩，再把杆拉到锁骨', '慢慢放回，手臂伸直'],
    mistakes: ['后仰太多借力', '拉到颈后'],
  },
  kneelingPress: {
    id: 'half-kneeling-press',
    name: '半跪单臂哑铃推举',
    equipment: '垫子 + 哑铃',
    why: '过顶稳定，对应高远球和杀球的上举位置',
    reps: '8 次/侧', rest: 75, sides: 2,
    tips: ['推举手同侧的膝跪地，臀部夹紧', '推起时肋骨下沉，不塌腰', '推到手臂贴近耳朵'],
    mistakes: ['腰往前顶', '身体歪向一侧'],
    ...mwVideo('Dumbbells-dumbbell-half-kneeling-single-arm-overhead-press'),
  },
  machinePress: {
    id: 'lf-shoulder-press',
    name: '器械肩推（Life Fitness）',
    equipment: '三合一推举器，调到肩推',
    why: '过顶推，替代半跪推举',
    reps: '10 次', rest: 75, sides: 1,
    tips: ['座椅调到握把与肩同高', '背贴靠垫，呼气推起', '下放到握把接近肩高即可'],
    mistakes: ['腰离开靠垫', '耸肩'],
  },
  woodChop: {
    id: 'cable-wood-chopper',
    name: 'G4 高位绳索砍木（高到低）',
    equipment: 'G4 高滑轮 + 单手把手',
    why: '直接对应杀球时躯干的鞭打发力',
    reps: '8 次/侧', rest: 45, sides: 2,
    tips: ['侧对器械，双手从高处斜向拉到对侧髋外', '后脚跟着转，由髋带动', '快起慢回，呼气发力'],
    mistakes: ['只用手臂拉', '腰椎扭转代替髋转'],
    ...mwVideo('Cables-cable-wood-chopper'),
  },
  deadBug: {
    id: 'dead-bug',
    name: '死虫',
    equipment: '垫子',
    why: '低腹压的抗伸展，稳住躯干',
    reps: '8 次/侧', rest: 45, sides: 2,
    tips: ['仰卧，腰贴地，手脚抬起', '对侧手脚慢慢伸远，同时呼气', '腰一离地就缩小幅度'],
    mistakes: ['腰拱起离地', '动作太快、憋气'],
    ...mwVideo('Bodyweight-dead-bug'),
  },
};

// 组间穿插的小动作（不额外占时间）
const SUPERSETS = {
  calfRaise: { name: '单腿提踵（手持哑铃）', reps: '12 次/侧', note: '跟腱和小腿，对应跳杀和启动', ...mwVideo('Dumbbells-dumbbell-single-leg-calf-raise') },
  bandExternalRotation: { name: '弹力带肩外旋（肘贴体侧）', reps: '15 次/侧', note: '肩袖负责杀球后的减速，防肩伤' },
  forearmRotation: { name: '哑铃前臂旋前/旋后（握一端）', reps: '12 次/侧', note: '前臂和手腕，对应反手和握拍' },
};

// ── 4 周进阶 ─────────────────────────────────────────────
export const PHASES = [
  { label: '第 1 周 · 适应', mainSets: 3, coreSets: 3, rounds: 8, cue: '留 3 次余力' },
  { label: '第 2 周 · 递增', mainSets: 3, coreSets: 3, rounds: 10, cue: '比上周加重量或每组 +2 次' },
  { label: '第 3 周 · 递增', mainSets: 4, coreSets: 3, rounds: 12, cue: '留 2 次余力' },
  { label: '第 4 周 · 降载', mainSets: 2, coreSets: 2, rounds: 6, cue: '重量不变，降载；本周做一次自测' },
];

// ── 热身 ────────────────────────────────────────────────
const FOAM_ROLL_STEP = { name: '泡沫轴：小腿、股四头、臀、胸椎、背阔', duration: '5 分钟' };

function warmupCard(dayType) {
  const steps = [
    FOAM_ROLL_STEP,
    { name: '划船机轻松划', duration: '2 分钟' },
    { name: '弹力带肩外旋 + 弹力带拉开', duration: '12 次/侧 + 15 次' },
    { name: '弓步转体', duration: '3 次/侧' },
    { name: '侧弓步', duration: '5 次/侧' },
    { name: '小碎步 + 分腿垫步（垫子区）', duration: '各 10 秒 × 2 轮' },
  ];
  if (dayType === 'A') {
    steps.push({
      name: '爆发启动：滑冰跳，落地停稳 2 秒',
      duration: '3 组 × 4 次/侧',
      ...mwVideo('Cardio-cardio-skater'),
    });
  }
  return {
    type: 'steps',
    id: 'warmup',
    icon: '🔥',
    title: dayType === 'A' ? '泡沫轴 + 热身 + 爆发启动' : '泡沫轴 + 动态热身',
    minutes: dayType === 'A' ? 13 : 10,
    intro: '泡沫轴只是放松，动态热身才是把关节和神经调动起来。',
    steps,
  };
}

// ── 打球日 ───────────────────────────────────────────────
export const PLAY_WARMUP = [
  { name: '原地高抬腿', duration: '40 秒', videoFront: 'https://blog.ohiohealth.com/wp-content/uploads/2019/05/Outdoor-Workout-Intermediate-High-Knees.mp4' },
  { name: '肩部大绕环', duration: '40 秒', videoFront: 'https://azopt.net/wp-content/uploads/2022/04/Arm-Circles.mp4' },
  { name: '站姿腿部前后摆动（支撑腿微屈）', duration: '30 秒/侧', videoFront: 'https://video.wixstatic.com/video/2d30c3_0482cf2d55984b27b82e483c309c7e20/1080p/mp4/file.mp4' },
  { name: '单腿钟面触地（护膝）：支撑腿微屈，另一脚依次轻点前、侧、后', duration: '40 秒/侧' },
  { name: '世界上最伟大的拉伸', duration: '40 秒/侧', ...mwVideo('Bodyweight-bodyweight-thoracic-spine-rotation') },
  { name: '挥拍发力模拟', duration: '40 秒/侧', ...mwVideo('Cables-cable-wood-chopper') },
  { name: '防守滑步（低重心，脚不交叉）', duration: '40 秒', ...mwVideo('Cardio-cardio-lateral-shuffle') },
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

function steadyCard(minutes, options) {
  return {
    type: 'steady',
    id: 'zone2',
    icon: '🫀',
    title: `低强度有氧 ${minutes} 分钟`,
    why: '能说完整句子的强度，帮助恢复，打底有氧。',
    minutes,
    options,
    tips: ['能说完整句子，但唱不了歌', '跑步机坡度走：坡度 6–10%，不扶扶手', '跑步机上不做冲刺'],
  };
}

// ── 每日内容 ────────────────────────────────────────────
/**
 * @param {'A'|'B'|'recovery'} dayType
 * @param {{ phase: number, weeksIn: number, variant: number, playDays: number[] }} ctx
 */
export function buildSessionCards(dayType, { phase = 0, weeksIn = 0, variant = 0, playDays = [] } = {}) {
  const p = PHASES[phase] || PHASES[0];
  const alt = variant % 2 === 1;

  if (dayType === 'A') {
    // 前 2 周先做普通侧桥，之后换短杠杆哥本哈根
    const lateral = weeksIn < 2 ? MOVES.sidePlank : MOVES.copenhagenPlank;
    return [
      warmupCard('A'),
      exerciseCard('下肢 1', alt ? MOVES.stepUp : MOVES.bulgarianSplitSquat, p.mainSets, { superset: SUPERSETS.calfRaise, cue: p.cue }),
      exerciseCard('下肢 2', alt ? MOVES.lateralLunge : MOVES.singleLegRdl, p.mainSets, { cue: p.cue }),
      exerciseCard('核心 1', MOVES.pallofPress, p.coreSets),
      exerciseCard('核心 2', lateral, p.coreSets, weeksIn < 2
        ? { note: `第 ${weeksIn + 1} 周先做普通侧桥；大腿根无不适，第 3 周起换短杠杆哥本哈根` }
        : { note: '大腿根有不适就退回普通侧桥' }),
      intervalCard(p.rounds),
    ];
  }

  if (dayType === 'B') {
    return [
      warmupCard('B'),
      exerciseCard('上肢 1', alt ? MOVES.latPulldown : MOVES.dumbbellRow, p.mainSets, { superset: SUPERSETS.bandExternalRotation, cue: p.cue }),
      exerciseCard('上肢 2', alt ? MOVES.machinePress : MOVES.kneelingPress, p.mainSets, { superset: SUPERSETS.forearmRotation, cue: p.cue }),
      exerciseCard('核心 1', MOVES.woodChop, p.coreSets),
      exerciseCard('核心 2', MOVES.deadBug, p.coreSets),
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
        title: '低腹压核心 15 分钟',
        minutes: 15,
        intro: '全程呼吸，不憋气；腹部或大腿根有任何不适就停。',
        steps: [
          { name: '仰卧骨盆后倾 + 呼气', duration: '2 × 10 次，每次停 3–5 秒' },
          { name: '臀桥（先后倾骨盆再抬起，顶端夹臀 2 秒）', duration: '3 × 12 次', ...mwVideo('Bodyweight-glute-bridge') },
          { name: '死虫', duration: '3 × 8 次/侧', ...MOVES.deadBug },
          { name: '半跪髋屈肌拉伸（先夹后腿侧臀部）', duration: '2 × 30 秒/侧' },
          { name: '侧桥', duration: '2 × 20–30 秒/侧', ...MOVES.sidePlank },
        ].map(({ name, duration, videoSide, videoFront }) => ({ name, duration, videoSide, videoFront })),
      },
    ];
    if (playDays.length === 0) {
      cards.push({
        type: 'steps',
        id: 'shadow-footwork',
        icon: '🏸',
        title: '影子步法（不打球期间）',
        minutes: 5,
        intro: '最近不打球，用中等速度保持步法手感，重在分腿垫步和还原，不追求累。',
        steps: [
          { name: '前后步：网前上网 → 还原 → 后场后退 → 还原', duration: '4 × 20 秒，组间 40 秒' },
          { name: '左右步：两侧接杀防守 → 还原', duration: '4 × 20 秒，组间 40 秒' },
        ],
      });
    }
    cards.push(steadyCard(35, '椭圆机，或跑步机坡度走'));
    return cards;
  }

  return [];
}
