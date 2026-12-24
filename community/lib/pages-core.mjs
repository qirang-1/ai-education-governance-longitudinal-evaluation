import { content, nodeLabel, uploadsFor, samplesData, getSample, samplePair, SEGMENTS } from './data.mjs';
import { workspacePage, e, attr, badge, linkButton, uploadItem } from './layout.mjs';
import { sectionHead, details, scoreBand, bandBadge, bar, emptyState } from './ui.mjs';

export function frameworkPage({ notice = '', error = '' } = {}) {
  const f = content.framework;
  const uses = f.uses || [];
  const use4 = f.use4Demo || {};
  const tool = f.tool || {};
  const main = `
<section class="policy-panel">
  <div class="policy-label">政策原文 · 仅说明</div>
  <blockquote>“${e(f.policyQuote)}”</blockquote>
  <div class="source">出处：${e(f.policySource)}</div>
  <div class="direction-grid">
    ${(f.evaluationDirections || []).map(d => `<div class="direction"><b>${e(d.title)}</b><p>${e(d.text)}</p></div>`).join('')}
  </div>
  <div class="identity-line"><strong>我们提供什么</strong><span>${e(f.identity)}</span></div>
</section>

<section class="block">
  ${sectionHead('用途', '五类用途与本次演示落点')}
  <p class="muted">本页只作框架与用途说明，不是共建内容页。下表让每个用途都能找到本次演示中的具体位置。</p>
  <div class="use-list">
    ${uses.map(u => `<article class="use-row">
      <div class="use-no">0${u.no}</div>
      <div class="use-main">
        <h3>${e(u.title)} ${badge(u.state || '说明', 'badge-ghost')}</h3>
        <p>${e(u.text)}</p>
        <div class="use-link"><a href="${attr(u.path)}">${e(u.pathLabel)} →</a></div>
      </div>
    </article>`).join('')}
  </div>
</section>

<section class="demo-classification" id="use-4-demo">
  <div class="section-head">
    <div><div class="section-kicker">第4项用途</div><h2>${e(use4.title || '演示性展开')}</h2></div>
    <div class="section-actions">${badge('仅演示 · 非真实分类', 'badge-warm')}</div>
  </div>
  <p class="muted">${e(use4.notice || '仅作演示，不是真实分类，也不是学生需求识别、诊断或资源分发依据。')}</p>
  <div class="demo-groups">
    ${(use4.groups || []).map(g => `<section class="demo-group">
      <h3>${e(g.title)}</h3>
      ${(g.items || []).map(it => `<div class="demo-item"><b>${e(it.name)}</b><p>${e(it.text)}</p></div>`).join('')}
    </section>`).join('')}
  </div>
</section>

<section class="block">
  ${sectionHead('框架说明书', '补充说明与边界')}
  ${details('为什么需要这个框架', `<div class="qa-grid">${(f.rationale || []).map(r => `<div class="qa"><b>${e(r.problem)}</b><p>${e(r.response)}</p></div>`).join('')}</div>`, 'fold-soft')}
  ${f.n05n11?.rows ? `<section class="subblock"><h3>${e(f.n05n11.title)}</h3><div class="table-scroll"><table><thead><tr><th>对照项</th><th>N05 关键字词分析（听课抓重点）</th><th>N11 读题提炼（读懂题目要什么）</th></tr></thead><tbody>${f.n05n11.rows.map(r => `<tr><td>${e(r.label)}</td><td>${e(r.n05)}</td><td>${e(r.n11)}</td></tr>`).join('')}</tbody></table></div></section>` : ''}
  <section class="subblock"><h3>三条设计原则</h3><div class="three-grid">${(f.principles || []).map(p => `<div><b>${e(p.title)}</b><p>${e(p.text)}</p></div>`).join('')}</div></section>
  <section class="subblock"><h3>${e(f.aiBoundary?.title || 'AI参考边界')}</h3><ul class="plain-list">${(f.aiBoundary?.items || []).map(x => `<li>${e(x)}</li>`).join('')}</ul></section>
  <section class="subblock"><h3>工具样品</h3><p><b>${e(tool.name || '通用学习过程卡点测评')}</b></p><p class="muted">${e(tool.description || '')}</p><p class="muted">${e(tool.applicability || '')}</p><ul class="plain-list">${(tool.limits || []).map(x => `<li>${e(x)}</li>`).join('')}</ul><p><a href="${attr(tool.url || content.site.assessmentUrl)}" target="_blank" rel="noopener">打开通用测试 →</a></p></section>
  <section class="subblock"><h3>边界声明</h3><ul class="plain-list">${(f.boundaries || []).map(x => `<li>${e(x)}</li>`).join('')}</ul></section>
</section>
`;
  return workspacePage({
    section: 'framework', page: 'framework', mode: 'subject-node',
    crumb: ['五育大纲', '智育 · 自适应学习区', '框架与用途'],
    kicker: '智育 · 框架说明', title: '框架与用途', description: `本页仅作说明与索引，不是共建内容页。${badge('仅说明 · 非共建', 'badge-warm')}`,
    actions: linkButton('/overview/flow', '查看节点结构', 'btn ghost'),
    main, notice, error
  });
}

export function flowPage({ notice = '', error = '' } = {}) {
  const main = `
<section class="flow-intro">
  <p>仅展示 14 个主节点的顺式路径。六段分组用于说明结构，节点顺序不变；回路、失效分支与断流情况不在本图呈现。</p>
  <p class="muted">点击任一节点查看该节点的边界定义。</p>
</section>
<div class="flow">
  ${(content.segments || []).map(seg => `<section class="flow-segment">
    <header class="flow-segment-head"><span>${e(seg.title)}</span><small>${e(seg.sub || '')}</small></header>
    ${(seg.nodes || []).map(id => {
      const n = content.nodes?.[id] || {};
      return `<a class="flow-node" href="/overview/flow/${encodeURIComponent(id)}">
        <span class="flow-id">${e(id)}</span>
        <span class="flow-text"><b>${e(n.name || id)}</b><small>${e(n.plain || '')}</small></span>
        ${(n.boundarySplits || []).length ? '<span class="flow-split">内嵌细分</span>' : ''}
        <span class="flow-arrow" aria-hidden="true">→</span>
      </a>`;
    }).join('')}
  </section>`).join('')}
</div>
<p class="footnote">节点边界定义出处：${e(content.framework?.boundarySource?.file || '解释说明V3节点说明')} · 节点说明列。N12 四层结构位见自适应学习区；节点边界页不展开。</p>
`;
  return workspacePage({
    section: 'overview', page: 'flow', mode: 'subject-node',
    crumb: ['五育大纲', '智育 · 自适应学习区', '总览', '框架结构总览'],
    kicker: '总览', title: '框架结构总览', description: '六段分组下十四主节点的顺式路径，不展示回路。',
    thisPage: 'flow', main, notice, error
  });
}

export function boundaryPage(nodeId, { notice = '', error = '' } = {}) {
  const n = content.nodes?.[nodeId];
  if (!n) return null;
  const splits = n.boundarySplits || [];
  const main = `
<section class="boundary-sheet">
  <div class="source-line">边界定义（节点说明的边界部分原文照录）· 来源：${e(content.framework?.boundarySource?.file || '解释说明V3节点说明')} · 节点说明列</div>
  <div class="definition">${e(n.boundary || '（暂无边界定义原文）')}</div>
  ${n.boundaryNote ? `<p class="note-line">照录说明：${e(n.boundaryNote)}</p>` : ''}
  ${splits.length ? `<section class="subblock"><h3>节点说明内嵌细分（边界定义原文）</h3>
    ${splits.map(sp => `<article class="split-block"><h4>${e(sp.name)}</h4><p>${e(sp.text || '')}</p>${sp.upstream ? `<p class="muted">偏弱时回溯：${e(sp.upstream)}</p>` : ''}</article>`).join('')}
    ${n.boundarySplitsNote ? `<p class="muted">${e(n.boundarySplitsNote)}</p>` : ''}
  </section>` : ''}
  <p class="footnote">仅显示节点说明中的边界定义。现象后果句等非边界表述已移出本页，作为待共同验证修改内容；N01/N02 现仅有机制句，完整边界定义待共同验证生成。</p>
  ${nodeId === 'N12' ? '<p class="footnote">N12 四层结构位在自适应学习区作为学习结构与资源位置呈现，不进入本边界定义页。</p>' : ''}
  <p><a href="/overview/flow">← 返回框架结构总览</a></p>
</section>`;
  return workspacePage({
    section: 'overview', page: 'boundary', mode: 'subject-node',
    crumb: ['五育大纲', '智育 · 自适应学习区', '总览', '框架结构总览', nodeLabel(nodeId)],
    kicker: '节点边界定义', title: nodeLabel(nodeId), description: '仅显示边界定义，不展开达标参照或现象后果。',
    main, notice, error
  });
}

function radarSvg(dimScores) {
  const dims = ['专注力', '理解力', '记忆力', '思维力', '执行力'];
  const vals = dims.map(d => Math.max(0, Math.min(100, Number(dimScores?.[d]) || 0)));
  const cx = 170, cy = 150, R = 103;
  const pt = (i, r) => {
    const a = -Math.PI / 2 + i * 2 * Math.PI / 5;
    return [cx + r * Math.cos(a), cy + r * Math.sin(a)];
  };
  const ring = (r) => `<polygon points="${[0,1,2,3,4].map(i => pt(i, r).map(n => n.toFixed(1)).join(',')).join(' ')}" class="radar-ring" />`;
  const axes = dims.map((_, i) => { const [x, y] = pt(i, R); return `<line x1="${cx}" y1="${cy}" x2="${x.toFixed(1)}" y2="${y.toFixed(1)}" class="radar-axis" />`; }).join('');
  const labels = dims.map((d, i) => {
    const [x, y] = pt(i, R + 22);
    return `<text x="${x.toFixed(1)}" y="${y.toFixed(1)}" text-anchor="middle" dominant-baseline="middle" class="radar-label">${e(d)} ${Math.round(vals[i])}</text>`;
  }).join('');
  const pts = vals.map((v, i) => pt(i, R * v / 100));
  const poly = pts.map(p => p.map(n => n.toFixed(1)).join(',')).join(' ');
  const dots = pts.map(p => `<circle cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="3.2" class="radar-dot" />`).join('');
  return `<svg class="radar" viewBox="0 0 340 300" role="img" aria-label="五维水平对照雷达图">
    ${ring(25)}${ring(50)}${ring(75)}${ring(100)}${axes}
    ${labels}
    <polygon points="${poly}" class="radar-data" />${dots}
  </svg>`;
}
function sampleLabel(s) {
  return s?.label || `${s?.learnerLabel || s?.id || ''}${s?.timepoint ? ' · ' + s.timepoint : ''}`;
}
function nodeEffective(sample, id) {
  const r = sample?.result || {};
  if (r.nodeEffective && r.nodeEffective[id] != null) return Number(r.nodeEffective[id]);
  if (Array.isArray(r.nodes)) {
    const hit = r.nodes.find(n => n.id === id);
    if (hit) return Number(hit.effective ?? hit.score);
  }
  return Number(r.nodeScores?.[id] ?? NaN);
}

export function profilePage({ sampleId, notice = '', error = '' } = {}) {
  const sample = getSample(sampleId);
  const res = sample?.result || {};
  const pair = samplePair(sample);
  const sortedPair = [...pair].sort((a, b) => {
    const order = (x) => x.timepoint === '初测' ? 0 : x.timepoint === '复测' ? 2 : 1;
    return order(a) - order(b);
  });
  const initial = sortedPair.find(x => x.timepoint === '初测') || sortedPair[0];
  const retest = sortedPair.find(x => x.timepoint === '复测') || sortedPair.find(x => x.id !== initial?.id);
  const plan = (res.plan || []).slice(0, 4);
  const weak = (res.weak || []).slice(0, 4);
  const sampleNote = sample ? `${sampleLabel(sample)}｜${sample.stage || ''}${sample.grade ? ' · ' + sample.grade : ''}｜${sample.timepoint || ''}` : '';
  const radar = radarSvg(res.dimScores || {});
  const nodeRows = SEGMENTS.map(seg => {
    const rows = (seg.nodes || []).map(id => {
      const eff = nodeEffective(sample, id);
      const s = Number.isFinite(eff) ? eff : 0;
      const n = content.nodes?.[id] || {};
      const rawScore = res.nodeScores?.[id];
      const dedicated = res.nodeDedicated?.[id];
      const b = scoreBand(s);
      const nname = content.nodes?.[id]?.name || n.name || id;
      return `<div class="node-profile-row">
        <div class="node-profile-name"><span class="node-code">${e(id)}</span><b>${e(nname)}</b>${res.nodeDiluted?.[id] ? badge('连带', 'badge-ghost') : ''}</div>
        <div class="node-profile-bar">${bar(s, 'bar-' + (s < 50 ? 'low' : s < 75 ? 'mid' : 'high'))}</div>
        <div class="node-profile-score"><strong>${Math.round(Number(dedicated ?? rawScore ?? s))}</strong><small>${dedicated != null ? '专属分' : '合成分'}${dedicated != null && rawScore != null ? '（合成分 ' + Math.round(Number(rawScore)) + '）' : ''}</small></div>
        <div class="node-profile-band">${bandBadge(s)}</div>
      </div>`;
    }).join('');
    return `<section class="portrait-chain">
      <header class="portrait-chain-head"><h3>${e(seg.title)}</h3><span>${e(seg.sub || '')}</span></header>
      ${rows}
    </section>`;
  }).join('');
  const compareRows = initial && retest ? SEGMENTS.map(seg => `<tbody><tr><th colspan="4" class="compare-chain">${e(seg.title)}</th></tr>${(seg.nodes || []).map(id => {
    const a = Number(initial.result?.nodeEffective?.[id] ?? NaN);
    const b = Number(retest.result?.nodeEffective?.[id] ?? NaN);
    const has = Number.isFinite(a) && Number.isFinite(b);
    const d = has ? b - a : NaN;
    return `<tr><td>${e(id)} ${e(content.nodes?.[id]?.name || '')}</td><td>${Number.isFinite(a) ? Math.round(a) : '—'}</td><td>${Number.isFinite(b) ? Math.round(b) : '—'}</td><td>${Number.isFinite(d) ? (d > 0 ? '+' : '') + Math.round(d) : '—'}</td></tr>`;
  }).join('')}</tbody>`).join('') : '';
  const main = `
<div class="sample-strip">
  <span class="strip-label">演示样例</span>
  <div class="sample-links">${(samplesData.samples || []).map(s => `<a class="sample-link ${s.id === sample?.id ? 'is-active' : ''}" href="/overview/profile?sample=${encodeURIComponent(s.id)}">${e(s.label)}</a>`).join('')}</div>
</div>
<p class="muted">${e(samplesData.note || '画像全部为演示样例，不是真实学生记录。')}</p>

<section class="portrait-top">
  <div class="panel radar-panel">
    ${radar}
    <p class="muted small">五维水平对照 · ${e(sampleNote)}<br>50/75 分环为判级阈值参照，非学段常模。</p>
  </div>
  <div class="panel portrait-summary">
    <div class="kicker">本次样例</div>
    <h2>${e(sampleLabel(sample))}</h2>
    <p class="muted">${e(sample?.note || '')}</p>
    <p class="lede-small">作答 ${e(res.counts?.answered ?? '—')} / ${e(res.counts?.total ?? '—')} 题，引擎版本 ${e(res.engineVersion || '—')}。</p>
    <div class="band-line">${badge(scoreBand(Object.values(res.dimScores || {}).length ? Math.min(...Object.values(res.dimScores || {})) : 0).label, 'badge-ghost')} <span class="muted">五维中最低一项的参考标签</span></div>
    <h3>薄弱线索</h3>
    <div class="mini-list">${weak.map(w => `<div class="mini-row"><span><b>${e(w.id)}</b> ${e(content.nodes?.[w.id]?.name || w.name || '')}</span>${bandBadge(w.effective)}<strong>${Math.round(Number(w.effective) || 0)}</strong></div>`).join('') || '<span class="muted">未见明显薄弱线索</span>'}</div>
    <div class="hint">${e(res.quality?.caveat || res.caveat || '')}</div>
  </div>
</section>

<section class="block">
  ${sectionHead('节点画像', '十四节点 · 六段分组')}
  <div class="legend-line">${badge('专属分（合成分）', 'badge-green')} 判级使用专属分，括号内为合成分；无专属题证据时以合成分判级。50/75 为工具样品判级阈值参照，非学段常模。</div>
  ${nodeRows}
</section>

<section class="block" id="support">
  ${sectionHead('支持参考', '从画像到可尝试的下一步')}
  ${plan.length ? plan.map(p => `<article class="plan-row"><div class="plan-rank">${e(String(p.rank || '').padStart(2, '0'))}</div><div><h3>${e(p.name)}${p.sub ? ' · ' + e(p.sub) : ''}${badge(p.level === 'must' ? '优先' : '可选', p.level === 'must' ? 'badge-low' : 'badge-ghost')}</h3><p>${e(p.action)}</p><p class="muted">为什么：${e(p.why)}</p><p class="muted">做到什么算到位：${e(p.good)}</p></div></article>`).join('') : emptyState('本样例未触发优先支持路线。')}
</section>

<section class="block" id="compare">
  ${sectionHead('复测对照', '同一基线的初测 → 复测')}
  ${initial && retest ? `<p class="muted">${e(sampleLabel(initial))} → ${e(sampleLabel(retest))}。仅作演示样例之间的对照，不是成长结论。</p><div class="table-scroll"><table class="compare-table"><thead><tr><th>节点</th><th>初测</th><th>复测</th><th>变化</th></tr></thead>${compareRows}</table></div>` : emptyState('当前样例没有同组复测记录。可切换“样例A · 初测/复测”查看。')}
</section>

<section class="block">
  ${sectionHead('通用测试', '用现有工具样品继续作答')}
  <div class="tool-entry">
    <p class="muted">节点画像的全部样例来自现有通用测评工具样品（69题）。作答完成后可回到本页对照样例理解字段。</p>
    <p><a class="btn ghost" href="${attr(content.site.assessmentUrl)}" target="_blank" rel="noopener">在新窗口打开通用测试</a></p>
    ${details('展开内嵌通用测试', `<iframe class="test-frame" src="${attr(content.site.assessmentUrl)}" title="通用学习过程卡点测评（工具样品）" loading="lazy"></iframe>`, 'tool-fold')}
  </div>
  <div class="footnote">提醒：作答质量旗标只作采样质量提示，不是对真实答题质量的评估；画像样例为演示数据。</div>
</section>
`;
  return workspacePage({
    section: 'overview', page: 'profile', mode: 'subject-node',
    crumb: ['五育大纲', '智育 · 自适应学习区', '总览', '节点画像'],
    kicker: '总览 · 通用测评画像', title: '节点画像', description: `演示样例 A 的初测/复测、样例 B 高中、样例 C 初中均已标注为演示数据。${badge('演示样例', 'badge-warm')}`,
    actions: `<a class="btn" href="${attr(content.site.assessmentUrl)}" target="_blank" rel="noopener">打开通用测试</a>`,
    main, notice, error
  });
}

export function introPage({ notice = '', error = '' } = {}) {
  const files = (targetKey) => {
    const list = uploadsFor('intro', { targetKey }).sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
    return list.length ? list.map(uploadItem).join('') : '<p class="muted small">暂未上传。</p>';
  };
  const main = `
<p class="muted">本区只收录共建者上传的节点通用介绍文件，用于帮助学生理解节点含义、学习动作与常见卡点。节点边界定义不在本区，请看“框架结构总览”。</p>
<section class="intro-total">
  <div class="intro-total-head"><h2>总说明</h2>${badge('待共建', 'badge-warm')}</div>
  <p class="muted">上传总说明文件；类别为视频、PPT课件、图文、其他。文件权益归上传者，本机暂存并标注待审核（演示）。</p>
  ${linkButton('/overview/intro/upload?node=ALL', '上传总说明文件', 'btn')}
  <div class="file-list">${files('ALL')}</div>
</section>
${(content.segments || []).map(seg => `<section class="content-group">
  <header class="content-group-head"><h2>${e(seg.title)}</h2><span>${e(seg.sub || '')}</span></header>
  <div class="intro-grid">
    ${(seg.nodes || []).map(id => {
      const n = content.nodes[id];
      return `<article class="intro-card">
        <div class="intro-card-head"><span class="node-code">${e(id)}</span><h3>${e(n.name)}</h3></div>
        <p class="muted">${e(n.plain || '')}</p>
        ${linkButton(`/overview/intro/upload?node=${encodeURIComponent(id)}`, '上传该节点介绍', 'btn ghost small')}
        <div class="file-list">${files('node:' + id)}</div>
      </article>`;
    }).join('')}
  </div>
</section>`).join('')}
`;
  return workspacePage({
    section: 'overview', page: 'intro', mode: 'subject-node',
    crumb: ['五育大纲', '智育 · 自适应学习区', '总览', '节点通用介绍'],
    kicker: '总览', title: '节点通用介绍', description: '给节点配一份能被学生看懂的说明：视频、PPT、图文与其他文件。',
    main, notice, error
  });
}
