import { markModule3Viewed, sendAnalysisFeedback } from './api.js';
import { esc, fmtMin, statusOf, toast } from './ui.js';
import { JUDGMENT } from '../shared/judgment.js';

const NODE_ORDER = ['N01', 'N02', 'N03', 'N04', 'N05', 'N06', 'N07', 'N08', 'N09', 'N10', 'N11', 'N12', 'N13', 'N14'];
const MACHINE_NOTE = '本部分由系统机械生成，仅供自我观察与行动参考，不是诊断、评估结论或选拔依据。';

function fallbackAction(id) {
  const map = {
    N01: '固定今晚的就寝时间，睡前把手机移出卧室；只记录明早起床困难程度。',
    N02: '先给情绪命名，再做5分钟最小任务；不追问分数。',
    N03: '把一个抽象定义配一张图或一个生活例子，讲给自己听。',
    N04: '读完一段后合上材料，说出上一句或一个关键词，再回看补漏。',
    N05: '读题只圈“不/至少/都/只”这类改方向的词，先不判对错。',
    N06: '合书讲3句，再开书只补讲漏的那一处。',
    N07: '先写主干，再写分支；每加一个节点，说出它和上一个节点的关系。',
    N08: '把一道错题的正确/错误理由并排写出来，再做一次对照。',
    N09: '卡住超过5分钟时，明确说出“我需要哪一类帮助”，再找对应工具或人。',
    N10: '换一个角度画同一道题的结构图，找出刚才没看见的条件。',
    N11: '先圈题干里的目标、对象、限制，再回看问题问的是什么。',
    N12: '把“条件”和“对应模型”写成一张配对卡，错配时说出差在哪个条件。',
    N13: '按“第一步—第二步—第三步”写一遍，再合上重写，检查是否跳步。',
    N14: '找一道同类型新题，不看原答案，复现刚才的步骤。'
  };
  return map[id] || '选一个最小动作，今天只做10分钟；记录一次卡住的位置。';
}

// 节点通用解释（当题库 context.explain 缺失时用，避免回退到 lookAt 观察行话）
const NODE_PLAIN = {
  N01: '身体状态是不是撑得住学习：睡够没有、白天困不困。',
  N02: '心里是不是堵着：情绪稳不稳、能不能安心坐下来学。',
  N03: '能不能把"图/例子"和"文字/定义"互相讲明白；抽象内容的形象是浮动可换的，类比失效时能换一个或直接按定义操作，不硬钉固定画面。',
  N04: '读过听过的东西，有没有在脑子里留下能找回的痕迹。',
  N05: '接收端：能不能按关键字词调节对不同词的反应和注意力分配，顺着词把逻辑理解对（连接旧知识来理解）。',
  N06: '能不能合上书完整还原原文（机械复述），也能用自己的话讲清每个字词的含义（精细复述）；两者互相补：还原不出的地方就是理解缺口。',
  N07: '知识是零散的点，还是能连成一张有关系的网。',
  N08: '做完题能不能对照反馈，知道自己哪里对、哪里错。',
  N09: '卡住时会不会主动找到对的帮助（工具、老师、同学）。',
  N10: '能不能换个角度看同一道题，发现刚才漏掉的条件。',
  N11: '输出端：识别信息后能不能构建"怎么应对"的逻辑、把知识点组织分配出来（连接旧知识来应对，不是理解）。',
  N12: '能不能把题目条件和对应的解题模型配对起来。',
  N13: '能不能把解题过程按步骤完整、有条理地写出来。',
  N14: '学会的方法能不能用到一道新的同类题上。'
};

// 节点白话字典：self=测试者自述, maybe=可能原因(节点说明白话), note=平时/考试注意,
// scene=学习场景表现, normal=该节点正常时的感受
export const NODE_STORY = {
  N01: { self: '白天容易困、上课撑不住', maybe: '睡眠或身体状态没撑住，大脑这个"接收通道"开不全', note: '平时先固定就寝和起床时间、睡前把手机移出卧室；考试前一天别熬夜', scene: '上课或考试时容易犯困、走神', normal: '睡够之后白天清醒、坐得住，信息才进得来' },
  N02: { self: '心里烦、坐不下来学', maybe: '情绪堵着，注意力被心情占用，进不去学习', note: '先给情绪命名、做5分钟最小任务再谈学习；考试前先把紧张放一放', scene: '一坐下来就烦、想躲开书本', normal: '心情平稳时能安心坐下，愿意开始一件小任务' },
  N03: { self: '换个说法就接不上、只能背字面；给抽象内容硬配一个固定画面，套不上就停住', maybe: '图和文字还没互相翻译，理解停在字面；或者把抽象内容硬钉在一个固定画面上，画面一套不上就卡死', note: '平时练图文互译；抽象内容（如抽象函数f(x)、集合）配一个随时能换的松散类比，类比失效就换一个或直接按定义操作；考试遇到抽象题别硬凑画面，先按定义走', scene: '听课换一个例子就听不懂', normal: '能把"图/例子"和"文字/定义"互相讲明白；面对抽象内容，类比失效时能换、能弃，或直接按定义操作' },
  N04: { self: '读完容易忘、读后说不出前句', maybe: '大脑处理了信息但你没及时关注，让它溜走了', note: '平时读完一段合上书回想一句；考试读题后先停一秒回想条件', scene: '读过的内容留不下痕迹、跟不上老师节奏', normal: '读完能立刻说出要点，痕迹留得住' },
  N05: { self: '听课读书时注意力被无关词带偏，逻辑理解跟不上', maybe: '接收信息时没按关键字词调节反应和注意力分配，该重点关注的词没被重点对待，理解逻辑就顺不下来', note: '平时听读时留意"不/至少/虽然但是"这类词，一出现就把注意力调过去、顺着它理解；考试读题先让关键词决定注意力放在哪', scene: '接收新知识时抓不住该关注的词、理解跟不上老师节奏', normal: '关键字词一出现，反应和注意力自动调过去，顺着词把逻辑理解对' },
  N06: { self: '合上书就讲不出、只能照书念；或只会背原文讲不清意思', maybe: '复述有两种分工：机械复述（完整还原原文）和精细复述（用自己的话讲清字词含义）。只练一种就会偏：只背不解停在字面，只解不背还原不出原文', note: '平时先用自己的话讲一遍（精细），再合书试着还原原文（机械），还原不出的地方就是没理解的缺口，回头补讲；考试先回忆框架再答', scene: '复述或答题时离开书就卡壳', normal: '合书能完整还原原文，也能逐字词讲清含义；能用还原不出的地方定位理解缺口并回补' },
  N07: { self: '知识是散的、画完导图说不清', maybe: '知识还没连成有关系的网，只是散点', note: '平时一章画3-5个核心词加带关系词的连线；考试先列关系再答', scene: '复习时知识调不出来、串不成线', normal: '知识连成网，能顺着关系翻找' },
  N08: { self: '做完题不知道对错在哪', maybe: '没对照反馈区分正确/错误理由', note: '平时把错题的正确/错误理由并排写；考试留时间检查', scene: '做完题不复盘、同样的错再犯', normal: '能对照反馈说清哪里对哪里错' },
  N09: { self: '卡住就干耗、不知道找谁', maybe: '没主动识别需要哪类帮助', note: '卡住超5分钟先说出"我需要哪类帮助"再找工具或人', scene: '卡住时效率低、耗时间', normal: '卡住时能主动找到对的帮助' },
  N10: { self: '换个角度就看不见条件', maybe: '只用一个角度看题，漏了隐藏条件', note: '平时换角度画同一道题的结构图；考试卡住换一种表征', scene: '题目变式就认不出', normal: '能换角度发现刚才漏掉的条件' },
  N11: { self: '要作答输出时组织不出应对思路，知识点调派不开', maybe: '识别信息后没构建起"怎么应对"的逻辑——输出端要分配的是知识点、构建的是应对逻辑，这一步没做，答案就组织不出来', note: '平时练"识别条件→调哪些知识点→先答什么后答什么"的应对链；考试动笔前先搭应对框架再展开', scene: '懂了但写不出、答题时知识点串不成应对思路', normal: '识别信息后能迅速构建应对逻辑，把知识点按应对顺序分配出来' },
  N12: { self: '条件和模型配错', maybe: '没把题目条件对应到解题模型', note: '平时做"条件—模型"配对卡；考试先配对再选方法', scene: '方法用错、套错模型', normal: '条件与模型配对准确' },
  N13: { self: '写过程跳步、说不清步骤', maybe: '输出没按步骤完整组织', note: '平时按第一步第二步第三步写再合上重写；考试写完整过程', scene: '答题跳步被扣分', normal: '过程完整有条理' },
  N14: { self: '换个新题就不会用方法', maybe: '方法还没迁移到新情境', note: '平时找同类新题不看答案复现步骤；考试遇新题先想旧路径', scene: '学过的方法用不到新题', normal: '能把路径复用到新情境' }
};

// 方案A：为什么练这个（V3"强调的是"核心句）＋做到什么程度算好（V3标准，留自由区间）
const NODE_WHY = {
  N01: '身体不舒服时，注意力会被不适感占住，知识就进不来；先把通道打开，才谈得上方法。',
  N02: '情绪不好时，注意力会被心事占住，同样听不进；先让情绪落地，再谈学习。',
  N03: '新内容要挂到熟悉的形象和概念上才进得来；熟悉的东西少，就会听不懂。抽象内容挂的是浮动、可替换的形象，分水岭是不强制具象——类比失效能换能弃，或直接按定义操作。',
  N04: '不主动回味，知识就左耳进右耳出；留下痕迹，后面才找得回。',
  N05: '分不清关键字词，注意力就散、理解就顺不下来，越听越昏、跟不上老师节奏。',
  N06: '不经过复述加工，上课能听懂但渐渐跟不上，考试会在正确答案和诱导答案间犹豫。',
  N07: '不压缩、不按规律存放，学到后面反应变慢、答题经常卡壳。',
  N08: '不弄清错在哪，同样的错就反复犯、错了也不知道为啥。',
  N09: '卡住不求助，一道题耗半节课、越耗越烦；正确求助也是学习能力。',
  N10: '不换角度核对，漏掉的、想偏的发现不了，事后才"原来要这样"。',
  N11: '解读不好题目，就反复读题没有思路；识别字词作用才能调出应对。',
  N12: '在没有形成很好的答题应对时，靠特定的解题流程快速找到解法（逻辑判断树，详见考试端说明）。',
  N13: '想得到还要写得出；不完整表达，别人看不懂、自己也没法检查，丢步骤分。',
  N14: '只在大脑里理解不算会；亲自重做、换新题能复现，才确认真学会了。'
};
const NODE_GOOD = {
  N01: '醒来能较快恢复感知；平常注意力不会频繁被身体不适吸走。',
  N02: '能知道情绪源头、分析后处理，比如把矛盾记下来放学再处理。',
  N03: '习惯保持图文联系：读文字能联想画面，看形象能联想到定义概念；面对抽象内容能给出浮动类比或直接按定义操作，类比失效时能换能弃。',
  N04: '读完一句/一段，能马上说出讲了什么；能留住并回味。',
  N05: '能快速抓住重点、调整注意力分配，知道每个字词该如何反应、注意力放哪。',
  N06: '精细与机械复述互相促进：能完整还原原文，也能解释字词含义与作用；用还原不出的地方找到理解缺口并回补，理解更全面、记忆更牢。',
  N07: '能把知识压缩、按规律有序存放，比如用一个词记一章、按框架默背知识点。',
  N08: '做完题能分清对错，别人问能清楚解释缘由。',
  N09: '卡住时能说出需要哪类帮助，找对工具或人。',
  N10: '能换个角度发现之前没理解到的地方。',
  N11: '能识别题目字词的作用并据此调整应对，比如术语对应章节就展开该章节。',
  N12: '哪怕状态不佳，也能通过特定解题流程快速解答。',
  N13: '能把思路按步骤完整写出、不跳步，别人能看懂。',
  N14: '合上书/答案能完整顺利重做对；换同类新题不看答案也能复现步骤。'
};
const GOOD_NOTE = '（参考方向，按娃儿节奏自由调整，不作严苛标准）';

function contextOf(support, id) {
  const s = support?.[id] || {};
  const c = s.context || {};
  return {
    explain: c.explain || NODE_PLAIN[id] || '这一节点反映学习过程中的一个具体环节。',
    action: c.action || fallbackAction(id),
    record: c.record || '记录一次最典型的卡住情境：当时在做什么、卡在哪一步。',
    alt: c.alt || '',
    when: c.when || '',
    avoid: s.avoid || '',
    teacher: s.teacher || '',
    parent: s.parent || ''
  };
}

function planFor(node, support) {
  const c = contextOf(support, node.id);
  return c;
}

const J = JUDGMENT;
const LEVEL_LABEL = { must: '先做', core: '重点练', observe: '先观察', keep: '保持' };
const STATE_LABEL = {
  trueWeak: '这一环自己没做到', dragged: '被前置拖累', collateral: '连带波动',
  falseHigh: '通道恢复后可能回落', strong: '比较稳', mid: '有点波动'
};
const CHECK_LABEL = { pass: '能做到', fail: '做不到', untested: '还没试' };
const scoreText = v => (v === null || v === undefined) ? '—' : String(Math.round(v));
const subList = (r, nid) => (r.subScores?.[nid] || []);
const subName = (r, nid, sid) => (subList(r, nid).find(s => s.id === sid) || {}).name || sid;

// 子分支条（仅 N03 / N06 / N12 有细分；同板块内分工不同，必须分开看）
function subRowsHTML(r, nid, compact, hideScores) {
  const subs = subList(r, nid);
  if (!subs.length) return '';
  return `<div class="m3-sub">
    <div class="m3-sub-h">${esc((J.nodes?.[nid] || {}).name || nid)} 里还分 ${subs.length} 个分工不同的环节，合成分会把它们平均掉，分开看：</div>
    ${subs.map(s => {
    const st = statusOf(s.covered ? s.score : null);
    const finding = (r.tree?.subFindings || []).find(f => f.key === s.key);
    return `<div class="m3-sub-row ${s.covered ? st.cls : 'na'}">
        <div class="m3-sub-top"><b>${esc(s.name)}</b><span class="pill ${s.covered ? st.cls : ''}">${s.covered ? st.label : '本卷未测到'}</span>${hideScores ? '' : `<span class="m3-sub-score">${s.covered ? scoreText(s.score) : '—'}</span>`}</div>
        <p class="m3-sub-def">${esc(s.definition || '')}</p>
        ${s.covered ? `<p><b>做到什么程度算好：</b>${esc(s.good || '')}</p>` : `<p class="m3-mini">本卷没有覆盖这一层的题目，所以不给分、也不下结论。想确认的话，用下面这个小动作自测一次就有数。</p>`}
        ${finding && finding.verdict === 'dragged' ? `<p class="m3-sub-up">这一层偏弱，上游 ${finding.weakUpstream.join('、')} 这次也偏弱，先补上游再回看这一层。</p>` : ''}
        ${finding && finding.verdict === 'trueWeak' ? `<p class="m3-sub-up">同板块另一层还行，说明是这一层自己的分工没做到，不是整个环节都不行。</p>` : ''}
        <div class="m3-action"><span>${s.covered ? '这一层今天可以试' : '自测一次'}</span>${esc(s.action || '')}</div>
        ${compact ? '' : `<p class="m3-mini">${esc(s.why || '')}</p>`}
      </div>`;
  }).join('')}
  </div>`;
}

// 逐题作答视图（学生端/恢复视图共用；数据来自 journey.testDetail，不含正确答案）
const CAT_LABEL = { phenomenon: '节点现象题', general: '通用自述题', scenario: '情境题', attention: '注意力检查', reference: '节点对照题' };
export function answersHTML(td) {
  if (!td || !(td.items || []).length) return '';
  const rows = td.items.map((it, i) => {
    const a = (td.answers || {})[it.id];
    const opt = (it.options || []).find(o => o.key === a);
    const ms = (td.timing || {})[it.id]?.activeMs;
    return `<tr>
      <td>${i + 1}</td>
      <td>${esc(CAT_LABEL[it.category] || it.category || '')}</td>
      <td class="m3-a-stem">${esc(it.stem || '')}</td>
      <td>${a ? `<b>${esc(a)}</b>　${esc(opt?.text || '')}` : '<span class="m3-mini">未作答</span>'}</td>
      <td>${ms != null ? (ms / 1000).toFixed(1) + 's' : '—'}</td>
    </tr>`;
  }).join('');
  return `<details class="m3-answers">
    <summary><b>查看我的逐题作答</b><span class="m3-sum-mini">${td.items.length} 题 · 核对判断与你的真实选择是否一致</span></summary>
    <div class="m3-a-wrap">
      <table class="m3-a-table">
        <thead><tr><th>#</th><th>题型</th><th>题目</th><th>我的选择</th><th>用时</th></tr></thead>
        <tbody>${rows}</tbody>
      </table>
      <p class="m3-mini">如果发现某题的选择和你的真实状态不符，可以回退重答，或邮件联系 2714208602@qq.com 反馈，我们会人工核对。</p>
    </div>
  </details>`;
}

// 7 天安排（学生端联动与家长端静态展示共用）
const dayTitle = {
  N01: '照顾身体状态', N02: '先让情绪落地', N03: '图文互相讲一讲', N04: '读后留个痕迹',
  N05: '圈出关键词', N06: '合书用自己的话讲', N07: '把知识连成网', N08: '对照错题反馈',
  N09: '卡住时找对帮助', N10: '换个角度看题', N11: '提炼题干条件', N12: '条件配模型',
  N13: '把步骤写完整', N14: '换一道新题试试'
};
function dayActionsOf(r, focusIds) {
  const support = r.support || {};
  const priority = (r.priority || []).filter(Boolean);
  const nameOf = id => (r.nodes || []).find(n => n.id === id)?.name || J.nodes?.[id]?.name || id;
  const dayActions = [];
  const pushDay = (day, title, body) => dayActions.push({ day, title, body });
  const ids = focusIds.length ? focusIds : ['N06'];
  if (priority.length && ids[0] === priority[0]) {
    pushDay('第1天', '先恢复前置状态', `${contextOf(support, priority[0]).action} 只做10分钟，不追加任务；记录一次身体或情绪的信号。`);
  } else {
    pushDay('第1天', '选一个最小起点', `从“${nameOf(ids[0])}”开始：${contextOf(support, ids[0]).action} 只做10分钟，不求多。`);
  }
  const dayBodies = [
    id => `${contextOf(support, id).action} 做完后停下来，用自己的话说一句“刚才做了什么”。`,
    id => `${contextOf(support, id).action} 这次只做一遍，把卡住的那一步记下来，不重复刷。`,
    id => `${contextOf(support, id).action} 换一个材料或情境再试一次，看看是不是真的会了。`,
    id => `${contextOf(support, id).action} 只检查“有没有做到”，不评价好坏；做不到就退回前一天的小动作。`
  ];
  for (let d = 0; d < 4; d++) {
    const id = ids[d % ids.length];
    pushDay(`第${d + 2}天`, `${dayTitle[id] || nameOf(id)}（${nameOf(id)}）`, dayBodies[d](id));
  }
  pushDay('第6天', '串起来走一遍', `把这周练过的 ${[...new Set(ids)].map(nameOf).join('、')} 放在同一份材料上走一遍：先理解、再讲出来、最后写完整。卡在哪一环，就回到对应那天的动作。`);
  pushDay('第7天', '复盘：只调一个变量', '回看这一周记录的“卡住情境”，只保留一个最有用的动作，下一周继续；不一次改所有习惯。');
  return dayActions;
}
function daysHTML(list) {
  return list.map(d => `<div class="m3-day"><b>${d.day}</b><div><span>${esc(d.title)}</span><p>${esc(d.body)}</p></div></div>`).join('');
}

// ────────────────────────────────────────────────────────────────
// 报告块生成（学生端与家长分享页共用；纯函数，服务端可 import）
// opts.hideScores=true：不呈现任何具体分数（家长端红线）
// opts.parent=true：建议顺序为静态展示（无单选交互）
// ────────────────────────────────────────────────────────────────
export function buildReportBlocks(r, opts = {}) {
  const hideScores = !!opts.hideScores;
  const parent = !!opts.parent;
  const support = r.support || {};
  const tree = r.tree || { attributed: [], states: {}, gateWeak: [], subFindings: [] };
  const priority = (r.priority || []).filter(Boolean);
  const nodes = NODE_ORDER.map(id => {
    const n = (r.nodes || []).find(x => x.id === id) || { id, name: id, score: null, count: 0 };
    const count = r.nodeCounts?.[id] ?? n.count ?? 0;
    const eff = r.nodeEffective?.[id] ?? n.effective ?? n.score;
    const ded = r.nodeDedicated?.[id] ?? n.dedicated ?? null;
    const diluted = !!(r.nodeDiluted?.[id] ?? n.diluted);
    return { ...n, count, effective: eff, dedicated: ded, diluted, state: statusOf(eff), noAnswer: count === 0 };
  });
  const nameOf = id => nodes.find(n => n.id === id)?.name || J.nodes?.[id]?.name || id;
  const storyOf = id => NODE_STORY[id] || {};
  // 呈现格式：专属分（合成分）；无专属题时只显合成分；家长端一律不显示
  const dualScore = id => {
    if (hideScores) return '—';
    const n = nodes.find(x => x.id === id);
    const ded = n?.dedicated, comp = n?.score;
    if (ded === null || ded === undefined) return scoreText(comp);
    return `${scoreText(ded)}（${scoreText(comp)}）`;
  };
  // 家长端：引擎文案里嵌入的具体分值替换为定性表述（节点编号 Nxx/Lx 不受影响）
  const scrub = t => {
    const s = String(t ?? '');
    if (!hideScores) return s;
    return s
      .replace(/（差\s*-?\d+(\.\d+)?\s*分）/g, '')
      .replace(/约\s*\d+(\.\d+)?/g, '按节点推算的水平')
      .replace(/只有\s*\d+(\.\d+)?/g, '偏弱')
      .replace(/自述的([^，。]+)有\s*\d+(\.\d+)?/g, '自述的$1不低')
      .replace(/（\d+(\.\d+)?）/g, '')
      .replace(/都在\s*\d+(\.\d+)?\s*以上/g, '都比较稳')
      .replace(/合成分\s*\d+(\.\d+)?/g, '合成分');
  };

  // ── 单节点说明（文案按强/中/弱三档切换）──────────────────────────
  const singleHTML = nodes.map(n => {
    const c = planFor(n, support);
    const st = tree.states?.[n.id] || {};
    const story = NODE_STORY[n.id] || {};
    const open = (n.state.cls === 'red' || priority.includes(n.id)) ? ' open' : '';
    const drivers = (st.drivers || []).filter(d => d.from !== n.id);
    const eff = n.effective;
    const scoreClause = hideScores ? '' : (n.dedicated !== null && n.dedicated !== undefined
      ? `（专属分 ${scoreText(n.dedicated)}，合成分 ${scoreText(n.score)}）`
      : `（合成分 ${scoreText(n.score)}）`);
    // 三档文案：强＝正常态感受＋保持；中＝部分波动＋留意；弱＝自述弱态＋原因＋注意
    let findP, causeP, noteP;
    if (n.noAnswer || eff === null || eff === undefined) {
      findP = `这个节点本次没有作答题目，无法给出这次的状态。下面的说明是它平时的作用，供你了解。`;
      causeP = story.normal ? `它正常工作时：${story.normal}。` : c.explain;
      noteP = story.note || c.action;
    } else if (eff >= 75) {
      findP = `在 ${n.id} ${esc(n.name)} 的专属题里，你这一环这次比较稳${n.dedicated !== null && n.dedicated !== undefined ? scoreClause : ''}。${story.normal ? `对应的状态是：${story.normal}。` : ''}`;
      causeP = story.normal ? `保持现在的做法就好。这一环稳的时候，${story.normal}。` : c.explain;
      noteP = `不需要专门补这一环。想更稳的话，把「今天可以试一件小事」当成保持性小练习即可。`;
    } else if (eff >= 50) {
      findP = `在 ${n.id} ${esc(n.name)} 的专属题里，你这一环有点波动${scoreClause}——部分情境下能做到「${esc(story.normal || '')}」，部分情境下会滑向「${esc(story.self || '')}」。`;
      causeP = story.maybe ? `波动时可能是：${story.maybe}。` : c.explain;
      noteP = story.note || c.action;
    } else {
      findP = `在 ${n.id} ${esc(n.name)} 的测试里，你倾向于认为自己「${esc(story.self || c.explain)}」${scoreClause}。`;
      causeP = story.maybe ? `这可能是：${story.maybe}。` : c.explain;
      noteP = story.note || c.action;
    }
    const dilutedP = n.diluted
      ? `<p class="m3-sub-up">说明：这一环的合成分被相邻环节的题拉低了，但它自己的专属题是稳的——不是这一环弱，是被连带。${hideScores ? '' : '判级以专属分为准。'}</p>`
      : '';
    return `<details class="m3-node ${n.state.cls}" data-node="${n.id}"${open}>
      <summary>
        <span class="m3-node-id">${n.id}</span>
        <b>${esc(n.name)}</b>
        <span class="pill ${n.state.cls === 'na' ? '' : n.state.cls}">${n.noAnswer ? '本次未作答' : n.state.label}</span>
        ${hideScores ? '' : `<span class="m3-node-score">${n.noAnswer ? '—' : dualScore(n.id)}</span>`}
      </summary>
      <div class="m3-node-body">
        <p><b>测试中发现：</b>${findP}</p>
        <p><b>${eff !== null && eff !== undefined && eff >= 75 && !n.noAnswer ? '这一环的作用：' : '这可能是：'}</b>${esc(causeP)}</p>
        <p><b>平时/考试应注意：</b>${esc(noteP)}</p>
        ${dilutedP}
        <p><b>为什么练这个：</b>${esc(NODE_WHY[n.id] || c.explain)}</p>
        <p><b>做到什么程度算好：</b>${esc(NODE_GOOD[n.id] || '')}<span class="m3-mini">${GOOD_NOTE}</span></p>
        ${subRowsHTML(r, n.id, true, hideScores)}
        ${drivers.length && eff !== null && eff !== undefined && eff < 50 ? `<p class="m3-sub-up">这次偏弱里，可能有一部分来自前置 ${drivers.map(d => d.from + ' ' + nameOf(d.from)).join('、')}。想看它具体怎么影响的，去综合分析。</p>` : ''}
        <div class="m3-action"><span>今天可以试一件小事</span>${esc(c.action)}</div>
        ${n.noAnswer ? `<p class="m3-insufficient">这个节点本次没有作答题目，所以不给分数；上面的观察和小动作仍然可以试一次。</p>` : ''}
        <button class="m3-link" data-goto-all="1">还是不清楚下一步怎么改善？去看综合分析 →</button>
        <p class="m3-mini">${MACHINE_NOTE}</p>
      </div>
    </details>`;
  }).join('');

  // ── 综合：总览 ────────────────────────────────────────────────
  const overviewHTML = `
    <div class="m3-ov">
      <div class="metric"><b>${tree.gateWeak?.length ? tree.gateWeak.join('/') : '正常'}</b><span>前置门（身体/情绪）</span></div>
      <div class="metric"><b>${tree.F || '—'}</b><span>接收链首个卡点</span></div>
      <div class="metric"><b>${tree.C || '—'}</b><span>校正链首个卡点</span></div>
      <div class="metric"><b>${tree.G || '—'}</b><span>输出链首个卡点</span></div>
    </div>
    ${tree.redirect ? `<p class="m3-hintline"><b>改判提示：</b>${esc(scrub(tree.redirect.reason))}</p>` : ''}`;

  // ── 综合：归因（说清怎么被影响 + 回到单节点）─────────────────────
  const gateHTML = tree.gateWeak?.length ? `
    <div class="m3-gate">
      <p>${esc(tree.backToSingleText || '身体/情绪状态会占住接收通道，后面的低分有一部分可能是被它拖累的。先调整 1–2 周再复测更准。想单独看某个环节自己的说明，可以回到「单节点」。')}</p>
      <div class="row">${(r.weak || []).slice(0, 6).map(w => `<button class="m3-chip" data-goto-single="${w.id}">回到单节点 · ${w.id} ${esc(nameOf(w.id))}</button>`).join('')}</div>
    </div>` : '';

  const attrHTML = (tree.attributed || []).slice(0, 4).map(a => {
    const s = storyOf(a.node);
    const st = tree.states?.[a.node] || {};
    const drivers = (st.drivers || []).filter(d => d.from !== a.node);
    const posts = (J.edges || []).filter(e => e.kind === 'post' && e.from === a.node && !e.forbidden).slice(0, 3);
    const c = contextOf(support, a.node);
    const label = STATE_LABEL[st.state] || '';
    const subTag = a.sub ? `（细分：${esc(subName(r, a.node, a.sub))}）` : '';
    return `<div class="m3-attr">
      <div class="m3-attr-h"><b>${a.node} ${esc(nameOf(a.node))}</b>${subTag}<span class="pill ${st.state === 'trueWeak' ? 'red' : st.state === 'dragged' ? 'amber' : ''}">${esc(label)}</span>${hideScores ? '' : `<span class="m3-sub-score">${dualScore(a.node)}</span>`}</div>
      <p>你在学习或考试时「${esc(s.scene || s.self || '')}」。</p>
      <p><b>这一步的判断：</b>${esc(scrub(a.reason || ''))}</p>
      ${drivers.map(d => `<p class="m3-mech"><b>怎么被影响的：</b>前置 ${d.from} ${esc(nameOf(d.from))}${hideScores ? '' : ` 这次 ${dualScore(d.from)}`}——${esc(d.mechanism || '')}${d.strength ? `（影响强度：${esc(d.strength)}）` : ''}。${esc(d.scoreEffect || '')}</p>`).join('')}
      ${posts.length ? `<p class="m3-mech"><b>再往后会牵动：</b>${posts.map(e => `${e.to} ${esc(nameOf(e.to))}（${esc(e.mechanism || '')}${hideScores ? '' : `，这次 ${dualScore(e.to)}`}）`).join('；')}。</p>` : ''}
      <p><b>正常时是什么感受：</b>${esc(s.normal || '')}。</p>
      <div class="m3-action"><span>要回到这种状态，先做这一件</span>${esc(c.action)}</div>
      <p class="m3-mini">做到什么程度算好：${esc(NODE_GOOD[a.node] || '')}${GOOD_NOTE}</p>
      <button class="m3-link" data-goto-single="${a.node}">想单独看这个环节自己的说明 → 回到单节点 ${a.node}</button>
    </div>`;
  }).join('') || `<p class="m3-combo-line">这次没有明显的卡点。保持现在的节奏，选一个你最想更稳的环节做一周小实验就好。</p>`;

  // ── 综合：细分定位（仅 N03 / N06 / N12）──────────────────────────
  const splitNotes = [
    tree.n03Split && tree.n03Split.mode !== 'ok' ? { node: 'N03', text: tree.n03Split.text } : null,
    tree.n06Split && tree.n06Split.mode !== 'ok' ? { node: 'N06', text: tree.n06Split.text } : null,
    tree.n12Layer && tree.n12Layer.firstWeak ? { node: 'N12', text: `最先卡住的是 ${tree.n12Layer.firstWeak} 层，它的上游是 ${(tree.n12Layer.upstreamOf || []).join('、')}，先补上游再练这一层。` } : null
  ].filter(Boolean);
  const hasSub = ['N03', 'N06', 'N12'].some(nid => subList(r, nid).some(s => s.covered));
  const subBlockHTML = hasSub ? `
    <section class="card">
      <div class="row"><h2 style="margin:0">细分定位</h2><span class="pill">N03 / N06 / N12</span></div>
      <p class="muted">这三个节点内部还分工不同的环节。比如复述，"能完整背出来"和"能讲清每个字词的作用"是两件事，合成一个分会互相掩盖，所以分开看。</p>
      ${splitNotes.map(x => `<p class="m3-hintline"><b>${x.node} ${esc(nameOf(x.node))}：</b>${esc(scrub(x.text))}</p>`).join('')}
      ${['N03', 'N06', 'N12'].map(nid => subRowsHTML(r, nid, false, hideScores)).join('')}
      ${tree.n12Layer?.uncovered?.length ? `<p class="m3-mini">本卷未测到：${tree.n12Layer.uncovered.map(u => esc(u.name)).join('、')}。这几层不给分，想确认可以用上面的小动作自测。</p>` : ''}
    </section>` : '';

  // ── 综合：组合判读 ────────────────────────────────────────────
  const combos = r.combos || [];
  const comboBlockHTML = combos.length ? `
    <section class="card">
      <div class="row"><h2 style="margin:0">几个环节一起看</h2><span class="pill">${combos.length} 条</span></div>
      <p class="muted">有些情况单看一个节点会判错，要把两个环节放在一起看。</p>
      <div class="m3-combo">${combos.map(c => `<div class="m3-combo-item">
        <b>${esc(c.pattern)}</b>
        <p>${esc(scrub(c.text))}</p>
        <div class="m3-action"><span>先动这里</span>${esc(c.action || '')}</div>
        ${c.first ? `<button class="m3-link" data-goto-single="${(c.first.match(/N\d{2}/) || [''])[0]}">看 ${esc(c.first)} 的单节点说明 →</button>` : ''}
      </div>`).join('')}</div>
    </section>` : '';

  // ── 综合：背离分析（只有触发时才出现）────────────────────────────
  const divRows = r.divergence?.triggered || [];
  const divBlockHTML = divRows.length ? `
    <section class="card">
      <div class="row"><h2 style="margin:0">节点与维度对不上</h2><span class="pill amber">${divRows.length} 项</span></div>
      <p class="muted">维度是横向的平均水平，节点是具体环节。两边对不上时，往往是某个单点弱被别的环节平均掉了。下面把差异放回 14 个节点里定位。</p>
      ${divRows.map(d => `<div class="m3-div">
        <div class="m3-attr-h"><b>${esc(d.dim)}</b><span class="pill amber">${(d.types || []).join(' / ')}</span></div>
        ${hideScores ? '' : `<p class="m3-mini">按节点表现推算 ${scoreText(d.A)} ／ 通用题自述 ${scoreText(d.B)} ／ 差 ${scoreText(d.D)} ／ 相对差 ${d.RMD ?? '—'}</p>`}
        <p>${esc(scrub(d.text || ''))}</p>
        ${d.mainNodes?.length ? `<p class="m3-mini">主要贡献环节：${d.mainNodes.map(m => hideScores ? `${m.node} ${esc(nameOf(m.node))}` : `${m.node} ${esc(nameOf(m.node))}（权重 ${m.route}，${scoreText(m.score)} 分）`).join('；')}</p>` : ''}
        ${d.locate ? `<button class="m3-link" data-goto-single="${d.locate}">定位到 ${d.locate}${d.locateSub ? ' · ' + esc(subName(r, d.locate, d.locateSub)) : ''}，看它的单节点说明 →</button>` : ''}
      </div>`).join('')}
      <p class="m3-mini">${esc(r.divergence?.note || '')}</p>
    </section>` : '';

  // ── 综合：自评盲区（情境题＋节点对照题，有问题时才出现）──────────────
  const bs = r.blindSpots || { findings: [], missing: [], mixed: [] };
  const BS_LABEL = { confirmed: '高置信断点', contradiction: '自评矛盾', watch: '待观察' };
  const BS_CLS = { confirmed: 'red', contradiction: 'amber', watch: '' };
  const blindHTML = bs.findings?.length ? `
    <section class="card">
      <div class="row"><h2 style="margin:0">自评盲区：你说的和测出来的对一对</h2><span class="pill amber">${bs.findings.length} 条线索</span></div>
      <p class="muted">情境题和节点对照题不计分，只用来对照「你自己怎么说」和「专属题怎么表现」。对不上时才列在这里；对得上的不重复说。</p>
      ${bs.findings.map(f => `<div class="m3-div">
        <div class="m3-attr-h"><b>${f.node ? f.node + ' ' + esc(f.nodeName || nameOf(f.node)) : esc(f.item)}</b><span class="pill ${BS_CLS[f.state] || ''}">${BS_LABEL[f.state] || f.state}</span></div>
        <p>${esc(scrub(f.text || ''))}</p>
        ${f.node ? `<button class="m3-link" data-goto-single="${f.node}">看 ${f.node} 的单节点说明 →</button>` : (f.related?.length ? f.related.map(n => `<button class="m3-link" data-goto-single="${n}">看 ${n} 的单节点说明 →</button>`).join('') : '')}
      </div>`).join('')}
      ${bs.missing?.length ? `<p class="m3-mini">证据缺失（你选了「不适用/说不清」）：${bs.missing.map(m => m.node + ' ' + esc(m.nodeName)).join('、')}——这些环节这次不下结论。</p>` : ''}
      ${bs.mixed?.length ? `<p class="m3-mini">情境分化（你选了「两种都有」）：${bs.mixed.map(m => m.node + ' ' + esc(m.nodeName)).join('、')}——只作记录，不作断点。</p>` : ''}
      <p class="m3-mini">${esc(bs.note || '')}</p>
    </section>` : '';

  // ── 综合：建议顺序（学生端可单选；家长端静态展示）＋ 7 天计划 ────────
  const plan = r.plan || [];
  const planBody = p => `
      <div class="m3-plan-body">
        <div class="m3-plan-h"><span class="m3-rank">${p.rank}</span><b>${p.node} ${esc(p.name)}${p.sub ? ' · ' + esc(subName(r, p.node, p.sub)) : ''}</b><span class="pill ${p.level === 'must' ? 'red' : p.level === 'core' ? 'amber' : ''}">${LEVEL_LABEL[p.level] || p.level}</span>${hideScores ? '' : `<span class="m3-sub-score">${p.sub ? scoreText(p.score) : dualScore(p.node)}</span>`}</div>
        <p>${esc(scrub(p.why || ''))}</p>
        <div class="m3-action"><span>具体做什么</span>${esc(p.action || '')}</div>
        ${p.good ? `<p class="m3-mini">做到什么程度算好：${esc(p.good)}</p>` : ''}
      </div>`;
  const planHTML = plan.map(p => parent
    ? `<div class="m3-plan-item ${p.recommended ? 'rec picked' : ''}">${planBody(p)}</div>`
    : `<label class="m3-plan-item ${p.recommended ? 'rec' : ''}">
      <input type="radio" name="m3plan" value="${p.node}"${p.recommended ? ' checked' : ''}>${planBody(p)}
    </label>`).join('');
  const defaultFocus = plan.length ? plan.map(p => p.node) : ['N06'];
  const defaultDaysHTML = daysHTML(dayActionsOf(r, defaultFocus));

  // ── 五维（家长端只给三档定性，不给分数与条形）─────────────────────
  const dimHTML = Object.entries(r.dimScores || {}).map(([name, v]) => {
    if (hideScores) {
      const st = statusOf(v);
      return `<div class="dim-row"><span>${esc(name)}</span><span class="pill ${st.cls === 'na' ? '' : st.cls}">${v == null ? '本卷未测到' : st.label}</span></div>`;
    }
    return `<div class="dim-row"><span>${esc(name)}</span><div class="bar"><i style="width:${Math.max(2, Math.min(100, Number(v) || 0))}%"></i></div><span>${v == null ? '—' : Math.round(v)}</span></div>`;
  }).join('');
  const dimNoteHTML = divRows.length
    ? `<p class="m3-mini">上面「节点与维度对不上」里已经列出差异并定位到具体环节。</p>`
    : `<p class="m3-mini">已把五个维度和 14 个节点逐一核对，未见明显背离。</p>`;

  return {
    nodes, plan, priority, tree, nameOf,
    singleHTML, overviewHTML, gateHTML, attrHTML, subBlockHTML, comboBlockHTML,
    divBlockHTML, blindHTML, planHTML, daysHTML: defaultDaysHTML, dimHTML, dimNoteHTML
  };
}

export function renderModule3(root, journey, onNext) {
  const r = journey.result;
  if (!r) {
    root.innerHTML = `<section class="card"><h2>还没有可分析的结果</h2><p class="muted">请先完成测试。</p></section>`;
    return;
  }
  const readonly = !!journey.readonly;
  const q = r.quality || {};
  const support = r.support || {};
  const B = buildReportBlocks(r, {});
  const { nodes, plan, priority, tree, nameOf } = B;
  const fb = r.fallback || { scenes: [], probes: [], checks: [] };

  // ── 轻量提示条：只提示，不降级、不隐藏结论 ─────────────────────────
  const flags = (q.flags || []).filter(f => f !== '未见明显异常');
  const hints = r.hints || [];
  const attentionTotal = q.attention?.length || 0;
  const attentionPass = attentionTotal ? attentionTotal - (q.attentionWrong || 0) : 0;
  const hintHTML = `
    <section class="card m3-hintcard">
      <div class="row"><h2 style="margin:0">这次作答的过程信号</h2><span class="pill">只作提示</span></div>
      <p class="muted">下面这些只是过程上的提醒，不会降低任何结论的效力，也不影响下面的分析。你对照自己的真实状态取用就好。</p>
      <div class="m3-ov">
        <div class="metric"><b>${q.answered ?? 0}/${q.total ?? 0}</b><span>作答题数</span></div>
        <div class="metric"><b>${fmtMin(q.totalMs || r.durationMs)}</b><span>作答用时</span></div>
        <div class="metric"><b>${attentionTotal ? attentionPass + '/' + attentionTotal : '—'}</b><span>注意力检查命中</span></div>
        <div class="metric"><b>${q.fastCount ?? 0}</b><span>单题过快次数</span></div>
      </div>
      ${flags.length ? `<div class="row" style="margin-top:10px">${flags.map(f => `<span class="pill amber">${esc(f)}</span>`).join('')}</div>` : `<div class="row" style="margin-top:10px"><span class="pill green">未见明显异常</span></div>`}
      ${hints.map(h => `<p class="m3-hintline">${esc(h.text)}</p>`).join('')}
      <div class="caveat">${esc(q.caveat || '这只是系统基于作答时长、注意力检查题和选项分布的简单判断，不是对真实答题质量的评估。')}</div>
    </section>`;

  // ── 综合：判断选项（两问三档）──────────────────────────────────
  const askHTML = (name, title, sub) => `
    <div class="m3-ask">
      <b>${esc(title)}</b><span class="m3-mini-inline">${esc(sub)}</span>
      <div class="m3-opts">
        ${[['yes', '是'], ['partial', '部分是'], ['no', '还没有']].map(([v, t]) =>
    `<label class="m3-opt"><input type="radio" name="${name}" value="${v}"><span>${t}</span></label>`).join('')}
      </div>
    </div>`;

  // ── 综合：兜底（定位不出时）────────────────────────────────────
  const fallbackHTML = `
    <details class="m3-fallback" id="m3fallback">
      <summary><b>还是定位不出具体问题？走这三步</b><span class="m3-sum-mini">选场景 → 做自查 → 当场探针</span></summary>
      <div class="m3-fb-body">
        <p class="muted">${esc(fb.text || '')}</p>
        <div class="m3-fb-step"><b>第一步 · 哪个场景最像你</b>
          <div class="m3-chips">${(fb.scenes || []).map(s => `<button class="m3-chip" data-scene="${s.id}" title="${esc(s.hint || '')}">${esc(s.name)}</button>`).join('')}</div>
          <p class="m3-mini" id="m3scenehint">选一个最接近的，下面会提示这个场景通常涉及哪几个环节。</p>
        </div>
        <div class="m3-fb-step"><b>第二步 · 对着做一次，看卡在哪</b>
          ${(fb.checks || []).map(c => `<div class="m3-check" data-check="${c.node}">
            <div class="m3-check-h"><span class="m3-node-id">${c.node}</span><b>${esc(nameOf(c.node))}</b></div>
            <p>${esc(c.ask || '')}</p>
            <div class="m3-opts">${Object.entries(CHECK_LABEL).map(([v, t]) =>
    `<label class="m3-opt"><input type="radio" name="chk_${c.node}" value="${v}"><span>${t}</span></label>`).join('')}</div>
            <p class="m3-mini m3-check-dir" hidden>做不到时往这个方向查：${esc(c.direction || '')}</p>
          </div>`).join('')}
        </div>
        <div class="m3-fb-step"><b>第三步 · 三个当场探针，马上验一次</b>
          ${(fb.probes || []).map(p => `<div class="m3-check" data-probe="${p.id}">
            <div class="m3-check-h"><b>${esc(p.name)}</b></div>
            <p>${esc(p.ask || '')}</p>
            <p class="m3-mini">过关：${esc(p.pass || '')}　／　没过：${esc(p.fail || '')}　／　指向：${(p.points || []).join('、')}</p>
            <div class="m3-opts">${Object.entries(CHECK_LABEL).map(([v, t]) =>
    `<label class="m3-opt"><input type="radio" name="prb_${p.id}" value="${v}"><span>${t}</span></label>`).join('')}</div>
          </div>`).join('')}
        </div>
        <p class="m3-mini">自查结果会记录下来，下次复测可以对照。医疗与心理相关的方向只作提示，是否需要就医或咨询，请交给专业人士判断。</p>
      </div>
    </details>`;

  const restoreNote = readonly ? `
    <section class="card" style="border-color:#5eead455">
      <div class="row"><h2 style="margin:0">识别码恢复的报告</h2><span class="pill green">只读</span></div>
      <p class="muted">这是凭识别码找回的历史报告，内容与当时一致，不能修改。需要原始数据或人工核对，欢迎邮件联系 2714208602@qq.com。</p>
    </section>` : '';

  const navHTML = readonly ? `
    <div class="nav-row" style="margin-top:18px">
      <button class="btn" id="dlDetail" style="flex:1">下载逐题作答明细</button>
      <button class="btn primary" id="dlAnalysis" style="flex:1">下载分析报告（可交给AI）</button>
    </div>` : `
    <div class="nav-row" style="margin-top:18px">
      <button class="btn primary" id="nextFeedback" style="flex:1">我看完了，去反馈</button>
    </div>`;

  root.innerHTML = `
    <div class="flow-head">
      <div>
        <div class="step-kicker">MODULE 03 / 测评分析</div>
        <h1>把这次线索，放回学习现场。</h1>
        <p>先看单节点说明，再看综合分析。它们只描述这次作答里出现的线索，不是诊断、排名或选拔。</p>
      </div>
      <span class="pill">${esc(r.formName || '')}</span>
    </div>

    ${restoreNote}
    ${hintHTML}

    <div class="m3-tabs" role="tablist">
      <button class="m3-tab on" data-tab="single" role="tab" aria-selected="true">单节点说明</button>
      <button class="m3-tab" data-tab="all" role="tab" aria-selected="false">综合分析</button>
    </div>

    <section class="m3-panel" data-panel="single">
      ${answersHTML(journey.testDetail)}
      <div class="card">
        <div class="row"><h2 style="margin:0">单节点说明</h2><span class="pill">14 个节点</span></div>
        <p class="muted">每个节点回答四件事：这次看到了什么、可能是什么原因、平时和考试要注意什么、今天能做什么。红/黄/绿只表示这次线索的强弱，不是能力标签。分数显示为「专属分（合成分）」：专属分只看这个环节自己的题，判级以它为准；合成分含相邻环节的题，可能被连带拉低，仅作参考。</p>
        <div class="m3-note">${MACHINE_NOTE} 依据当前中学生题库的节点支持库与本次作答生成。</div>
        <div class="m3-node-list">${B.singleHTML}</div>
      </div>
    </section>

    <section class="m3-panel" data-panel="all" hidden>
      <div class="card">
        <div class="row"><h2 style="margin:0">综合分析</h2><span class="pill">沿流程链定位</span></div>
        <p class="muted">不是把 14 个节点相加，而是顺着前置门、接收—加工链、校正链、输出链和迁移链，找出这周最值得先动的地方。</p>
        <div class="m3-note">${MACHINE_NOTE}</div>
        ${B.overviewHTML}
      </div>

      <div class="card">
        <div class="row"><h2 style="margin:0">问题出在哪一环</h2><span class="pill">${(tree.attributed || []).length} 处</span></div>
        ${B.gateHTML}
        <div class="m3-attr-list">${B.attrHTML}</div>
      </div>

      ${B.subBlockHTML}
      ${B.comboBlockHTML}
      ${B.divBlockHTML}
      ${B.blindHTML}

      <div class="card">
        <div class="row"><h2 style="margin:0">这周先做哪一个</h2><span class="pill">${readonly ? '建议顺序' : '单选'}</span></div>
        <p class="muted">下面是系统按优先级排好的顺序。${readonly ? '第一条是系统推荐的本周起点。' : '<b>选一个作为本周起点</b>，下面的 7 天安排会跟着变。'}被前置拖累的环节只给观察级，不排在最前。</p>
        <div class="m3-plan-list">${B.planHTML}</div>
        <div class="m3-plan" id="m3days">${B.daysHTML}</div>
      </div>

      ${readonly ? '' : `
      <div class="card">
        <div class="row"><h2 style="margin:0">两个问题，帮我校准</h2><span class="pill">可跳过</span></div>
        <p class="muted">你的回答只用来改进这套判断规则，不影响这次的结论。</p>
        ${askHTML('m3locate', '上面的分析，定位到你自己的问题了吗？', '选“部分是”或“还没有”，下面会自动展开另一条路。')}
        ${askHTML('m3direction', '你已经有改善的方向和目标了吗？', '知道先做什么、做到什么程度算好。')}
      </div>`}

      ${fallbackHTML}

      <div class="card">
        <div class="m3-dim"><b>五个底层维度</b><p class="muted">只作对照，不改变节点分。</p>${B.dimHTML}${B.dimNoteHTML}</div>
      </div>
    </section>

    ${navHTML}`;

  // ── 交互 ─────────────────────────────────────────────────────
  const tabs = [...root.querySelectorAll('.m3-tab')];
  const panels = [...root.querySelectorAll('.m3-panel')];
  function showTab(name, focusNode) {
    tabs.forEach(t => { const on = t.dataset.tab === name; t.classList.toggle('on', on); t.setAttribute('aria-selected', String(on)); });
    panels.forEach(p => { p.hidden = p.dataset.panel !== name; });
    if (name === 'single' && focusNode) {
      const el = root.querySelector(`details[data-node="${focusNode}"]`);
      if (el) { el.open = true; setTimeout(() => el.scrollIntoView({ behavior: 'smooth', block: 'center' }), 40); }
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }
  tabs.forEach(tab => tab.addEventListener('click', () => showTab(tab.dataset.tab)));
  root.querySelectorAll('[data-goto-all]').forEach(b => b.addEventListener('click', () => showTab('all')));
  root.querySelectorAll('[data-goto-single]').forEach(b => b.addEventListener('click', () => {
    const id = b.dataset.gotoSingle; if (id) showTab('single', id);
  }));

  // 恢复视图无登录态：本地交互照常，但不回传任何反馈
  const send = async (payload) => {
    if (readonly) return;
    try { await sendAnalysisFeedback(payload); }
    catch (err) { toast('记录没保存上：' + err.message); }
  };

  // 建议单选 → 7 天计划联动
  root.querySelectorAll('input[name="m3plan"]').forEach(inp => inp.addEventListener('change', () => {
    const chosen = inp.value;
    const rest = plan.map(p => p.node).filter(n => n !== chosen);
    root.querySelector('#m3days').innerHTML = daysHTML(dayActionsOf(r, [chosen, ...rest].slice(0, 3)));
    root.querySelectorAll('.m3-plan-item').forEach(l => l.classList.toggle('picked', l.contains(inp) && inp.checked));
    send({ chosenPlan: chosen });
  }));
  const firstPlan = root.querySelector('input[name="m3plan"]:checked');
  if (firstPlan) firstPlan.closest('.m3-plan-item')?.classList.add('picked');

  // 判断选项 → 非“是”时自动展开兜底
  const fbEl = root.querySelector('#m3fallback');
  ['m3locate', 'm3direction'].forEach(name => {
    root.querySelectorAll(`input[name="${name}"]`).forEach(inp => inp.addEventListener('change', () => {
      root.querySelectorAll(`input[name="${name}"]`).forEach(x => x.closest('.m3-opt')?.classList.toggle('on', x.checked));
      send({ [name === 'm3locate' ? 'locate' : 'direction']: inp.value });
      if (inp.value !== 'yes' && fbEl) {
        fbEl.open = true;
        setTimeout(() => fbEl.scrollIntoView({ behavior: 'smooth', block: 'start' }), 60);
      }
    }));
  });

  // 兜底：场景 / 自查 / 探针
  root.querySelectorAll('[data-scene]').forEach(btn => btn.addEventListener('click', () => {
    const id = btn.dataset.scene;
    root.querySelectorAll('[data-scene]').forEach(b => b.classList.toggle('on', b === btn));
    const sc = (fb.scenes || []).find(s => s.id === id);
    const hint = root.querySelector('#m3scenehint');
    if (hint && sc) hint.textContent = `${sc.name}：${sc.hint || ''} 相关环节 ${(sc.chain || []).map(n => n + ' ' + nameOf(n.split('.')[0])).join('、')}。`;
    send({ fallback: { scene: id } });
  }));
  root.querySelectorAll('.m3-check[data-check]').forEach(box => {
    const nid = box.dataset.check;
    box.querySelectorAll('input').forEach(inp => inp.addEventListener('change', () => {
      box.querySelectorAll('.m3-opt').forEach(l => l.classList.toggle('on', l.contains(inp) && inp.checked));
      const dir = box.querySelector('.m3-check-dir');
      if (dir) dir.hidden = inp.value !== 'fail';
      send({ fallback: { checks: { [nid]: inp.value } } });
    }));
  });
  root.querySelectorAll('.m3-check[data-probe]').forEach(box => {
    const pid = box.dataset.probe;
    box.querySelectorAll('input').forEach(inp => inp.addEventListener('change', () => {
      box.querySelectorAll('.m3-opt').forEach(l => l.classList.toggle('on', l.contains(inp) && inp.checked));
      send({ fallback: { probe: pid + ':' + inp.value } });
    }));
  });

  if (readonly) {
    // 恢复视图：直接触发浏览器下载（识别码已在 journey 中）
    root.querySelector('#dlDetail')?.addEventListener('click', async e => {
      const b = e.currentTarget; b.disabled = true;
      try { const m = await import('./download.js'); await m.downloadTestDetail(journey); }
      catch (err) { toast(err.message); }
      b.disabled = false;
    });
    root.querySelector('#dlAnalysis')?.addEventListener('click', async e => {
      const b = e.currentTarget; b.disabled = true;
      try { const m = await import('./download.js'); await m.downloadAnalysis(journey); }
      catch (err) { toast(err.message); }
      b.disabled = false;
    });
  } else {
    root.querySelector('#nextFeedback')?.addEventListener('click', async e => {
      const b = e.currentTarget;
      b.disabled = true;
      try { await markModule3Viewed(); onNext(); }
      catch (err) { b.disabled = false; toast(err.message); }
    });
  }
}