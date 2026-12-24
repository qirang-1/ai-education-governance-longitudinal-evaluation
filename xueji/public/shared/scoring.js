// 学迹 v2.0 模块3 计分与判定（服务端 / 前端 / 离线模拟共用）
// 口径来源：server.mjs 原 computeResult（逐字保留）＋ docs/节点相互作用矩阵与判定逻辑树_20261209.md
// 本轮变更：①取消 count<3「题量不足」降级 ②flags 只提示不降级 ③新增 N03/N06/N12 细分
//          ④新增节点×维度路由与背离分析 ⑤新增判定树归因（真弱/拖累/连带/伪高）
//          ⑥新增组合判读与建议顺序 ⑦前置降级必带「回到单节点」提示
import { JUDGMENT } from './judgment.js';

const J = JUDGMENT;
const NODE_ORDER = J.nodeOrder;
const STRONG = J.statusBands.strong;   // 75
const MID = J.statusBands.mid;         // 50

const round1 = x => Math.round(x * 10) / 10;
const num = x => (x === null || x === undefined || Number.isNaN(Number(x)) ? null : Number(x));

// ---------------------------------------------------------------- 赋分方向校正（D-03）
// 题库存在两类反向题口径：现象题反向（Q001/J-A-27/S-B-27）norm 已预反转为降序；
// 通用题反向（AI-初-ZH-03 / AI-初-JY-02 / AI-初-JY-03）direction='反向' 但 norm 仍升序。
// 后者若直接取 o.norm，会得到「越常走神→专注力越高」。此处在计分层按 1−norm 反转，
// 不修改 data/bank.json，保证线上历史结果仍可对照。
const normsOf = it => (it.options || []).map(o => Number(o.norm || 0));
const isAsc = it => { const n = normsOf(it); return n.length > 1 && n.every((x, i) => i === 0 || n[i - 1] <= x); };
export function needsReverse(it) {
  return !!it && it.category === 'general' && it.direction === '反向' && isAsc(it);
}
export function effectiveNorm(it, o) {
  const v = Number(o?.norm || 0);
  return needsReverse(it) ? Math.round((1 - v) * 10000) / 10000 : v;
}
export function reverseGeneralIds(b, itemIds) {
  const imap = Object.fromEntries((b.items || []).map(i => [i.id, i]));
  return (itemIds || []).filter(id => needsReverse(imap[id]));
}
// 节点「专属题」：该节点权重 ≥0.4（即题目主贡献节点就是它）。
// 跨节点低权重题（0.1–0.3）会把节点自身功能稀释掉，故细分与专属分只取专属题。
const DEDICATED_MIN = 0.4;
const isDedicated = (it, nid) => Number(it?.nodeWeights?.[nid] || 0) >= DEDICATED_MIN;

export function statusOf(score) {
  if (score === null || score === undefined) return { key: 'na', cls: 'na', label: '本次未覆盖', short: '—' };
  if (score >= STRONG) return { key: 'strong', cls: 'green', label: '比较稳', short: '稳' };
  if (score >= MID) return { key: 'mid', cls: 'amber', label: '有点波动', short: '中' };
  return { key: 'weak', cls: 'red', label: '先留意', short: '弱' };
}

// ---------------------------------------------------------------- 基础计分（逐字保留原口径）
function baseScores(j, b) {
  const itemIds = j.test?.itemIds || [];
  const imap = Object.fromEntries((b.items || []).map(i => [i.id, i]));
  const answers = j.test?.answers || {};
  const nodeScores = {}, nodeCounts = {}, dimScores = {}, dimCounts = {};
  (b.nodes || []).forEach(n => { nodeScores[n.id] = null; nodeCounts[n.id] = 0; });
  (b.dims || []).forEach(d => { dimScores[d.id] = null; dimCounts[d.id] = 0; });
  const used = itemIds.map(id => imap[id]).filter(Boolean);
  (b.nodes || []).forEach(n => {
    let numr = 0, den = 0, cnt = 0;
    used.forEach(it => {
      if (it.category !== 'phenomenon' || !it.scoreable) return;
      const w = Number(it.nodeWeights?.[n.id] || 0); if (!w) return;
      const a = answers[it.id]; const o = (it.options || []).find(x => x.key === a); if (!o) return;
      numr += w * Number(o.norm || 0); den += w; cnt++;
    });
    nodeScores[n.id] = den ? Math.round(numr / den * 1000) / 10 : null;
    nodeCounts[n.id] = cnt;
  });
  (b.dims || []).forEach(d => {
    let numr = 0, den = 0, cnt = 0;
    used.forEach(it => {
      if (it.category !== 'general' || !it.scoreable) return;
      const w = Number(it.dimWeights?.[d.id] || 0); if (!w) return;
      const a = answers[it.id]; const o = (it.options || []).find(x => x.key === a); if (!o) return;
      numr += w * effectiveNorm(it, o); den += w; cnt++;
    });
    dimScores[d.id] = den ? Math.round(numr / den * 1000) / 10 : null;
    dimCounts[d.id] = cnt;
  });
  // 节点专属分（仅专属题等权平均）：用于识别「被跨节点低权重题稀释」的真实功能水平
  const nodeDedicated = {}, nodeDedicatedCounts = {};
  (b.nodes || []).forEach(n => {
    let sum = 0, cnt = 0;
    used.forEach(it => {
      if (it.category !== 'phenomenon' || !it.scoreable || !isDedicated(it, n.id)) return;
      const a = answers[it.id]; const o = (it.options || []).find(x => x.key === a); if (!o) return;
      sum += Number(o.norm || 0); cnt++;
    });
    nodeDedicated[n.id] = cnt ? round1(sum / cnt * 100) : null;
    nodeDedicatedCounts[n.id] = cnt;
  });
  return { itemIds, imap, answers, used, nodeScores, nodeCounts, dimScores, dimCounts, nodeDedicated, nodeDedicatedCounts };
}

// 注意力题判定＝字符匹配（2026-12-12 修订，用户授权）：
// 从题干提取「选择“目标短语”」，与所选选项的文本做字符比对；不再依赖 correct 选项字母。
// 这样即使题库 correct 字段录错（如 S-B-17 曾存 E 而题干要求 A），认真按题干作答也不会被误标。
export function attentionTarget(it) {
  const m = String(it?.stem || '').match(/选择[“"]([^”"]+)[”"]/);
  return m ? m[1].trim() : null;
}
export function attentionPassOf(it, answerKey) {
  const target = attentionTarget(it);
  const o = (it?.options || []).find(x => x.key === answerKey);
  if (target && o) return String(o.text || '').trim() === target;
  return !!answerKey && answerKey === it?.correct;   // 题干无目标短语时回落 correct
}

function baseQuality(j, used, answers) {
  const answerList = used.map(it => answers[it.id] || null);
  const durations = used.map(it => Number(j.test?.timing?.[it.id]?.activeMs || 0));
  const attention = used.filter(it => it.category === 'attention').map(it => ({
    id: it.id, stem: it.stem, answer: answers[it.id] || null, correct: it.correct || '',
    target: attentionTarget(it), pass: attentionPassOf(it, answers[it.id])
  }));
  const attentionWrong = attention.filter(a => a.answer && !a.pass).length;
  const answered = answerList.filter(Boolean).length;
  const fast = used.filter((it, i) => answerList[i] && durations[i] > 0 && durations[i] < 1200).length;
  let longest = 0, cur = 0, last = null;
  answerList.forEach(a => {
    if (!a) { cur = 0; last = null; return; }
    if (a === last) cur++; else { cur = 1; last = a; }
    longest = Math.max(longest, cur);
  });
  let pattern = null;
  for (let p = 2; p <= 4; p++) {
    if (answerList.length >= p * 3 && answerList.every((a, i) => a && a === answerList[i % p])) { pattern = p; break; }
  }
  const counts = {};
  answerList.filter(Boolean).forEach(a => counts[a] = (counts[a] || 0) + 1);
  const maxCount = answerList.filter(Boolean).length ? Math.max(...Object.values(counts)) : 0;
  const uniform = answerList.filter(Boolean).length >= 10 && maxCount / answerList.filter(Boolean).length >= .8;
  const totalMs = j.test?.durationMs || (j.test?.submittedAt && j.test?.startedAt ? j.test.submittedAt - j.test.startedAt : null);
  const flags = [];
  const unanswered = used.length - answered;
  if (unanswered) flags.push('有未答');
  if (fast >= Math.max(3, Math.ceil(used.length * .2))) flags.push('作答过快');
  if (longest >= 6) flags.push('直线作答');
  if (pattern) flags.push('规律作答');
  if (uniform) flags.push('位置偏好');
  if (attentionWrong >= 2) flags.push('注意力未过');
  else if (attentionWrong === 1) flags.push('注意力需复核');
  if (totalMs && totalMs < used.length * 1500) flags.push('总时偏短');
  return {
    quality: {
      flags: flags.length ? flags : ['未见明显异常'],
      answered, total: used.length, unanswered, attention, attentionWrong,
      attentionPass: attention.length ? attentionWrong === 0 : null,
      fastCount: fast, longest, pattern, uniform, totalMs,
      caveat: '这只是系统基于作答时长、注意力检查题和选项分布的简单判断，不是对真实答题质量的评估，也不作为诊断依据。'
    },
    totalMs, rawFlags: flags
  };
}

// ---------------------------------------------------------------- 细分节点（仅 N03 / N06 / N12）
export function computeSubScores(b, itemIds, answers) {
  const imap = Object.fromEntries((b.items || []).map(i => [i.id, i]));
  const idset = new Set(itemIds || []);
  const out = {};
  Object.entries(J.subnodes).forEach(([nid, subs]) => {
    out[nid] = subs.map(s => {
      let numr = 0, den = 0, cnt = 0;
      const usedItems = [];
      s.items.forEach(iid => {
        if (!idset.has(iid)) return;
        const it = imap[iid]; if (!it || !it.scoreable) return;
        // 只取该节点专属题（权重≥0.4）；跨节点低权重题不参与细分，避免稀释
        if (!isDedicated(it, nid)) return;
        const w = Number(it.nodeWeights?.[nid] || 0);
        const a = answers[iid]; const o = (it.options || []).find(x => x.key === a); if (!o) return;
        const v = Number(o.norm || 0);
        numr += v; den += 1; cnt++;   // 子分支内题目语义同质 → 等权平均
        usedItems.push({ id: iid, weight: w, answer: a, norm: v });
      });
      const inForm = s.items.filter(i => idset.has(i) && isDedicated(imap[i], nid));
      return {
        key: s.key, id: s.id, node: nid, name: s.name, order: s.order,
        score: den ? round1(numr / den * 100) : null,
        count: cnt, inFormCount: inForm.length, definedCount: s.items.length,
        covered: cnt > 0, items: usedItems,
        definition: s.definition, good: s.good, action: s.action, why: s.why,
        upstream: s.upstream, post: s.post, weakPresentation: s.weakPresentation
      };
    });
  });
  return out;
}

// ---------------------------------------------------------------- 节点×维度路由
export function computeRoute(b, itemIds) {
  const imap = Object.fromEntries((b.items || []).map(i => [i.id, i]));
  const dims = (b.dims || []).map(d => d.id);
  const route = {};
  NODE_ORDER.forEach(n => { route[n] = {}; dims.forEach(d => { route[n][d] = 0; }); });
  (itemIds || []).forEach(iid => {
    const it = imap[iid];
    if (!it || it.category !== 'phenomenon' || !it.scoreable) return;
    NODE_ORDER.forEach(n => {
      const w = Number(it.nodeWeights?.[n] || 0); if (!w) return;
      dims.forEach(d => { route[n][d] += w * Number(it.dimWeights?.[d] || 0); });
    });
  });
  // 归一：每个节点的路由权重和为 1（该节点现象题对各维度的相对贡献）
  NODE_ORDER.forEach(n => {
    const s = dims.reduce((a, d) => a + route[n][d], 0);
    dims.forEach(d => { route[n][d] = s ? Math.round(route[n][d] / s * 10000) / 10000 : 0; });
  });
  return route;
}

// ---------------------------------------------------------------- 背离分析
export function computeDivergence(nodeScores, dimScores, dimCounts, route, subScores, effective) {
  const dims = Object.keys(dimScores || {});
  const T = J.divergence.thresholds;
  const eff = effective || nodeScores;   // 判弱用有效分（专属为主），推算值仍用合成分
  const rows = [];
  dims.forEach(d => {
    const B = num(dimScores[d]);
    // A_d：以现象题路由权重加权节点合成分（口径不变，便于对照）
    let numr = 0, den = 0;
    const contrib = [];
    NODE_ORDER.forEach(n => {
      const s = num(nodeScores[n]); const w = route?.[n]?.[d] || 0;
      if (s === null || !w) return;
      numr += s * w; den += w;
      contrib.push({ node: n, route: w, score: num(eff[n]) ?? s, composite: s });
    });
    const A = den ? round1(numr / den) : null;
    const main = contrib.filter(c => c.route >= J.divergence.routeMinWeight).sort((a, b) => b.route - a.route);
    const row = {
      dim: d, A, B, D: (A !== null && B !== null) ? round1(A - B) : null,
      RMD: (A !== null && B !== null && (A + B) > 0) ? Math.round(Math.abs(A - B) / ((A + B) / 2) * 1000) / 1000 : null,
      dimCount: dimCounts?.[d] ?? 0,
      mainNodes: main.map(c => ({ node: c.node, route: Math.round(c.route * 1000) / 1000, score: c.score })),
      types: [], text: ''
    };
    if (A === null || B === null) { rows.push(row); return; }
    // T1 相对背离
    if (row.RMD > T.T1.rmd && Math.abs(row.D) >= T.T1.absD) {
      row.types.push('T1');
      row.text = row.D > 0
        ? `按节点表现推算的${d}约 ${A}，而通用题自述只有 ${B}（差 ${row.D} 分）。更像是「实际做得出来，但自己评价偏低」，或通用题问的场景与节点题不同。`
        : `通用题自述的${d}有 ${B}，但按节点表现推算只有 ${A}（差 ${Math.abs(row.D)} 分）。更像是「自评偏高，具体环节里有短板被平均掉了」。`;
    }
    // T2 维度虚高：主贡献节点弱，或主贡献节点的细分层弱（合成分掩盖单点弱）
    const weakMain = main.filter(c => c.score < MID);
    const mainIds = new Set(main.map(c => c.node));
    const weakSubs = Object.values(subScores || {}).flat()
      .filter(s => s.covered && mainIds.has(s.node) && s.score < MID)
      .sort((a, b2) => a.score - b2.score);
    row.weakSubs = weakSubs.map(s => ({ key: s.key, node: s.node, name: s.name, score: s.score }));
    if (B >= T.T2.dimAtLeast && (weakMain.length || weakSubs.length)) {
      row.types.push('T2');
      if (weakMain.length) {
        const w = weakMain[0];
        row.text += ` ${d}整体看着不低（${B}），但主贡献节点 ${w.node} 只有 ${w.score}——单点弱被其他节点掩盖了，定位要回到 ${w.node}。`;
        row.locate = w.node;
      } else {
        const s = weakSubs[0];
        row.text += ` ${d}整体看着不低（${B}），主贡献节点合成分也过得去，但 ${s.node} 里的「${s.name}」只有 ${s.score}——同一板块内两种分工作用被平均掉了，定位要回到 ${s.key}。`;
        row.locate = s.node; row.locateSub = s.id;
      }
    }
    // T3 维度虚低：全部主贡献节点强，且其细分层也无弱项
    if (B < T.T3.dimBelow && main.length && main.every(c => c.score >= T.T3.allAtLeast) && !weakSubs.length) {
      row.types.push('T3');
      row.text += ` ${d}自述偏低（${B}），但主贡献节点都在 ${T.T3.allAtLeast} 以上。可能是自评偏保守，或通用题场景与实际表现不同，先按节点结论行动。`;
    }
    row.triggered = row.types.length > 0;
    rows.push(row);
  });
  return {
    rows, triggered: rows.filter(r => r.triggered),
    note: J.divergence.note, caliber: J.divergence.caliber
  };
}

// ---------------------------------------------------------------- 判定树归因
const CHAIN_IDX = id => NODE_ORDER.indexOf(id);

function highPreOf(nid) {
  // 高影响前置：level>=3（高）且非禁止边；子分支边按其父节点计
  return J.edges.filter(e => e.to === nid && e.kind === 'pre' && !e.forbidden && e.level >= 3)
    .map(e => ({ from: e.from, via: e.via, mechanism: e.mechanism, strength: e.strength, scoreEffect: e.scoreEffect }));
}
function anyPreOf(nid) {
  return J.edges.filter(e => e.to === nid && e.kind === 'pre' && !e.forbidden)
    .map(e => ({ from: e.from, via: e.via, mechanism: e.mechanism, strength: e.strength, level: e.level, scoreEffect: e.scoreEffect }));
}
function postOf(nid) {
  return J.edges.filter(e => e.from === nid && e.kind === 'post' && !e.forbidden)
    .map(e => ({ to: e.to, via: e.via, mechanism: e.mechanism, strength: e.strength, level: e.level, scoreEffect: e.scoreEffect }));
}

function subScoreOf(subScores, key) {
  const [nid, sid] = key.split('.');
  const s = (subScores?.[nid] || []).find(x => x.id === sid);
  return s && s.covered ? s.score : null;
}
function scoreOf(nodeScores, subScores, key) {
  if (key.includes('.')) return subScoreOf(subScores, key);
  return num(nodeScores[key]);
}

function firstWeak(chain, nodeScores) {
  for (const id of chain) {
    const s = num(nodeScores[id]);
    if (s !== null && s < MID) return id;
  }
  return null;
}

export function runTree(nodeScores, subScores, quality, dedicated) {
  const ns = nodeScores;
  const ded = dedicated || {};
  const dedOf = id => num(ded[id]);
  const gateWeak = J.chains.gate.filter(id => { const s = num(ns[id]); return s !== null && s < MID; });
  const F = firstWeak(J.chains.receive, ns);
  const recvClean = J.chains.receive.every(id => { const s = num(ns[id]); return s === null || s >= MID; });
  const C = recvClean ? firstWeak(J.chains.correct, ns) : null;
  const Graw = firstWeak(J.chains.apply, ns);

  // 第4关 G=N11 的两个排除
  let G = Graw, redirect = null;
  if (G === 'N11') {
    const s07 = num(ns.N07), s03 = num(ns.N03);
    // N07 的合成分含 25 道题、其中 22 道是跨节点低权重题，会把「存放与索引」自身功能稀释。
    // 故同时看专属分（J-A-29 / S-A-29 / J-A-29改）：任一 <50 即认定存放环节真弱。
    const d07 = dedOf('N07');
    const n07Weak = (s07 !== null && s07 < MID) || (d07 !== null && d07 < MID);
    if (n07Weak) {
      redirect = {
        from: 'N11', to: 'N07', score: s07, dedicatedScore: d07,
        reason: d07 !== null && d07 < MID && (s07 === null || s07 >= MID)
          ? `调不出冒充读不懂：N07 合成分 ${s07} 看着过关，但它的专属题只有 ${d07}——压缩存放与索引这一步没做，先修存放，单练读题技巧无效。`
          : '调不出冒充读不懂：N07 弱时先修存放与索引，单练读题技巧无效。'
      };
      G = 'N07';
    }
    else if (s03 !== null && s03 < MID) { redirect = { from: 'N11', to: 'N03', reason: '概念连接问题：旧概念是应对逻辑的连接对象，需补概念＋应对链双轨。', dual: 'N11' }; }
  }

  const attributed = [];
  const push = (id, kind, reason, extra = {}) => {
    if (!attributed.some(a => a.node === id)) attributed.push({ node: id, kind, reason, ...extra });
  };

  // 第1关 前置门
  gateWeak.forEach(id => push(id, 'gate', id === 'N01'
    ? '身体状态决定接收通道开多大；通道没开全，后面每一环拿到的原料都缺。'
    : '情绪占住注意力资源，信息从源头就进不来。', { priority: true }));

  // 第2关 接收链
  if (F) {
    let reason = '';
    if (F === 'N03') reason = '图文/概念互译是可理解性地基；它弱时接收链普遍偏弱。';
    if (F === 'N04') reason = '处理过的信息没留住痕迹，后面复述与存放都缺原料。';
    if (F === 'N05') reason = '接收端：按关键字词调节反应与注意力分配、构建理解逻辑这一步没走通（不是答题能力问题）。';
    if (F === 'N06') reason = '复述加工环节失效，需展开机械/精细两态分别定位。';
    if (F === 'N07') reason = '知识没按规律压缩存放，调不出会冒充读不懂。';
    push(F, 'receive-first', reason, { chainFirst: true });
  }

  // 第3关 校正链
  if (C) {
    if (C === 'N08') push('N08', 'correct', '接收链都稳，缺的是复盘：没对照反馈区分对错理由。');
    if (C === 'N09') {
      const s02 = num(ns.N02);
      push('N09', 'correct', s02 !== null && s02 < MID
        ? '求助弱更像情绪性回避（不敢问），先处理开口难。'
        : '求助技能空白：不知道找谁、怎么开口。', { check: 'N02' });
    }
    if (C === 'N10') {
      const s03 = num(ns.N03);
      if (s03 !== null && s03 < MID) push('N03', 'receive-first', '换角度核对缺语义基础，回到 N03 概念翻译。', { viaGate: 3 });
      else push('N10', 'correct', '视角/表征互换训练不足。', { check: 'N03' });
    }
  }

  // 第4关 应用链
  if (G) {
    if (G === 'N07' && Graw === 'N11') push('N07', 'apply-redirect', redirect.reason, { redirect, dedicatedScore: dedOf('N07') });
    else if (G === 'N11') {
      const s03 = num(ns.N03);
      push('N11', 'apply-first', s03 !== null && s03 < MID
        ? '输出端应对逻辑构建不足，同时概念连接对象选错——双轨：补概念＋应对链训练。'
        : '输出端：识别信息后构建应对逻辑、分配知识点这一步没做（不是听课理解问题）。',
        { dual: s03 !== null && s03 < MID ? 'N03' : null, redirect });
    }
    else if (G === 'N12') push('N12', 'apply-first', '条件与模型配对失败，需展开 L1–L4 定位失败层。', { expandSub: true });
    else if (G === 'N13') {
      const a = num(ns.N11), b2 = num(ns.N12);
      const dragged = [a, b2].some(x => x !== null && x < MID);
      push('N13', 'apply-first', dragged ? '思路拖累：先修 N11/N12 再练表达。' : '输出习惯跳步：练讲题＋合卷自检。', { check: ['N11', 'N12'] });
    }
    else if (G === 'N14') {
      const a = num(ns.N12), b2 = num(ns.N13);
      const clean = [a, b2].every(x => x === null || x >= MID);
      push('N14', 'apply-first', clean ? '纯练习方式问题（只看不做）：重做＋新题复现。' : '按更早节点归因，迁移失败是连带。', { check: ['N12', 'N13'] });
    }
    else push(G, 'apply-first', '应用链首个低分节点。');
  }

  // 第5关 验伪四态：对所有低分/中分节点标注状态
  const states = {};
  NODE_ORDER.forEach(id => {
    const s = num(ns[id]); if (s === null) { states[id] = { state: 'na' }; return; }
    const hp = highPreOf(id).map(e => ({ ...e, score: num(ns[e.from]) })).filter(e => e.score !== null);
    const ap = anyPreOf(id).map(e => ({ ...e, score: num(ns[e.from]) })).filter(e => e.score !== null);
    const weakHigh = hp.filter(e => e.score < MID);
    const weakAny = ap.filter(e => e.score < MID);
    let state, drivers = [];
    if (s < MID) {
      if (weakHigh.length) { state = 'dragged'; drivers = weakHigh; }
      else if (weakAny.length && weakAny.some(e => e.level >= 2)) { state = 'dragged'; drivers = weakAny.filter(e => e.level >= 2); }
      else { state = 'trueWeak'; drivers = []; }
    } else if (s < STRONG) {
      if (weakAny.length) { state = 'collateral'; drivers = weakAny; }
      else { state = 'mid'; }
    } else {
      const gw = gateWeak.filter(g => g !== id);   // 前置门节点自身不算被自己拖累
      if (gw.length) { state = 'falseHigh'; drivers = gw.map(g => ({ from: g, mechanism: '前置门带宽性影响', level: 3 })); }
      else { state = 'strong'; }
    }
    // N05→N11 禁止：剔除任何以 N05 解释 N11 的驱动
    if (id === 'N11') drivers = drivers.filter(e => e.from !== 'N05');
    states[id] = { state, drivers, highPre: hp.map(e => e.from), score: s, dedicated: dedOf(id) };
  });

  // 细分展开
  const subFindings = [];
  Object.entries(subScores || {}).forEach(([nid, subs]) => {
    const parent = num(ns[nid]);
    subs.forEach(s => {
      if (!s.covered) return;
      const st = statusOf(s.score);
      const ups = (s.upstream || []).map(u => ({ node: u, score: num(ns[u]) })).filter(x => x.score !== null);
      const weakUp = ups.filter(x => x.score < MID);
      let verdict;
      if (s.score >= MID) verdict = 'ok';
      else if (weakUp.length) verdict = 'dragged';
      else verdict = 'trueWeak';
      subFindings.push({
        key: s.key, node: nid, id: s.id, name: s.name, score: s.score, count: s.count,
        status: st.key, parentScore: parent, verdict, weakUpstream: weakUp.map(x => x.node),
        upstream: ups, action: s.action, good: s.good, why: s.why, definition: s.definition
      });
    });
  });

  // N06 两态分流结论
  const s6a = subScoreOf(subScores, 'N06.6a'), s6b = subScoreOf(subScores, 'N06.6b');
  let n06Split = null;
  if (s6a !== null || s6b !== null) {
    const aWeak = s6a !== null && s6a < MID, bWeak = s6b !== null && s6b < MID;
    const s03 = num(ns.N03), s04 = num(ns.N04);
    if (aWeak && bWeak) n06Split = { mode: 'both', text: '机械与精细两态同时偏弱：先按 N04（留痕）→N05（注意力分配）顺序补上游，再练合书复述。', first: s04 !== null && s04 < MID ? 'N04' : 'N05' };
    else if (aWeak) n06Split = { mode: '6a', text: s04 !== null && s04 < MID ? '只有机械复述弱，且 N04 也弱——原材料没留住，先补留痕。' : '只有机械复述弱，N04/N05 尚可——是输出训练量不足，练「合书讲3句再补漏」。', first: s04 !== null && s04 < MID ? 'N04' : 'N06' };
    else if (bWeak) n06Split = { mode: '6b', text: s03 !== null && s03 < MID ? '只有精细复述弱，且 N03 弱——被概念翻译拖累，先修 N03。' : '只有精细复述弱，N03 不弱——是「背了没解」的习惯问题，练逐字词解释。', first: s03 !== null && s03 < MID ? 'N03' : 'N06' };
    else n06Split = { mode: 'ok', text: '机械与精细两态都稳，复述环节可依赖。', first: null };
  }

  // N12 四层定位
  const l12 = (subScores?.N12 || []).filter(s => s.covered);
  let n12Layer = null;
  if (l12.length) {
    const weakLayers = l12.filter(s => s.score < MID);
    const map = { L1: ['N07', 'N06'], L2: ['N03', 'N06'], L3: ['N10', 'N03'], L4: ['N09', 'N08'] };
    n12Layer = {
      layers: l12.map(s => ({ key: s.key, id: s.id, name: s.name, score: s.score, count: s.count })),
      uncovered: (subScores?.N12 || []).filter(s => !s.covered).map(s => ({ key: s.key, name: s.name, definedCount: s.definedCount })),
      firstWeak: weakLayers.length ? weakLayers.sort((a, b) => a.order - b.order)[0].id : null,
      upstreamOf: weakLayers.length ? map[weakLayers.sort((a, b) => a.order - b.order)[0].id] : []
    };
  }

  // N03 两库分流
  const sImg = subScoreOf(subScores, 'N03.形象库'), sCon = subScoreOf(subScores, 'N03.概念库');
  let n03Split = null;
  if (sImg !== null || sCon !== null) {
    const iW = sImg !== null && sImg < MID, cW = sCon !== null && sCon < MID;
    if (iW && cW) n03Split = { mode: 'both', text: '形象库与概念库都弱：新内容既挂不上例子，也归不出规律。先从「一个概念配一个自己的例子」做起。' };
    else if (iW) n03Split = { mode: 'image', text: '形象库弱、概念库尚可：能概括规律但举不出具体例子，抽象说法没有落点。补具象经验与图文互译。' };
    else if (cW) n03Split = { mode: 'concept', text: '概念库弱、形象库尚可：能举例但概括不出共同规律，题目只能孤立地记。练「这几题共同的地方是……」。' };
    else n03Split = { mode: 'ok', text: '形象库与概念库都稳，可理解性地基可依赖。' };
  }

  // 第6关 细分补位：节点合成分都过关，但细分层有真弱/被拖累 → 仍要给出定位
  // （用户要求：核心细分点 N03/N06/N12 必须分开，不能被合成分平均掉）
  subFindings.filter(s => s.score < MID).forEach(s => {
    if (attributed.some(a => a.node === s.node)) return;
    push(s.node, 'sub-only',
      s.verdict === 'dragged'
        ? `${s.name}（${s.key}）只有 ${s.score}，但上游 ${s.weakUpstream.join('/')} 也弱——先修上游，再回看这一层。`
        : `${s.name}（${s.key}）只有 ${s.score}，同板块另一层尚可——是这一层自己的分工没做到，不是整个环节都不行。`,
      { sub: s.id, subKey: s.key, verdict: s.verdict });
  });

  const hints = (quality?.flags || []).filter(f => f !== '未见明显异常')
    .map(f => ({ flag: f, policy: 'hint', text: J.flagsPolicy.globalRule }));

  const subWeak = subFindings.some(s => s.score < MID);
  return {
    gateWeak, F, C, G, Graw, redirect, attributed, states, subFindings,
    n06Split, n12Layer, n03Split, hints, dedicated: ded,
    backToSingle: gateWeak.length > 0,
    backToSingleText: J.tree[1].text,
    healthy: !gateWeak.length && !F && !C && !G && !subWeak
  };
}

// ---------------------------------------------------------------- 组合判读
function cmp(s, op, v) {
  if (op === '<') return s < v;
  if (op === '>=') return s >= v;
  if (op === '<=') return s <= v;
  if (op === '>') return s > v;
  return false;
}
function evalPred(pred, nodeScores, subScores, dedicated) {
  // key 支持三种：Nxx（合成分）、Nxx.子分支（细分分）、Nxx@ded（专属题分）
  const get = k => k.endsWith('@ded') ? num(dedicated?.[k.slice(0, -4)]) : scoreOf(nodeScores, subScores, k);
  const allOf = list => (list || []).every(([k, op, v]) => { const s = get(k); return s !== null && cmp(s, op, v); });
  if (!allOf(pred.all)) return false;
  if (pred.any && !pred.any.some(allOf)) return false;
  if (pred.recvAllBelow !== undefined) {
    const arr = J.chains.receive.map(get).filter(x => x !== null);
    if (!arr.length || !arr.every(x => x < pred.recvAllBelow)) return false;
  }
  if (pred.receiveAllAtLeast !== undefined) {
    const arr = J.chains.receive.map(get).filter(x => x !== null);
    if (!arr.length || !arr.every(x => x >= pred.receiveAllAtLeast)) return false;
  }
  if (pred.lowestIs) {
    const all = NODE_ORDER.map(n => ({ n, s: get(n) })).filter(x => x.s !== null);
    if (!all.length) return false;
    const min = all.slice().sort((a, b) => a.s - b.s)[0];
    if (min.n !== pred.lowestIs) return false;
  }
  return true;
}

export function matchCombos(nodeScores, subScores, dedicated) {
  return J.combos.filter(c => evalPred(c.pred, nodeScores, subScores, dedicated))
    .map(c => ({ id: c.id, pattern: c.pattern, signature: c.signature, first: c.first, text: c.text, action: c.action }));
}

// ---------------------------------------------------------------- 建议顺序（可单选）
export function buildPlan(tree, nodeScores, subScores, combos, b) {
  const ns = nodeScores;
  const support = b?.support || {};
  const nameOf = id => (b?.nodes || []).find(n => n.id === id)?.name || J.nodes[id]?.name || id;
  const actionOf = id => support[id]?.context?.action || J.nodes[id]?.selfRole || '';
  const goodOf = id => support[id]?.context?.explain || '';
  const cand = [];
  const add = (id, why, level, sub) => {
    if (!id) return;
    // 同一节点只保留一条：细分条目优先于节点级条目（用户要求核心细分必须分开呈现）
    const same = cand.findIndex(c => c.node === id);
    if (same >= 0) {
      const prev = cand[same];
      if (sub && !prev.sub) cand[same] = { ...prev, sub, why, level: prev.level === 'must' ? 'must' : level,
        action: subScoreObj(subScores, sub)?.action || prev.action,
        good: subScoreObj(subScores, sub)?.good || prev.good,
        score: scoreOf(ns, subScores, `${id}.${sub}`) };
      return;
    }
    cand.push({
      node: id, name: nameOf(id), sub: sub || '', level,
      why, action: sub ? (subScoreObj(subScores, sub)?.action || actionOf(id)) : actionOf(id),
      good: sub ? (subScoreObj(subScores, sub)?.good || '') : goodOf(id),
      score: sub ? scoreOf(ns, subScores, `${id}.${sub}`) : num(ns[id])
    });
  };
  // 1 前置门最优先
  tree.gateWeak.forEach(id => add(id, '通道没开全，方法类训练拿不到原料；先恢复身体/情绪状态。', 'must'));
  // 2 组合判读的首干预
  combos.forEach(c => {
    const id = (c.first || '').match(/N\d{2}/)?.[0];
    if (id) add(id, `命中组合「${c.pattern}」：${c.text}`, 'must');
  });
  // 3 判定树归因节点（真弱优先，拖累只给观察级）
  tree.attributed.forEach(a => {
    const st = tree.states[a.node]?.state;
    add(a.node, a.reason, st === 'dragged' ? 'observe' : 'core');
  });
  // 4 细分真弱
  tree.subFindings.filter(s => s.verdict === 'trueWeak').forEach(s => {
    add(s.node, `${s.name}（${s.key}）真弱：${s.why}`, 'core', s.id);
  });
  // 5 全链健康 → 保持性
  if (!cand.length) {
    const best = NODE_ORDER.map(n => ({ n, s: num(ns[n]) })).filter(x => x.s !== null).sort((a, b) => a.s - b.s)[0];
    if (best) add(best.n, '这次没有明显低分节点。选一个最想更稳的环节做一周小实验即可。', 'keep');
    else add('N06', '本次覆盖有限，先从一个最小动作开始。', 'keep');
  }
  const order = { must: 0, core: 1, observe: 2, keep: 3 };
  cand.sort((a, b2) => (order[a.level] - order[b2.level]) || ((a.score ?? 100) - (b2.score ?? 100)));
  const plan = cand.slice(0, 4).map((c, i) => ({ ...c, rank: i + 1, recommended: i === 0 }));
  return { plan, all: cand };
}
function subScoreObj(subScores, sid) {
  for (const arr of Object.values(subScores || {})) {
    const f = arr.find(x => x.id === sid); if (f) return f;
  }
  return null;
}

// ---------------------------------------------------------------- 兜底（定位不出时）
export function buildFallback(tree, nodeScores) {
  const weak = NODE_ORDER.filter(n => { const s = num(nodeScores[n]); return s !== null && s < MID; });
  const mid = NODE_ORDER.filter(n => { const s = num(nodeScores[n]); return s !== null && s >= MID && s < STRONG; });
  const focus = [...weak, ...mid].slice(0, 6);
  const checks = J.fallback.checks.filter(c => focus.includes(c.node));
  return {
    scenes: J.fallback.scenes, probes: J.fallback.probes,
    checks: checks.length ? checks : J.fallback.checks.slice(0, 4),
    text: '如果上面的归因还是对不上你的真实感受，按下面三步走：先选一个最像你的场景，再做对应自查，最后用三个当场探针验证。自查结果会记录下来，便于下次复测对照。'
  };
}

// ---------------------------------------------------------------- 自评盲区（情境题＋节点对照题，2026-12-12 新增）
// 题库 machineAnchor 既定口径（不计分、不降级，有问题时才呈现）：
// 节点对照题：选B＋对应节点有效分<50 → 高置信断点；仅节点分低 → 待观察；
//             仅选B而节点分≥50 → 自评矛盾（优先访谈）；选D → 证据缺失；选C → 情境分化（只记录）。
// 情境题：选到B或更低解释层级 → 观察线索；与 N04/N14 低分同时出现 → 高置信。
// N05→N11 禁止边同样适用于此处的文字归因（不做跨端归因）。
export function computeBlindSpots(b, itemIds, answers, effective) {
  const imap = Object.fromEntries((b.items || []).map(i => [i.id, i]));
  const eff = id => num(effective?.[id]);
  const nameOf = id => (b.nodes || []).find(n => n.id === id)?.name || J.nodes[id]?.name || id;
  const refs = [], scenarios = [], missing = [], mixed = [];
  (itemIds || []).forEach(iid => {
    const it = imap[iid]; if (!it) return;
    const a = answers[iid];
    if (it.category === 'reference') {
      const nid = it.nodeId; if (!nid) return;
      const s = eff(nid);
      const opt = (it.options || []).find(o => o.key === a);
      const row = { item: iid, node: nid, nodeName: nameOf(nid), answer: a || null, answerText: opt?.text || '', nodeScore: s };
      if (a === 'D') { row.state = 'missing'; missing.push(row); return; }
      if (a === 'C') { row.state = 'mixed'; mixed.push(row); return; }
      if (a === 'B' && s !== null && s < MID) {
        row.state = 'confirmed';
        row.text = `你自己也选了「${opt?.text || '偏弱状态'}」，而 ${nid} ${nameOf(nid)} 这次的专属题表现确实偏弱（${s}）——两条线索指向同一处，这个断点比较可信，优先处理。`;
        refs.push(row);
      } else if (a === 'B' && (s === null || s >= MID)) {
        row.state = 'contradiction';
        row.text = s === null
          ? `你选了「${opt?.text || '偏弱状态'}」，但本卷没有测到 ${nid} ${nameOf(nid)} 的题目，无法互证——先按你的感受留意，下次复测补上这一环。`
          : `你选了「${opt?.text || '偏弱状态'}」，但 ${nid} ${nameOf(nid)} 的专属题表现并不弱（${s}）——自评和实测对不上。可能是最近情境特殊，也可能是题目场景没覆盖到你的情况；建议优先访谈核实，不急着下结论。`;
        refs.push(row);
      } else if (a !== 'B' && s !== null && s < MID) {
        row.state = 'watch';
        row.text = `${nid} ${nameOf(nid)} 这次专属题表现偏弱（${s}），但你自评没有选到弱态——可能是没察觉（自评盲区），也可能自评更准。先观察一周，用该节点的小动作自测一次再定。`;
        refs.push(row);
      }
      // 选A且节点分不弱 → 一致，不输出
    } else if (it.category === 'scenario') {
      const opt = (it.options || []).find(o => o.key === a);
      const lowLevel = a === 'B' || a === 'C';   // B或更低解释层级（SC-91只有A/B；SC-92的C=只能背诵）
      if (!lowLevel || !a) return;
      const weak04 = eff('N04') !== null && eff('N04') < MID;
      const weak14 = eff('N14') !== null && eff('N14') < MID;
      const high = weak04 || weak14;
      scenarios.push({
        item: iid, answer: a, answerText: opt?.text || '', stem: it.stem,
        state: high ? 'confirmed' : 'watch',
        related: [weak04 ? 'N04' : null, weak14 ? 'N14' : null].filter(Boolean),
        text: high
          ? `你在情境题里选了「${opt?.text || ''}」，同时 ${[weak04 ? 'N04 意识留痕' : null, weak14 ? 'N14 劳动致知' : null].filter(Boolean).join('、')} 的专属题表现也偏弱——「感觉会了但没真会」的线索比较可信，建议用对应节点的当场探针验证一次。`
          : `你在情境题里选了「${opt?.text || ''}」——这是一条「自己可能没察觉」的观察线索。相关节点这次不弱，先不下结论，留意一周即可。`
      });
    }
  });
  const findings = [...refs, ...scenarios];
  const order = { confirmed: 0, contradiction: 1, watch: 2 };
  findings.sort((x, y) => (order[x.state] ?? 3) - (order[y.state] ?? 3));
  return {
    findings, missing, mixed,
    triggered: findings.length > 0,
    note: '自评盲区分析只对照「你自己怎么说」和「专属题怎么表现」，不计分、不降级；对不上时优先核实，不直接下结论。'
  };
}

// ---------------------------------------------------------------- 主入口
export function computeResult(j, b) {
  const base = baseScores(j, b);
  const { used, answers, nodeScores, nodeCounts, dimScores, dimCounts } = base;
  const { quality, totalMs, rawFlags } = baseQuality(j, used, answers);

  // 判级口径（2026-12-12 修订，用户授权）：专属分为主、合成分为辅。
  // 合成分 Σ(w·norm)/Σw 会被跨节点低权重题稀释（单题偏离可拖低多个节点），
  // 故状态判级/判定树/组合/建议排序一律用有效分＝专属分（无专属题时回落合成分）。
  // 合成分低但专属分稳 → 标「被相邻题连带」，不判弱。呈现格式：专属分（合成分）。
  const nodeEffective = {}, nodeDiluted = {};
  NODE_ORDER.forEach(n => {
    const comp = num(nodeScores[n]), ded = num(base.nodeDedicated[n]);
    nodeEffective[n] = ded !== null ? ded : comp;
    nodeDiluted[n] = comp !== null && ded !== null && comp < MID && ded >= MID;
  });

  const nodeList = (b.nodes || []).map(n => ({ id: n.id, name: n.name, score: nodeScores[n.id], count: nodeCounts[n.id], dedicated: base.nodeDedicated[n.id], dedicatedCount: base.nodeDedicatedCounts[n.id], effective: nodeEffective[n.id], diluted: !!nodeDiluted[n.id] }));
  const weak = nodeList.filter(n => n.effective !== null && n.effective < MID).sort((a, b2) => a.effective - b2.effective);
  const top = nodeList.filter(n => n.effective !== null).sort((a, b2) => a.effective - b2.effective).slice(0, 3);
  const priority = [
    ...(nodeEffective.N01 !== null && nodeEffective.N01 < MID ? ['N01'] : []),
    ...(nodeEffective.N02 !== null && nodeEffective.N02 < MID ? ['N02'] : [])
  ];

  const subScores = computeSubScores(b, base.itemIds, answers);
  const route = computeRoute(b, base.itemIds);
  const divergence = computeDivergence(nodeScores, dimScores, dimCounts, route, subScores, nodeEffective);
  const tree = runTree(nodeEffective, subScores, quality, base.nodeDedicated);
  const combos = matchCombos(nodeEffective, subScores, base.nodeDedicated);
  const plan = buildPlan(tree, nodeEffective, subScores, combos, b);
  const fallback = buildFallback(tree, nodeEffective);
  const blindSpots = computeBlindSpots(b, base.itemIds, answers, nodeEffective);

  // 轻量提示（不降级）
  const hints = [];
  if (rawFlags.length) hints.push({ kind: 'flags', text: '这次作答有几个过程信号（' + rawFlags.join('、') + '）。下面的分析照常给出，你可以对照自己的真实状态取用。' });
  const uncoveredSubs = Object.values(subScores).flat().filter(s => !s.covered);
  if (uncoveredSubs.length) hints.push({ kind: 'sub-coverage', text: '细分环节里有 ' + uncoveredSubs.map(s => s.name).join('、') + ' 本卷未测到，相关分层只作提示。' });
  const thinDims = Object.entries(dimCounts).filter(([, c]) => c > 0 && c < 4).map(([d]) => d);
  if (thinDims.length) hints.push({ kind: 'dim-sample', text: '通用题样本较薄（' + thinDims.join('、') + '），维度对照只作线索，不作定论。' });

  return {
    formId: j.test?.formId, formName: j.test?.formName,
    submittedAt: j.test?.submittedAt, durationMs: totalMs,
    nodeScores, nodeCounts, dimScores, dimCounts,
    nodeDedicated: base.nodeDedicated, nodeDedicatedCounts: base.nodeDedicatedCounts,
    nodeEffective, nodeDiluted, blindSpots,
    reversedGeneralItems: reverseGeneralIds(b, base.itemIds),
    nodes: nodeList, weak, top, priority,
    counts: { answered: quality.answered, total: used.length },
    quality,
    groups: b.groups || [],
    support: b.support || {},
    caveat: '这是一次学习状态线索整理，不是诊断、排名或选拔。',
    // 本轮新增
    engineVersion: J.version,
    subScores, route, divergence, tree, combos, plan: plan.plan, planAll: plan.all,
    fallback, hints,
    judgment: {
      nodeOrder: NODE_ORDER, chains: J.chains, subnodes: J.subnodes,
      tree: J.tree, divergenceRules: J.divergence.thresholds,
      caliber: J.divergence.caliber, flagsPolicy: J.flagsPolicy.globalRule,
      fallbackScenes: J.fallback.scenes, fallbackProbes: J.fallback.probes, fallbackChecks: J.fallback.checks
    }
  };
}

export { JUDGMENT };