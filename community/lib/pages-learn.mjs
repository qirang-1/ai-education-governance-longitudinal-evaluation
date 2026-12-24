import * as D from './data.mjs';
import { workspacePage, e, attr, badge, linkButton, uploadItem } from './layout.mjs';
import { subjectTabs, testNav, learnNav, sectionHead, details, emptyState, bandBadge, bar } from './ui.mjs';

function sb(subjectId) {
  return D.subject(subjectId);
}
function subjectCrumb(subjectId, tail = '') {
  return ['五育大纲', '智育 · 自适应学习区', '具体自适应学习区域', D.subjectName(subjectId), ...(tail ? [tail] : [])];
}
function sortedFiles(list) {
  return list.slice().sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
}
function filesHTML(scope, subjectId, targetKey) {
  const list = sortedFiles(D.uploadsFor(scope, { subjectId, targetKey }));
  return list.length ? list.map(uploadItem).join('') : '';
}
function fileHint(n = 0) {
  return n ? `<span class="muted small">（${n} 个）</span>` : '';
}
function optionsForTargets(subjectId, selected = '') {
  const g = D.targetGroupsForSubject(subjectId);
  let html = '';
  for (const seg of g.segments) {
    html += `<optgroup label="${attr(seg.title)}">`;
    for (const n of seg.nodes) {
      html += `<option value="${attr('node:' + n.id)}" ${selected === 'node:' + n.id ? 'selected' : ''}>${e(n.label)}</option>`;
      for (const sp of n.splits) html += `<option value="${attr(sp.key)}" ${selected === sp.key ? 'selected' : ''}>${e(sp.label)}</option>`;
    }
    html += '</optgroup>';
  }
  if (g.chains.length) {
    html += '<optgroup label="流程链">';
    for (const s of g.chains) html += `<option value="${attr(s.key)}" ${selected === s.key ? 'selected' : ''}>${e(s.label)}${s.example ? '（示例）' : ''}</option>`;
    html += '</optgroup>';
  }
  if (g.loops.length) {
    html += '<optgroup label="回路">';
    for (const s of g.loops) html += `<option value="${attr(s.key)}" ${selected === s.key ? 'selected' : ''}>${e(s.label)}${s.example ? '（示例）' : ''}</option>`;
    html += '</optgroup>';
  }
  return html;
}
function targetLabelFor(key, subjectId) {
  return D.targetLabel(key, subjectId);
}

export function grayModePage({ notice = '', error = '' } = {}) {
  const main = `
<div class="gray-panel">
  <div class="kicker">暂未开放</div>
  <h2>节点-学科呈现</h2>
  <p>该视图将按节点聚合不同学科的共建内容；当前只保留入口，不具体列举。</p>
  <p class="muted">请使用“学科-节点呈现”，从左侧九大学科进入。</p>
  <a class="btn" href="/learn/${D.DEFAULT_SUBJECT}/intro">进入学科-节点呈现</a>
</div>`;
  return workspacePage({
    section: 'learn', page: 'mode', mode: 'node-subject',
    crumb: ['五育大纲', '智育 · 自适应学习区', '具体自适应学习区域', '节点-学科呈现（暂未开放）'],
    kicker: '具体自适应学习区域', title: '节点-学科呈现', description: '该呈现方式暂未开放。',
    main, notice, error
  });
}

export function subjectIntroPage({ subjectId, notice = '', error = '' } = {}) {
  const sub = sb(subjectId);
  if (!sub) return null;
  const latest = D.getResult(subjectId);
  const introFiles = filesHTML('subject-intro', subjectId, 'ALL');
  const portrait = latest ? `
    <p class="muted">最近一次专题检测：${e(new Date(latest.createdAt).toLocaleString('zh-CN'))} · ${e(latest.total)} 题 · 正确率仅作卡点参考。</p>
    <div class="result-list">
      ${(latest.targets || []).map(t => `<div class="result-row"><span>${e(t.label)}</span>${badge('正确率 ' + Math.round(t.score) + '%（' + t.correct + '/' + t.total + '）', 'badge-green')}${bandBadge(t.score)}</div>`).join('')}
    </div>
    <div class="actions-row"><a class="btn small" href="/learn/${e(subjectId)}/test/report">查看检测结果与 AI 报告</a><a class="btn ghost small" href="/learn/${e(subjectId)}/test/run">继续自选检测</a></div>
  ` : emptyState('暂无专题检测结果。完成本学科自选检测后，这里会显示专属学科画像。', `<a class="btn small" href="/learn/${e(subjectId)}/test/run">去专题检测</a>`);
  const main = `
${subjectTabs(subjectId, 'intro')}
<div class="stage-line"><span>当前学习阶段</span><strong>${e(sub.name)} · ${e(D.currentStage())}</strong><span class="stage-note">学段切换暂未开放</span></div>
<div class="two-col">
  <section class="block">
    ${sectionHead('学科共建', '学科定义介绍')}
    <p class="muted">当前学习阶段的学科定义介绍尚待共建者（教研员 / 一线教师）补充与校准；本页不预填课程标准表述，避免未经审核的定义进入演示。</p>
    <p>${linkButton(`/learn/${encodeURIComponent(subjectId)}/intro/upload`, '上传学科介绍文件', 'btn')}</p>
    ${introFiles ? `<div class="file-list">${introFiles}</div>` : '<p class="muted small">暂未上传学科介绍文件。</p>'}
  </section>
  <section class="block">
    ${sectionHead('专题检测', '专属学科画像')}
    <p class="muted">学科画像源于本学科自选专题检测；AI 可参照通用检测画像生成学科分析报告。</p>
    ${portrait}
  </section>
</div>`;
  return workspacePage({
    section: 'learn', page: 'subject-intro', subjectId, mode: 'subject-node',
    crumb: subjectCrumb(subjectId, '学科介绍'),
    kicker: `${sub.name} · 共建`, title: '学科介绍', description: '当前学习阶段的学科定义介绍与专属学科画像。',
    main, notice, error
  });
}

function count(q, subjectId) { return D.questionCount(q, subjectId); }

export function libraryPage({ subjectId, targetFilter = '', notice = '', error = '' } = {}) {
  const sub = D.subject(subjectId);
  if (!sub) return null;
  const all = D.questionsForSubject(subjectId);
  const filtered = targetFilter ? D.questionsForTargetKey(targetFilter, subjectId) : all;
  const groups = D.targetGroupsForSubject(subjectId);
  const selectedLabel = targetFilter ? targetLabelFor(targetFilter, subjectId) : '全部题目';
  const targetLinks = (filter) => {
    const n = count(filter, subjectId);
    return `<a class="dir-link ${targetFilter === filter ? 'is-active' : ''}" href="/learn/${encodeURIComponent(subjectId)}/test/library?target=${encodeURIComponent(filter)}"><span>${e(targetLabelFor(filter, subjectId))}</span><span class="dir-count">${n}</span></a>`;
  };
  const segmentDir = groups.segments.map(seg => `<div class="dir-segment">
    <div class="dir-segment-title">${e(seg.title)}</div>
    ${seg.nodes.map(n => `<div class="dir-node">
      <a class="dir-link ${targetFilter === 'node:' + n.id ? 'is-active' : ''}" href="/learn/${encodeURIComponent(subjectId)}/test/library?target=${encodeURIComponent('node:' + n.id)}"><span>${e(n.label)}</span><span class="dir-count">${n.count}</span></a>
      ${n.splits.length ? `<div class="dir-splits">${n.splits.map(sp => targetLinks(sp.key)).join('')}</div>` : ''}
    </div>`).join('')}
  </div>`).join('');
  const structureDir = `<div class="dir-segment">
    <div class="dir-segment-title">流程链</div>
    ${groups.chains.map(s => targetLinks(s.key)).join('')}
  </div>
  <div class="dir-segment">
    <div class="dir-segment-title">回路</div>
    ${groups.loops.map(s => targetLinks(s.key)).join('')}
  </div>`;
  const questionCards = filtered.slice().sort((a, b) => (b.updatedAt || b.createdAt || 0) - (a.updatedAt || a.createdAt || 0)).map(q => `<article class="question-card">
    <div class="question-top">${badge(targetLabelFor(q.targetKey, subjectId), 'badge-green')}${badge(q.status || '待审核（演示）', 'badge-warm')}<a class="mini-link push" href="/learn/${encodeURIComponent(subjectId)}/test/library/edit/${encodeURIComponent(q.id)}">编辑</a></div>
    <p class="question-stem">${e(q.stem)}</p>
    <details class="question-detail"><summary>选项、答案与解析</summary>${(q.options || []).map(o => `<div class="option-line"><b>${e(o.key)}</b><span>${e(o.text)}</span></div>`).join('')}<p class="answer-line">正确答案：${e(q.answer)}</p>${q.explanation ? `<p class="muted">${e(q.explanation)}</p>` : ''}</details>
    <div class="meta">${e(q.contributor || '共建者（演示）')} · ${e(new Date(q.createdAt || Date.now()).toLocaleString('zh-CN'))} · 题目权益归上传者</div>
  </article>`).join('');
  const newHref = `/learn/${encodeURIComponent(subjectId)}/test/library/new${targetFilter ? '?target=' + encodeURIComponent(targetFilter) : ''}`;
  const main = `
${subjectTabs(subjectId, 'test')}
${testNav(subjectId, 'library')}
<div class="library-layout">
  <aside class="dir-panel">
    <div class="dir-panel-head"><span>检测目标目录</span><small>${all.length} 题</small></div>
    <a class="dir-link ${!targetFilter ? 'is-active' : ''}" href="/learn/${encodeURIComponent(subjectId)}/test/library"><span>全部题目</span><span class="dir-count">${all.length}</span></a>
    ${segmentDir}
    <div class="dir-divider"></div>
    ${structureDir}
  </aside>
  <section class="library-main">
    ${sectionHead('题库', targetFilter ? `筛选：${selectedLabel}` : '全部题目', `<a class="btn" href="${attr(newHref)}">新建题目</a>`)}
    <p class="muted">按单节点、细分节点、流程链与回路共建卡点题。演示按单选、正确率与 50/75 阈值作卡点参考；题目权益归上传者，状态为待审核（演示）。</p>
    ${filtered.length ? questionCards : emptyState('当前筛选下没有题目。可新建一道题，或切换到其他检测目标。', `<a class="btn" href="${attr(newHref)}">新建题目</a>`)}
  </section>
</div>`;
  return workspacePage({
    section: 'learn', page: 'library', subjectId, mode: 'subject-node',
    crumb: subjectCrumb(subjectId, '专题检测 · 题库共建'),
    kicker: `${sub.name} · 专题检测`, title: '题库共建', description: '单节点、细分节点、流程链与回路的卡点题共建。',
    main, notice, error
  });
}

export function questionFormPage({ subjectId, question = null, editing = false, error = '' } = {}) {
  const sub = D.subject(subjectId);
  if (!sub) return null;
  const q = question || {};
  const targetKey = q.targetKey || '';
  const action = editing
    ? `/learn/${encodeURIComponent(subjectId)}/test/library/edit/${encodeURIComponent(q.id || '')}`
    : `/learn/${encodeURIComponent(subjectId)}/test/library/new`;
  const back = `/learn/${encodeURIComponent(subjectId)}/test/library${targetKey ? '?target=' + encodeURIComponent(targetKey) : ''}`;
  const main = `
${subjectTabs(subjectId, 'test')}
${testNav(subjectId, 'library')}
<form class="form-card" method="post" action="${attr(action)}">
  <div class="form-head"><div><div class="kicker">${editing ? '编辑题目' : '新建题目'}</div><h2>${editing ? '修改这道卡点题' : '录入一道卡点题'}</h2></div><a class="btn ghost small" href="${attr(back)}">返回题库</a></div>
  <div class="field-grid">
    <div class="field"><label for="targetKey">检测位置</label><select id="targetKey" name="targetKey" required>${optionsForTargets(subjectId, targetKey)}</select></div>
    <div class="field"><label for="contributor">共建者署名</label><input id="contributor" name="contributor" maxlength="30" value="${attr(q.contributor || '')}" placeholder="选填，30字以内"></div>
  </div>
  <div class="field"><label for="stem">题干</label><textarea id="stem" name="stem" required maxlength="1200" placeholder="填写题干，1200字以内">${e(q.stem || '')}</textarea></div>
  <div class="options-grid">
    ${['A', 'B', 'C', 'D'].map((key, i) => `<div class="field"><label for="option${key}">选项 ${key}</label><input id="option${key}" name="option${key}" required maxlength="240" value="${attr(q.options?.[i]?.text || '')}"></div>`).join('')}
  </div>
  <div class="field-grid">
    <div class="field"><label for="answer">正确答案（演示判分）</label><select id="answer" name="answer" required>${['A', 'B', 'C', 'D'].map(a => `<option value="${a}" ${q.answer === a ? 'selected' : ''}>选项 ${a}</option>`).join('')}</select></div>
    <div class="field"><label for="rights"><span>权益确认</span></label><label class="check"><input id="rights" type="checkbox" name="rights" value="1" required><span>同时确认题目由我提交，题目权益归上传者；平台仅在本机演示中展示。</span></label></div>
  </div>
  <div class="field"><label for="explanation">解析 / 卡点说明（选填）</label><textarea id="explanation" name="explanation" maxlength="2000">${e(q.explanation || '')}</textarea></div>
  <button class="btn" type="submit">${editing ? '保存修改' : '提交暂存'}</button>
</form>`;
  return workspacePage({
    section: 'learn', page: 'question-form', subjectId, mode: 'subject-node',
    crumb: subjectCrumb(subjectId, '专题检测 · ' + (editing ? '编辑题目' : '新建题目')),
    kicker: `${sub.name} · 题库共建`, title: editing ? '编辑题目' : '新建题目', description: '本题为演示性单选卡点题。正式题型与判定细则仍待共建、教研校准。',
    main, error
  });
}

function structureNodeChips(nodes) {
  return `<span class="sequence-chips">${(nodes || []).map(id => `<span class="seq-chip">${e(id)} ${e(D.nodeName(id))}</span>`).join('<span class="seq-arrow">→</span>')}</span>`;
}
function structureCard(st, subjectId) {
  const examples = st.example;
  return `<article class="structure-card">
    <div class="structure-top"><h3>${e(D.structureLabel(st))}</h3>${examples ? badge('示例', 'badge-ghost') : badge('本学科提交 · 待审核（演示）', 'badge-warm')}</div>
    <div class="structure-nodes">${structureNodeChips(st.nodes)}</div>
    ${st.note ? `<p class="muted">${e(st.note)}</p>` : ''}
    <div class="structure-actions">
      ${examples ? '' : `<a class="mini-link" href="/learn/${encodeURIComponent(subjectId)}/test/structures/edit/${encodeURIComponent(st.id)}">编辑结构</a>`}
      <a class="mini-link" href="/learn/${encodeURIComponent(subjectId)}/test/library/new?target=${encodeURIComponent(st.kind + ':' + st.id)}">用它挂题</a>
    </div>
  </article>`;
}
export function structuresPage({ subjectId, notice = '', error = '' } = {}) {
  const sub = D.subject(subjectId);
  if (!sub) return null;
  const example = [...D.exampleChains(), ...D.exampleLoops()];
  const custom = D.customStructuresForSubject(subjectId).sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
  const main = `
${subjectTabs(subjectId, 'test')}
${testNav(subjectId, 'structures')}
<p class="muted">流程链与回路属于共建部分。示例来自框架参考文件，用于理解结构；共建者也可按本学科特点自行建设。结构会用于题库挂载、自选检测、学习资源位置。</p>
<div class="section-actions"><a class="btn" href="/learn/${encodeURIComponent(subjectId)}/test/structures/new?kind=chain">新建流程链</a><a class="btn ghost" href="/learn/${encodeURIComponent(subjectId)}/test/structures/new?kind=loop">新建回路</a></div>
<section class="block">
  ${sectionHead('示例', '框架参考结构')}
  <div class="structure-grid">${example.map(st => structureCard(st, subjectId)).join('')}</div>
</section>
<section class="block">
  ${sectionHead('本学科提交', '共建者自行建设')}
  ${custom.length ? `<div class="structure-grid">${custom.map(st => structureCard(st, subjectId)).join('')}</div>` : emptyState('本学科暂无自建流程链/回路。可从上方新建，示例仅作参考。')}
</section>`;
  return workspacePage({
    section: 'learn', page: 'structures', subjectId, mode: 'subject-node',
    crumb: subjectCrumb(subjectId, '专题检测 · 流程链与回路'),
    kicker: `${sub.name} · 专题检测`, title: '流程链与回路', description: '示例可参考，共建者可自建；结构可用于挂题、检测与资源位置。',
    main, notice, error
  });
}

export function structureFormPage({ subjectId, kind = 'chain', structure = null, editing = false, error = '' } = {}) {
  const sub = D.subject(subjectId);
  if (!sub) return null;
  const st = structure || {};
  const currentKind = editing ? (st.kind || kind) : (kind === 'loop' ? 'loop' : 'chain');
  const values = editing ? st : {};
  const action = editing
    ? `/learn/${encodeURIComponent(subjectId)}/test/structures/edit/${encodeURIComponent(st.id || '')}`
    : `/learn/${encodeURIComponent(subjectId)}/test/structures/new`;
  const back = `/learn/${encodeURIComponent(subjectId)}/test/structures`;
  const nodeSeq = (values.nodes || []).join(',');
  const main = `
${subjectTabs(subjectId, 'test')}
${testNav(subjectId, 'structures')}
<form class="form-card" method="post" action="${attr(action)}" data-sequence-form>
  <div class="form-head"><div><div class="kicker">${editing ? '编辑结构' : '新建结构'}</div><h2>${editing ? '修改流程链或回路' : '新建流程链或回路'}</h2></div><a class="btn ghost small" href="${attr(back)}">返回结构列表</a></div>
  <div class="field-grid">
    <div class="field"><label for="kind">结构类型</label><select id="kind" name="${editing ? '' : 'kind'}" ${editing ? 'disabled' : ''} required><option value="chain" ${currentKind === 'chain' ? 'selected' : ''}>流程链</option><option value="loop" ${currentKind === 'loop' ? 'selected' : ''}>回路</option></select>${editing ? `<input type="hidden" name="kind" value="${attr(currentKind)}">` : ''}</div>
    <div class="field"><label for="title">名称</label><input id="title" name="title" required maxlength="60" value="${attr(values.title || '')}" placeholder="60字以内"></div>
  </div>
  <div class="field"><label for="nodes">节点顺序</label><input id="nodes" name="nodes" required value="${attr(nodeSeq)}" placeholder="如 N08,N09,N10（用英文逗号分隔）"><p class="field-hint">可按顺序填写节点ID；下方节点按钮也可追加。回路按首尾相接理解，至少两个节点。</p>
    <div class="node-picker">${D.NODE_IDS.map(id => `<button class="node-chip" type="button" data-node-append="${attr(id)}">${e(id)} ${e(D.nodeName(id))}</button>`).join('')}</div>
    <div class="sequence-preview" data-sequence-preview>${nodeSeq ? e(nodeSeq) : '尚未填写节点顺序'}</div>
  </div>
  <div class="field"><label for="note">说明（选填）</label><textarea id="note" name="note" maxlength="400">${e(values.note || '')}</textarea></div>
  <div class="field"><label for="contributor">共建者署名</label><input id="contributor" name="contributor" maxlength="30" value="${attr(values.contributor || '')}" placeholder="选填"></div>
  <label class="check"><input type="checkbox" name="rights" value="1" required><span>我确认该流程链/回路由我提交，供本机演示使用并标注待审核（演示）。</span></label>
  <button class="btn" type="submit">${editing ? '保存修改' : '提交暂存'}</button>
</form>`;
  return workspacePage({
    section: 'learn', page: 'structure-form', subjectId, mode: 'subject-node',
    crumb: subjectCrumb(subjectId, '专题检测 · ' + (editing ? '编辑结构' : '新建结构')),
    kicker: `${sub.name} · 专题检测`, title: editing ? '编辑结构' : '新建结构', description: '流程链/回路属于共建部分。示例仅作参考，自建结构可用于挂题、检测与资源位置。',
    main, error
  });
}

export function runPage({ subjectId, targets = [], answers = {}, showAll = false, error = '', notice = '' } = {}) {
  const sub = D.subject(subjectId);
  if (!sub) return null;
  const groups = D.targetGroupsForSubject(subjectId);
  const targetSet = new Set(targets.filter(Boolean));
  const qMap = new Map();
  for (const key of targetSet) {
    for (const q of D.questionsForTargetKey(key, subjectId)) qMap.set(q.id, q);
  }
  const questions = [...qMap.values()];
  const hasSelection = targetSet.size > 0;
  const anyQuestion = D.questionsForSubject(subjectId).length > 0;
  const showAllHref = `/learn/${encodeURIComponent(subjectId)}/test/run${showAll ? '' : '?show=all'}`;
  const selectedLabels = [...targetSet].map(key => targetLabelFor(key, subjectId));
  const checkboxTarget = (key, label, n) => {
    const hidden = !showAll && !n;
    if (hidden) return '';
    return `<label class="target-check ${n ? '' : 'is-empty'}"><input type="checkbox" name="targets" value="${attr(key)}" ${n ? '' : 'disabled'}> <span>${e(label)}</span><small>${n} 题</small></label>`;
  };
  const selectionHTML = groups.segments.map(seg => {
    const visibleNodes = seg.nodes.filter(n => showAll || n.count > 0 || n.splits.some(sp => sp.count > 0));
    if (!visibleNodes.length) return '';
    const items = visibleNodes.map(n => {
      const visibleSplits = showAll ? n.splits : n.splits.filter(sp => sp.count > 0);
      return `<div class="target-node-row">${checkboxTarget('node:' + n.id, n.label, n.count)}${visibleSplits.length ? `<div class="target-sub-list">${visibleSplits.map(sp => checkboxTarget(sp.key, sp.label, sp.count)).join('')}</div>` : ''}</div>`;
    }).join('');
    return `<fieldset class="target-fieldset"><legend>${e(seg.title)} <small>${e(seg.sub || '')}</small></legend>${items}</fieldset>`;
  }).join('');
  const allStructures = [...groups.chains, ...groups.loops];
  const visibleStructures = allStructures.filter(s => showAll || s.count > 0);
  const structHTML = visibleStructures.map(s => checkboxTarget(s.key, s.label + (s.example ? '（示例）' : ''), s.count)).join('');
  const showTargetGroups = anyQuestion || showAll;
  const selectionForm = hasSelection ? '' : `
  <form method="get" action="/learn/${encodeURIComponent(subjectId)}/test/run" class="run-select">
    <div class="run-toolbar">
      <p class="muted">自选检测会收集所选目标的题目；选择流程链或回路时会带入其节点和细分题目。当前只作演示性卡点参考，不是标准化测量。</p>
      <div class="toolbar-links"><a class="mini-link" href="${attr(showAllHref)}">${showAll ? '仅显示有题目标' : '显示暂无题目结构'}</a></div>
    </div>
    ${anyQuestion ? '' : emptyState('当前学科暂无可用题目。请先到题库创建题目，再回来检测。', `<a class="btn" href="/learn/${encodeURIComponent(subjectId)}/test/library">去题库共建</a>`)}
    ${showTargetGroups ? `<fieldset class="target-fieldset"><legend>单节点与细分节点</legend>${selectionHTML || '<p class="muted">暂无可选目标。</p>'}</fieldset>` : ''}
    ${showTargetGroups ? `<fieldset class="target-fieldset"><legend>流程链与回路</legend>${structHTML || '<p class="muted">暂无可选结构。</p>'}</fieldset>` : ''}
    ${anyQuestion ? '<button class="btn" type="submit">开始检测</button>' : ''}
  </form>`;
  const sheet = hasSelection ? (questions.length ? `
  <form method="post" action="/learn/${encodeURIComponent(subjectId)}/test/run" class="answer-sheet">
    <input type="hidden" name="targets" value="${attr([...targetSet].join(','))}">
    <div class="sheet-head"><div><div class="kicker">当前检测范围</div><p>${e(selectedLabels.join('；'))}</p></div><a class="mini-link" href="/learn/${encodeURIComponent(subjectId)}/test/run">重新选择目标</a></div>
    ${questions.map((q, i) => `<fieldset class="question-test">
      <legend><span class="q-index">${String(i + 1).padStart(2, '0')}</span> ${e(q.stem)}<small>${e(targetLabelFor(q.targetKey, subjectId))}</small></legend>
      ${(q.options || []).map(o => `<label class="radio-line"><input type="radio" name="answer_${attr(q.id)}" value="${attr(o.key)}" ${answers[q.id] === o.key ? 'checked' : ''}> <span><b>${e(o.key)}</b> ${e(o.text)}</span></label>`).join('')}
    </fieldset>`).join('')}
    <button class="btn" type="submit">提交检测</button>
  </form>` : emptyState('所选目标暂无题目。请重新选择或先到题库创建题目。', `<a class="btn" href="/learn/${encodeURIComponent(subjectId)}/test/library">去题库共建</a>`)) : '';
  const main = `
${subjectTabs(subjectId, 'test')}
${testNav(subjectId, 'run')}
${hasSelection ? '' : `<div class="run-head-note">从下列检测目标中自选范围；默认只列出有题目的目标，可切换显示全部结构。</div>`}
${selectionForm}${sheet}`;
  return workspacePage({
    section: 'learn', page: 'run', subjectId, mode: 'subject-node',
    crumb: subjectCrumb(subjectId, '专题检测 · 自选检测'),
    kicker: `${sub.name} · 专题检测`, title: '自选检测', description: '允许自选节点、细分、流程链或回路；检测结果仅作本机演示卡点参考。',
    main, notice, error
  });
}

export function reportPage({ subjectId, sampleId = '', report = null, aiEnabled = false, error = '', notice = '' } = {}) {
  const sub = D.subject(subjectId);
  if (!sub) return null;
  const latest = D.getResult(subjectId);
  const samples = D.samplesData.samples || [];
  const sample = D.getSample(sampleId);
  const form = `<form class="ai-report-form" method="post" action="/learn/${encodeURIComponent(subjectId)}/test/report">
    <div class="field-grid">
      <div class="field"><label for="sampleId">对照通用画像样例</label><select id="sampleId" name="sampleId">${samples.map(s => `<option value="${attr(s.id)}" ${sample && s.id === sample.id ? 'selected' : ''}>${e(s.label || s.id)}</option>`).join('')}</select></div>
      <div class="field"><label>&nbsp;</label><button class="btn" type="submit" data-busy>生成 AI 学科分析报告</button></div>
    </div>
    <p class="field-hint">${aiEnabled ? '当前已配置模型密钥，将调用模型路径。' : '当前未配置模型密钥，将明确返回规则演示报告。'}报告不是正式测量或诊断。</p>
  </form>`;
  const reportHTML = report ? `<section class="report-card">
    <div class="report-top">${badge(report.mode === 'dsh' ? '模型参考' : report.mode === 'rule-fallback' ? '模型失败 · 规则回退' : '规则演示', report.mode === 'dsh' ? 'badge-green' : 'badge-warm')}${badge('仅作参考 · 非诊断', 'badge-ghost')}</div>
    <h2>${e(report.title || sub.name + ' · 学科分析参考')}</h2>
    ${report.summary ? `<p class="muted">${e(report.summary)}</p>` : ''}
    ${(report.paragraphs || []).map(p => `<p>${e(p)}</p>`).join('')}
    ${(report.nextSteps || []).length ? `<h3>下一步参考</h3><ul>${report.nextSteps.map(s => `<li>${e(s)}</li>`).join('')}</ul>` : ''}
    ${report.notice ? `<p class="footnote">${e(report.notice)}</p>` : ''}
  </section>` : '';
  const main = latest ? `
${subjectTabs(subjectId, 'test')}
${testNav(subjectId, 'report')}
<section class="result-summary">
  <div class="result-summary-head"><h2>最近一次自选检测</h2><span class="muted">${e(new Date(latest.createdAt).toLocaleString('zh-CN'))} · 共作答 ${e(latest.total)} 题 · 答对 ${e(latest.correct)} 题</span></div>
  <div class="result-table">${(latest.targets || []).map(t => `<div class="result-row"><span>${e(t.label)}</span>${badge('正确率 ' + Math.round(t.score) + '%（' + t.correct + '/' + t.total + '）', 'badge-green')}${bandBadge(t.score)}</div>`).join('')}</div>
  <p class="muted">正确率低于 50% 标“优先复查”，50%—74% 标“需要复核”，75% 及以上标“本次较稳”。每目标题量较少时，请结合教师/教研员判断。</p>
  <div class="actions-row"><a class="btn small" href="/learn/${encodeURIComponent(subjectId)}/test/run">重新检测</a><a class="btn ghost small" href="/learn/${encodeURIComponent(subjectId)}/intro">查看学科画像</a></div>
</section>
<section class="block">
  ${sectionHead('AI学科分析报告', '将通用画像与专题检测放在一起看')}
  ${form}
  ${report ? reportHTML : '<p class="muted">尚未生成报告。选择通用画像样例后点击生成；未配置模型密钥时按规则把两张画像拼成参考文本。</p>'}
</section>` : `${subjectTabs(subjectId, 'test')}${testNav(subjectId, 'report')}${emptyState('还没有本学科的专题检测结果。完成一次自选检测后，这里会出现结果与 AI 报告入口。', `<a class="btn" href="/learn/${encodeURIComponent(subjectId)}/test/run">去自选检测</a>`)}`;
  return workspacePage({
    section: 'learn', page: 'report', subjectId, mode: 'subject-node',
    crumb: subjectCrumb(subjectId, '专题检测 · 结果与报告'),
    kicker: `${sub.name} · 专题检测`, title: '结果与报告', description: '最近一次自选检测的卡点参考与 AI 学科分析报告。',
    main, notice, error
  });
}

function renderAdviceResult(result) {
  if (!result) return '';
  const modeLabel = result.mode === 'dsh' ? '模型参考' : result.mode === 'rule-fallback' ? '模型失败 · 规则回退' : '规则检索演示';
  const modeCls = result.mode === 'dsh' ? 'badge-green' : 'badge-warm';
  const matches = result.matches || [];
  const related = result.related || [];
  return `<section class="advice-result">
    <div class="report-top">${badge(modeLabel, modeCls)}${badge('仅作参考 · 非诊断', 'badge-ghost')}</div>
    ${result.subjectProfileMissing ? '<div class="flash flash-warn">当前学科画像暂无：以下只基于通用画像与内部资料，证据不足，建议向老师或教研员确认。</div>' : ''}
    ${result.insufficient ? '<div class="flash flash-warn">建议不足：可以请老师或教研员一起看下一步。</div>' : ''}
    ${result.notice ? `<p class="muted">${e(result.notice)}</p>` : ''}
    ${result.basis ? `<p class="basis">${e(result.basis)}</p>` : ''}
    ${(result.items || []).map(it => `<article class="advice-item"><p>${e(it.text || '')}</p>${it.url ? `<a class="mini-link" href="${attr(it.url)}" target="_blank" rel="noopener">查看对应资料</a>` : ''}</article>`).join('')}
    ${matches.length ? `<h3>命中帮助类型的内部资料</h3>${matches.map(m => `<div class="advice-match"><b>${e(m.title)}</b> ${m.type ? badge(m.type, 'badge-green') : ''}<span class="muted"> ${e(m.need ? '对应需求：' + m.need : '')}</span>${m.url ? ` <a class="mini-link" href="${attr(m.url)}" target="_blank" rel="noopener">查看文件</a>` : ''}</div>`).join('')}` : ''}
    ${related.length ? `<h3>仅按位置相关的内部资料</h3>${related.slice(0, 5).map(m => `<div class="advice-match"><b>${e(m.title)}</b> ${m.type ? badge(m.type, 'badge-green') : ''}<span class="muted"> ${e(m.need ? '对应需求：' + m.need : '')}</span>${m.url ? ` <a class="mini-link" href="${attr(m.url)}" target="_blank" rel="noopener">查看文件</a>` : ''}</div>`).join('')}` : ''}
  </section>`;
}

export function aiPage({ subjectId, form = {}, result = null, aiEnabled = false, error = '', notice = '' } = {}) {
  const sub = D.subject(subjectId);
  if (!sub) return null;
  const latest = D.getResult(subjectId);
  const sample = D.getSample(form.sampleId);
  const groups = D.targetGroupsForSubject(subjectId);
  const main = `
${subjectTabs(subjectId, 'learn')}
${learnNav(subjectId, 'ai')}
<p class="muted">根据现有通用画像、专属学科画像和学生选择的帮助，在平台内部暂存资料的标题、简介、需求说明和类别中检索，再给出参考建议；资料不足时会提示求助老师或教研员。AI是赋能工具，不是评价主体，输出只当线索。</p>
<p class="muted small">当前 AI 通道：${aiEnabled ? '已配置模型密钥' : '未配置模型密钥（规则检索演示）'} · 专属学科画像：${latest ? '已有最近一次检测结果' : '暂无，请先完成自选检测'}</p>
<form class="form-card" method="post" action="/learn/${encodeURIComponent(subjectId)}/learn/ai">
  <div class="field-grid">
    <div class="field"><label for="sampleId">参照的通用画像样例</label><select id="sampleId" name="sampleId">${(D.samplesData.samples || []).map(s => `<option value="${attr(s.id)}" ${sample && s.id === sample.id ? 'selected' : ''}>${e(s.label || s.id)}</option>`).join('')}</select></div>
    <div class="field"><label for="targetKey">选择需要的帮助目标</label><select id="targetKey" name="targetKey" required>${optionsForTargets(subjectId, form.targetKey || '')}</select></div>
  </div>
  <div class="field-grid">
    <div class="field"><label for="helpKey">我需要哪种帮助</label><select id="helpKey" name="helpKey" required>${(D.content.helpTypes || []).map(h => `<option value="${attr(h.value)}" ${form.helpKey === h.value ? 'selected' : ''}>${e(h.label)}</option>`).join('')}</select></div>
    <div class="field"><label for="helpNote">具体想解决什么（选填）</label><input id="helpNote" name="helpNote" maxlength="300" value="${attr(form.helpNote || '')}" placeholder="例如：关键词总抓不到、复述总漏"></div>
  </div>
  <button class="btn" type="submit" data-busy>生成参考建议</button>
</form>
${renderAdviceResult(result)}`;
  return workspacePage({
    section: 'learn', page: 'ai', subjectId, mode: 'subject-node',
    crumb: subjectCrumb(subjectId, '自适应学习区 · AI建议'),
    kicker: `${sub.name} · 自适应学习区`, title: 'AI建议', description: '按所选帮助与内部暂存资料给出下一步的参考线索。',
    main, notice, error
  });
}

export function uploadFormPage({ scope, subjectId = '', targetKey = '', targetLabel = '', backHref = '', values = {}, error = '', notice = '' } = {}) {
  const isLearn = scope === 'learn';
  const isIntro = scope === 'intro';
  const sub = subjectId ? D.subject(subjectId) : null;
  if ((scope === 'subject-intro' || scope === 'learn') && !sub) return null;
  const fileTypes = D.content.uploadKinds?.fileTypes || ['视频', 'PPT课件', '图文', '其他'];
  const toolType = D.content.uploadKinds?.toolType || '工具（含AI工具）';
  const types = isLearn ? [...fileTypes, toolType] : fileTypes;
  const title = isIntro ? '上传节点通用介绍' : scope === 'subject-intro' ? '上传学科介绍文件' : '上传学习资源';
  const action = isIntro
    ? `/overview/intro/upload?node=${encodeURIComponent(targetKey === 'ALL' ? 'ALL' : targetKey.replace(/^node:/, ''))}`
    : scope === 'subject-intro'
      ? `/learn/${encodeURIComponent(subjectId)}/intro/upload`
      : `/learn/${encodeURIComponent(subjectId)}/learn/resources/upload?target=${encodeURIComponent(targetKey)}`;
  const back = backHref || (isIntro ? '/overview/intro' : scope === 'subject-intro' ? `/learn/${encodeURIComponent(subjectId)}/intro` : `/learn/${encodeURIComponent(subjectId)}/learn/resources`);
  const main = `
<p class="muted">上传位置：<strong>${e(targetLabel)}</strong>。文件本机暂存并标注待审核（演示），文件与工具权益归上传者。视频、PPT课件、图文、其他类别需要真实文件；工具（含AI工具）请填写链接或说明。</p>
<form class="form-card upload-form" method="post" action="${attr(action)}" enctype="multipart/form-data" data-busy-form>
  <input type="hidden" name="scope" value="${attr(scope)}">
  ${subjectId ? `<input type="hidden" name="subjectId" value="${attr(subjectId)}">` : ''}
  <input type="hidden" name="targetKey" value="${attr(targetKey)}">
  <div class="field-grid">
    <div class="field"><label for="type">内容类别</label><select id="type" name="type" required>${types.map(t => `<option value="${attr(t)}" ${values.type === t ? 'selected' : ''}>${e(t)}</option>`).join('')}</select></div>
    <div class="field"><label for="contributor">上传者署名</label><input id="contributor" name="contributor" maxlength="30" value="${attr(values.contributor || '')}" placeholder="选填"></div>
  </div>
  <div class="field"><label for="title">标题</label><input id="title" name="title" required maxlength="80" value="${attr(values.title || '')}"></div>
  <div class="field"><label for="content">内容简介 / 工具链接</label><textarea id="content" name="content" maxlength="1200" placeholder="工具请填写链接；其他类别可填写简介">${e(values.content || '')}</textarea></div>
  <div class="field"><label for="file">文件</label><input id="file" type="file" name="file"><p class="field-hint">视频 / PPT课件 / 图文 / 其他类别必须选择真实文件，单文件不超过 100MB；工具类型可以不传文件。</p></div>
  ${isLearn ? `<div class="field"><label for="need">对应学生的具体需求</label><textarea id="need" name="need" required maxlength="300" placeholder="请说明该内容对应学生在该节点/细分/流程链/回路上的具体需求">${e(values.need || '')}</textarea></div>` : ''}
  <label class="check"><input type="checkbox" name="rights" value="1" required><span>我确认本内容由我上传，文件与工具权益归上传者；平台仅在本机演示中展示，标注待审核（演示）。</span></label>
  <button class="btn" type="submit">提交暂存</button>
</form>`;
  const section = isIntro ? 'overview' : 'learn';
  return workspacePage({
    section, page: isIntro ? 'intro-upload' : 'upload', subjectId: subjectId || undefined, mode: 'subject-node',
    crumb: isIntro
      ? ['五育大纲', '智育 · 自适应学习区', '总览', '节点通用介绍', '上传']
      : subjectCrumb(subjectId, (scope === 'subject-intro' ? '学科介绍' : '自适应学习区 · 学习资源') + ' · 上传'),
    kicker: isIntro ? '节点通用介绍' : `${sub.name} · ${scope === 'subject-intro' ? '学科介绍' : '自适应学习区'}`,
    title, description: '真实文件上传；上传内容仅本机暂存。',
    main: `<p><a class="mini-link" href="${attr(back)}">← 返回</a></p>${main}`,
    error, notice
  });
}

export function resourcesPage({ subjectId, notice = '', error = '' } = {}) {
  const sub = sb(subjectId);
  if (!sub) return null;
  const structures = D.allStructuresForSubject(subjectId);
  const nodeBlock = (id) => {
    const n = D.node(id);
    const nodeFiles = filesHTML('learn', subjectId, 'node:' + id);
    const splits = (n.learningSplits || []).map(sp => {
      const key = `split:${id}:${sp.id}`;
      const f = filesHTML('learn', subjectId, key);
      return `<div class="split-resource">
        <div class="resource-row-head"><span><b>${e(sp.name)}</b></span><a class="mini-link" href="/learn/${e(subjectId)}/learn/resources/upload?target=${encodeURIComponent(key)}">上传细分资源</a></div>
        ${f}
      </div>`;
    }).join('');
    return `<article class="resource-node">
      <div class="resource-row-head"><div><span class="node-code">${e(id)}</span><b>${e(n.name)}</b><span class="muted">${e(n.plain || '')}</span></div><a class="mini-link" href="/learn/${e(subjectId)}/learn/resources/upload?target=${encodeURIComponent('node:' + id)}">上传节点资源</a></div>
      ${nodeFiles}
      ${splits ? `<div class="split-list">${splits}</div>` : ''}
    </article>`;
  };
  const structureBlock = (st) => {
    const key = `${st.kind}:${st.id}`;
    const f = filesHTML('learn', subjectId, key);
    return `<article class="resource-node structure-resource">
      <div class="resource-row-head"><div><b>${e(D.structureLabel(st))}</b> ${st.example ? badge('示例', 'badge-ghost') : badge('本学科提交', 'badge-warm')}<span class="muted"> ${e((st.nodes || []).join('→'))}</span></div><a class="mini-link" href="/learn/${e(subjectId)}/learn/resources/upload?target=${encodeURIComponent(key)}">上传资源</a></div>
      ${st.note ? `<p class="muted">${e(st.note)}</p>` : ''}
      ${f}
    </article>`;
  };
  const main = `
${subjectTabs(subjectId, 'learn')}
${learnNav(subjectId, 'resources')}
<div class="stage-line"><span>当前学习阶段</span><strong>${e(sub.name)} · ${e(D.currentStage())}</strong><span class="stage-note">学段切换暂未开放</span></div>
<p class="muted">真实文件保存到本机 <code>data/files/</code>；文件与工具权益归上传者；学习资源上传须说明对应学生的具体需求。</p>
${D.SEGMENTS.map(seg => `<section class="content-group">
  <header class="content-group-head"><h2>${e(seg.title)}</h2><span>${e(seg.sub || '')}</span></header>
  ${(seg.nodes || []).map(nodeBlock).join('')}
</section>`).join('')}
<section class="content-group">
  <header class="content-group-head"><h2>流程链与回路</h2><span>示例与共建结构</span></header>
  <p class="muted">流程链/回路由共建者在“专题检测 · 流程链与回路”中创建；这里为每个结构提供学习资源位。</p>
  ${structures.map(structureBlock).join('')}
</section>`;
  return workspacePage({
    section: 'learn', page: 'resources', subjectId, mode: 'subject-node',
    crumb: subjectCrumb(subjectId, '自适应学习区 · 学习资源'),
    kicker: `${sub.name} · 自适应学习区`, title: '学习资源与工具', description: '按节点、细分、流程链与回路查看、上传资源。',
    main, notice, error
  });
}
