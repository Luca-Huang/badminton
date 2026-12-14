// 自测项目、结果解读和导出文字。只放通用内容，不写个人病史（线上仓库是公开的）。

const KNEE_WALL_RULE_OF_THUMB = 10; // 经验线，不是正式标准
const SIDE_DIFF_COMMON = 1.5;       // 多数人的左右差在这以内
const SIDE_DIFF_NOTABLE = 3;

const leftRight = [
  { key: 'left', label: '左', unit: 'cm' },
  { key: 'right', label: '右', unit: 'cm' },
];

export const SELF_TESTS = [
  {
    id: 'calf', group: '小腿和脚踝', title: '小腿围',
    steps: ['训练前量，练完充血会偏大', '站直，两脚平均受力', '软尺水平绕小腿最粗处一圈，贴住皮肤但不勒紧'],
    fields: leftRight,
  },
  {
    id: 'kneeWall', group: '小腿和脚踝', title: '膝碰墙',
    steps: ['脱鞋，脚尖正对墙，膝盖朝第二脚趾方向往前碰墙', '脚跟全程贴地；碰得到就把脚往后挪一点再试', '量脚跟不离地时，大脚趾离墙最远的距离'],
    fields: leftRight,
  },
  {
    id: 'kneeStraight', group: '小腿和脚踝', title: '直腿和屈膝，哪个更紧',
    steps: ['双手扶墙成弓步，后脚跟贴地', '先把后腿伸直、身体前倾，感受小腿的紧度', '再把后膝弯一点，脚跟仍贴地，比较两次；左右都试'],
    fields: [{ key: 'feel', options: [['straight', '直腿明显更紧'], ['both', '两种都紧'], ['none', '都不太紧']] }],
  },
  {
    id: 'heel', group: '小腿和脚踝', title: '脚跟会不会自己离地',
    steps: ['先放松走 20 步，再随意站 1 分钟，不要刻意纠正', '可以让手机在侧面录着，回看更准'],
    fields: [{ key: 'habit', options: [['never', '不会'], ['sometimes', '偶尔会'], ['often', '经常会']] }],
  },
  {
    id: 'side', group: '骨盆和小腹', title: '侧面站姿',
    steps: ['手机放到髋部高度，定时拍一张侧面全身照', '自然放松站，不收腹、不夹臀', '看髋部外侧的骨突和脚踝外侧的骨突，前后差多少'],
    fields: [
      { key: 'hip', label: '髋部位置', options: [['above', '大致在脚踝上方'], ['front', '明显在脚踝前面']] },
      { key: 'weight', label: '重心感觉在', options: [['fore', '前脚掌'], ['even', '前后平均'], ['rear', '脚跟']] },
    ],
  },
  {
    id: 'waist', group: '骨盆和小腹', title: '肚脐水平腰围',
    steps: ['自然站立，正常呼气末量，不要收腹', '每次尽量在同一时段量，才好比较'],
    fields: [{ key: 'cm', label: '腰围', unit: 'cm' }],
  },
  {
    id: 'wallGap', group: '骨盆和小腹', title: '靠墙站，腰后空隙',
    steps: ['脚跟、臀部、肩胛都靠墙，自然站', '把手伸进腰和墙之间，看能塞进多少'],
    fields: [{ key: 'gap', options: [['tight', '手掌塞不进'], ['palm', '刚好一个手掌'], ['fist', '能塞进拳头']] }],
  },
  {
    id: 'lying', group: '骨盆和小腹', title: '平躺后肚子变平吗',
    steps: ['仰卧放松，正常呼吸几次', '和刚才站着时比，看下腹是否明显变平'],
    fields: [{ key: 'flat', options: [['yes', '明显变平'], ['no', '差不多，还是鼓']] }],
  },
  {
    id: 'midline', group: '骨盆和小腹', title: '腹部中线宽度',
    steps: ['仰卧屈膝，慢慢抬头到肩胛刚离地，正常呼气，不憋气', '手指横放，按肚脐上方 3 cm、肚脐处、下方 3 cm 的中线', '记最宽的一处；按着疼就停'],
    fields: [{ key: 'width', options: [['narrow', '不到 2 指'], ['wide', '2 指或更宽'], ['ridge', '中线鼓起一道棱']] }],
  },
  {
    id: 'breath', group: '骨盆和小腹', title: '呼吸方式',
    steps: ['站着，一手放胸口，一手放肚子', '平静呼吸 10 次，看哪里先动'],
    fields: [{ key: 'mode', options: [['belly', '只有肚子往前鼓'], ['ribs', '肋骨也向两侧打开']] }],
  },
];

export function toNumber(value) {
  if (value === '' || value === null || value === undefined) return null;
  const n = Number(value);
  return Number.isFinite(n) && n > 0 ? n : null;
}

function sideDiff(values) {
  const left = toNumber(values.left);
  const right = toNumber(values.right);
  if (left === null || right === null) return null;
  return { left, right, diff: Math.round(Math.abs(left - right) * 10) / 10 };
}

/** 返回一句解读；信息不够时返回空字符串 */
export function interpret(id, values = {}) {
  if (id === 'calf') {
    const s = sideDiff(values);
    if (!s) return '';
    return s.diff === 0
      ? '左右一样粗。以后用同样的方法量，看变化。'
      : `${s.left > s.right ? '左' : '右'}边粗 ${s.diff} cm。以后用同样的方法量，看差距有没有变大。`;
  }
  if (id === 'kneeWall') {
    const s = sideDiff(values);
    if (!s) return '';
    const low = [s.left < KNEE_WALL_RULE_OF_THUMB && '左', s.right < KNEE_WALL_RULE_OF_THUMB && '右'].filter(Boolean);
    const range = low.length
      ? `${low.length === 2 ? '两边' : `${low[0]}边`}不到 10 cm，脚踝可能偏紧（10 cm 是经验线，不是正式标准）。`
      : '两边都到了 10 cm 的经验线。';
    const side = s.diff <= SIDE_DIFF_COMMON
      ? `左右差 ${s.diff} cm，很常见。`
      : s.diff < SIDE_DIFF_NOTABLE
        ? `左右差 ${s.diff} cm，比多数人大一点，过几天再测一次。`
        : `左右差 ${s.diff} cm，值得留意，先复测确认。`;
    return range + side;
  }
  const key = SELF_TESTS.find(t => t.id === id)?.fields[0].key;
  const texts = {
    kneeStraight: {
      straight: '更像是小腿表层的腓肠肌紧，拉伸时后腿要伸直。',
      both: '更像是深层的比目鱼肌紧，或脚踝本身受限，屈膝拉伸也要做。',
      none: '小腿紧张不明显。',
    },
    heel: {
      never: '现在没有踮脚的习惯。',
      sometimes: '还留着一点踮脚习惯，想起来时让脚跟踩实。',
      often: '踮脚还在持续，小腿会一直多用力。如果只有一侧这样，或伴随发僵、没力，去看医生。',
    },
    wallGap: {
      tight: '腰后空隙偏小，不像骨盆前倾。',
      palm: '常见范围。',
      fist: '腰椎弧度偏大，可能有骨盆前倾，结合侧面照一起看。',
    },
    lying: {
      yes: '更像站姿和腹部发力的问题。',
      no: '站姿解释不了全部，也要考虑胀气等原因。',
    },
    midline: {
      narrow: '没有明显增宽。',
      wide: '轻度增宽在普通人里也常见；想确认可以做腹壁超声。',
      ridge: '先避开会让中线鼓起的动作，去医院做腹壁超声确认。',
    },
    breath: {
      belly: '练习吸气时让肋骨向两侧打开，呼气时下腹轻轻往里收。',
      ribs: '这样就好，保持。',
    },
  };
  if (id === 'side') {
    const hip = { above: '髋部位置正常。', front: '髋部前移，这种站姿容易让下腹往前顶。' }[values.hip] || '';
    const weight = { fore: '重心偏前，小腿会更用力，站立时试着把重心移回脚掌中间。' }[values.weight] || '';
    return hip + weight;
  }
  return texts[id]?.[values[key]] || '';
}

/** 一项结果的简短文字，例如“左 36 cm / 右 36.5 cm” */
export function summarize(test, values = {}) {
  return test.fields.map(f => {
    const raw = values[f.key];
    if (f.options) return f.options.find(([v]) => v === raw)?.[1] || '';
    const n = toNumber(raw);
    return n === null ? '' : `${f.label} ${n} ${f.unit}`;
  }).filter(Boolean).join(' / ');
}

export function countDone(record = {}) {
  return SELF_TESTS.filter(t => summarize(t, record[t.id])).length;
}

/** 某一项在 date 之前最近一次的结果 */
export function findPrevious(records = {}, date, test) {
  const day = Object.keys(records).filter(d => d < date).sort().reverse()
    .find(d => summarize(test, records[d]?.[test.id]));
  return day ? { date: day, text: summarize(test, records[day][test.id]) } : null;
}

/** 全部记录的纯文本，新的在前 */
export function exportText(records = {}) {
  return Object.keys(records).sort().reverse()
    .filter(d => countDone(records[d]))
    .map(d => [`自测 ${d}`, ...SELF_TESTS
      .map(t => [t.title, summarize(t, records[d][t.id])])
      .filter(([, text]) => text)
      .map(([title, text]) => `- ${title}：${text}`)].join('\n'))
    .join('\n\n');
}
