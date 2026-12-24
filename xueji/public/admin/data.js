import { api, getToken } from './api.js';
import { $, $$, esc, fmt, modal, toast } from './ui.js';

// 数据管理：面向后续设计与优化的收集/检索面板。所有字段均为伪匿名编号与选项值，不含姓名学校。
const S = { loading: false, data: null, page: 1, size: 30, q: '', only: '', node: '', div: '' };
const NODE_ORDER = ['N01', 'N02', 'N03', 'N04', 'N05', 'N06', 'N07', 'N08', 'N09', 'N10', 'N11', 'N12', 'N13', 'N14'];
const LOC = { yes: '定位到了', partial: '部分是', no: '还没有' };
const ONLY = [
  ['', '全部记录'], ['submitted', '已提交测试'], ['viewed', '已看分析'],
  ['divergence', '有背离'], ['feedback', '答过判断选项']
];

function qs() {
  const p = new URLSearchParams();
  p.set('page', String(S.page)); p.set('size', String(S.size));
  if (S.q) p.set('q', S.q);
  if (S.only) p.set('only', S.only);
  if (S.node) p.set('node', S.node);
  if (S.div) p.set('div', S.div);
  return p.toString();
}

async function load(root) {
  if (S.loading) return;
  S.loading = true;
  try {
    const d = await api('/api/admin/data?' + qs());
    S.data = d; render(root);
  } catch (e) { toast(e.message); }
  S.loading = false;
}

function topPairs(obj, limit = 8) {
  return Object.entries(obj || {}).sort((a, b) => b[1] - a[1]).slice(0, limit);
}
function chips(pairs, empty) {
  if (!pairs.length) return `<span class="muted">${empty}</span>`;
  return pairs.map(([k, v]) => `<span class="pill">${esc(k)} · ${v}</span>`).join(' ');
}
function barRows(pairs, total, empty) {
  if (!pairs.length) return `<div class="muted">${empty}</div>`;
  const max = Math.max(...pairs.map(p => p[1]), 1);
  return pairs.map(([k, v]) => `<div class="dm-bar"><span>${esc(k)}</span><div class="dm-track"><i style="width:${Math.max(3, Math.round(v / max * 100))}%"></i></div><b>${v}</b><em>${total ? Math.round(v / total * 1000) / 10 : 0}%</em></div>`).join('');
}

function subText(row) {
  const parts = [];
  for (const [nid, arr] of Object.entries(row.subScores || {})) {
    for (const s of arr || []) {
      parts.push(`${nid}·${s.name} ${s.covered ? fmt(s.score) : '未测'}`);
    }
  }
  return parts.join('　');
}

const CAT_LABEL = { phenomenon: '节点现象题', general: '通用自述题', scenario: '情境题', attention: '注意力检查', reference: '节点对照题' };
const PF_LABEL = { yes: '有帮助', partial: '部分有帮助', no: '没帮助' };
function pfPill(sf) {
  if (!sf) return '<span class="muted">—</span>';
  const cls = sf.helpful === 'yes' ? 'green' : sf.helpful === 'partial' ? 'amber' : 'red';
  return `<span class="pill ${cls}">${esc(PF_LABEL[sf.helpful] || sf.helpful || '—')}</span>`;
}
function answersAdminHTML(td) {
  if (!td || !(td.items || []).length) return '<div class="muted" style="margin-top:8px">该记录暂无作答明细。</div>';
  const rows = td.items.map((it, i) => {
    const a = td.answers?.[it.id];
    const opt = (it.options || []).find(o => o.key === a);
    const ms = td.timing?.[it.id]?.activeMs;
    return `<tr><td>${i + 1}</td><td>${esc(it.id)}</td><td>${esc(it.nodeId || '—')}</td><td>${esc(CAT_LABEL[it.category] || it.category || '')}</td><td style="max-width:340px">${esc(it.stem || '')}</td><td>${a ? `<b>${esc(a)}</b>　${esc(opt?.text || '')}` : '<span class="muted">未作答</span>'}</td><td>${ms != null ? (ms / 1000).toFixed(1) + 's' : '—'}</td></tr>`;
  }).join('');
  return `<div class="table-wrap" style="margin-top:8px;max-height:380px"><table><thead><tr><th>#</th><th>题号</th><th>节点</th><th>题型</th><th>题干</th><th>所选选项</th><th>用时</th></tr></thead><tbody>${rows}</tbody></table></div>`;
}

function detailHTML(row, j, td) {
  const nodes = NODE_ORDER.map(n => {
    const v = row.nodeScores?.[n];
    const dd = row.dedicated?.[n];
    const eff = row.effective?.[n];
    const dil = row.diluted?.[n];
    return `<tr><td>${n}</td><td>${fmt(v)}</td><td>${dd === undefined ? '—' : fmt(dd)}</td><td><b>${eff == null ? '—' : fmt(eff)}</b></td><td>${row.weak.includes(n) ? '<span class="pill red">偏弱</span>' : '—'}${dil ? ' <span class="pill amber">被连带</span>' : ''}</td></tr>`;
  }).join('');
  const dims = Object.entries(row.dimScores || {}).map(([k, v]) => `<span class="pill">${esc(k)} ${fmt(v)}</span>`).join(' ');
  const fb = j?.analysisFeedback?.fallback || {};
  const checks = Object.entries(fb.checks || {}).map(([k, v]) => `${k}:${v === 'pass' ? '能做到' : v === 'fail' ? '做不到' : '还没试'}`).join('　');
  return `
    <div class="row"><div class="grow"><div class="kicker">RECORD DETAIL</div><h2 style="margin:2px 0 0">${esc(row.reportId || '（无识别码）')}</h2>
      <div class="muted">测试代号 ${esc(row.code)}　入口码 ${esc(row.entryCode || '—')}　${row.submittedAt ? new Date(row.submittedAt).toLocaleString() : '未提交'}</div></div>
      <button class="btn small" id="dmClose">关闭</button></div>
    <div class="grid g4" style="margin-top:12px">
      <div class="stat"><b>${row.answered ?? '—'}/${row.total ?? '—'}</b><span>作答/总题</span></div>
      <div class="stat"><b>${row.durationMs ? (row.durationMs / 60000).toFixed(1) : '—'}</b><span>用时（分钟）</span></div>
      <div class="stat"><b>${esc(row.F || '—')}</b><span>接收链首个卡点</span></div>
      <div class="stat"><b>${esc(row.G || '—')}</b><span>输出链首个卡点</span></div>
    </div>
    <section class="card" style="margin-top:12px"><h2>节点分（合成分 / 专属题分 / 有效分）</h2>
      <div class="table-wrap" style="margin-top:8px;max-height:280px"><table><thead><tr><th>节点</th><th>合成分</th><th>专属题分</th><th>有效分</th><th>标记</th></tr></thead><tbody>${nodes}</tbody></table></div>
      <div class="muted" style="margin-top:8px">合成分含跨节点低权重题；专属题分只算本节点主题；有效分＝专属分优先（无专属题回落合成分），判级与定位都用有效分。“被连带”＝合成分被别的题型拉低但专属分不弱。</div>
    </section>
    <section class="card" style="margin-top:12px"><h2>逐题作答</h2>
      <div class="muted" style="margin-top:6px">该记录每一题的实际选择与用时，便于人工复核判断是否因选项理解偏差导致误判。不含正确答案，避免暗示性核对。</div>
      ${answersAdminHTML(td)}
    </section>
    <section class="card" style="margin-top:12px"><h2>五维与细分</h2>
      <div class="row" style="margin-top:8px">${dims || '<span class="muted">—</span>'}</div>
      <div class="muted" style="margin-top:8px">${esc(subText(row) || '本卷无细分覆盖')}</div>
      <div class="row" style="margin-top:8px">${(row.divergenceTypes || []).map(t => `<span class="pill amber">${esc(t)}</span>`).join(' ') || '<span class="muted">未触发背离</span>'}</div>
    </section>
    <section class="card" style="margin-top:12px"><h2>建议与校准回答</h2>
      <div class="muted" style="margin-top:6px">系统顺序：${esc((row.plan || []).join(' → ') || '—')}</div>
      <div class="muted">用户单选：${esc(row.chosenPlan || '未选')}　定位：${esc(LOC[row.locate] || '未答')}　方向：${esc(LOC[row.direction] || '未答')}</div>
      <div class="muted">兜底场景：${esc(row.fallbackScene || '未用')}　探针：${esc(row.fallbackProbe || '—')}</div>
      <div class="muted">自查：${esc(checks || '未做')}　做不到：${esc((row.fallbackFailNodes || []).join('、') || '—')}</div>
      <div class="row" style="margin-top:8px">${(row.flags || []).map(f => `<span class="pill amber">${esc(f)}</span>`).join(' ')}</div>
      <div class="hint">过程信号只作提示，不降低结论效力。引擎版本 ${esc(row.engineVersion || '—')}。</div>
    </section>
    <section class="card" style="margin-top:12px"><h2>家长端反馈与分享</h2>
      <div class="row" style="margin-top:8px">${pfPill(row.shareFeedback)}
        <span class="muted">${row.shareFeedback?.at ? new Date(row.shareFeedback.at).toLocaleString() : (row.shareExpiresAt ? '已生成分享码，家长尚未反馈' : '未生成分享码')}</span></div>
      ${row.shareFeedback?.note ? `<div class="muted" style="margin-top:6px">家长留言：${esc(row.shareFeedback.note)}</div>` : ''}
      ${row.shareExpiresAt ? `<div class="muted" style="margin-top:6px">分享码有效期至：${new Date(row.shareExpiresAt).toLocaleString()}</div>` : ''}
      <div class="muted" style="margin-top:6px">自评盲区提示数：${row.blindSpotCount ?? 0}（情境/对照题触发，只在综合分析呈现）</div>
    </section>`;
}

function render(root) {
  const d = S.data; if (!d) return;
  const s = d.stats || {}; const rows = d.rows || [];
  const pages = Math.max(1, Math.ceil((d.total || 0) / (d.size || S.size)));
  root.innerHTML = `
    <div class="page-head"><div><div class="kicker">DATA MANAGEMENT</div><h1>数据管理</h1>
      <p>收集与检索本次测评的过程数据，用于后续规则设计与优化。全部为伪匿名编号与选项值，不含姓名、学校或联系方式；识别码只在这里和下载文件中出现。</p></div>
      <div class="row"><button class="btn small" data-exp="journeys.csv">导出 CSV</button><button class="btn small" data-exp="json">导出 JSON</button><button class="btn" id="dmRefresh">刷新</button></div></div>

    <div class="grid g4">
      <div class="stat"><b>${s.total ?? 0}</b><span>总记录</span><em>已提交 ${s.submitted ?? 0}　已看分析 ${s.viewed ?? 0}（${s.viewRate ?? 0}%）</em></div>
      <div class="stat"><b>${s.divergenceCount ?? 0}</b><span>触发节点/维度背离</span><em>占已提交 ${s.divergenceRate ?? 0}%</em></div>
      <div class="stat"><b>${s.locateRate ?? 0}%</b><span>“定位到了”占比</span><em>答过判断选项 ${s.analysisFeedbackAnswered ?? 0} 人</em></div>
      <div class="stat"><b>${s.fallbackUsed ?? 0}</b><span>用过兜底自查</span><em>选过建议起点 ${s.chosenPlanCount ?? 0} 人</em></div>
    </div>
    <div class="grid g4" style="margin-top:14px">
      <div class="stat"><b>${s.parentFeedbackAnswered ?? 0}</b><span>家长反馈数</span><em>分享页提交，按记录去重</em></div>
      <div class="stat"><b>${s.parentYes ?? 0}</b><span>家长：有帮助</span><em>该分析对孩子有帮助</em></div>
      <div class="stat"><b>${s.parentPartial ?? 0}</b><span>家长：部分有帮助</span><em>部分有帮助</em></div>
      <div class="stat"><b>${s.parentNo ?? 0}</b><span>家长：没帮助</span><em>需人工跟进</em></div>
    </div>

    <div class="g2 grid" style="margin-top:14px">
      <section class="card"><h2>偏弱节点分布</h2>
        <div class="dm-bars" style="margin-top:10px">${barRows(topPairs(s.nodeWeak, 14), s.submitted || 0, '还没有已提交的记录。')}</div>
        <div class="hint">按已提交人数计。一个记录可有多个偏弱节点，合计可超过 100%。</div>
      </section>
      <section class="card"><h2>细分环节偏弱分布</h2>
        <div class="dm-bars" style="margin-top:10px">${barRows(topPairs(s.subWeak, 10), s.submitted || 0, '还没有细分偏弱的记录。')}</div>
        <div class="hint">只统计 N03 / N06 / N12 中被本卷覆盖到的层；未覆盖的层不计分也不计入。</div>
      </section>
    </div>

    <div class="g2 grid" style="margin-top:14px">
      <section class="card"><h2>组合判读命中</h2><div class="row" style="margin-top:10px">${chips(topPairs(s.comboCount, 14), '暂无命中。')}</div></section>
      <section class="card"><h2>背离类型与校准回答</h2>
        <div class="row" style="margin-top:10px">${chips(topPairs(s.divCount, 8), '暂无背离。')}</div>
        <div class="row" style="margin-top:10px">
          <span class="pill green">定位到了 ${s.locateYes ?? 0}</span><span class="pill amber">部分是 ${s.locatePartial ?? 0}</span><span class="pill red">还没有 ${s.locateNo ?? 0}</span>
        </div>
        <div class="row" style="margin-top:6px">
          <span class="pill green">有方向 ${s.directionYes ?? 0}</span><span class="pill amber">部分有 ${s.directionPartial ?? 0}</span><span class="pill red">还没有 ${s.directionNo ?? 0}</span>
        </div>
        <div class="hint">引擎版本：${esc((s.engineVersions || []).join(' / ') || '—')}　当前规则版本：${esc(d.engineVersion || '')}</div>
      </section>
    </div>

    <section class="card">
      <div class="row"><div class="grow"><h2 style="margin:0">记录明细</h2><div class="muted">共 ${d.total ?? 0} 条，第 ${d.page ?? 1}/${pages} 页。点“详情”看该记录的节点分、细分、背离与校准回答。</div></div></div>
      <div class="row dm-filter" style="margin-top:10px">
        <input class="input" id="dmQ" placeholder="搜识别码 / 测试代号 / 入口码" value="${esc(S.q)}" style="max-width:240px">
        <select class="input" id="dmOnly" style="max-width:160px">${ONLY.map(([v, t]) => `<option value="${v}"${S.only === v ? ' selected' : ''}>${t}</option>`).join('')}</select>
        <select class="input" id="dmNode" style="max-width:150px"><option value="">全部节点</option>${NODE_ORDER.map(n => `<option value="${n}"${S.node === n ? ' selected' : ''}>${n} 偏弱</option>`).join('')}</select>
        <select class="input" id="dmDiv" style="max-width:150px"><option value="">全部维度</option>${(d.dims || []).map(x => `<option value="${esc(x)}"${S.div === x ? ' selected' : ''}>${esc(x)}背离</option>`).join('')}</select>
        <button class="btn small" id="dmApply">筛选</button><button class="btn small ghost" id="dmReset">重置</button>
      </div>
      <div class="table-wrap" style="margin-top:10px;max-height:560px"><table><thead><tr>
        <th>识别码</th><th>代号</th><th>提交</th><th>用时</th><th>作答</th><th>偏弱节点</th><th>F/G</th><th>组合</th><th>背离</th><th>建议起点</th><th>定位</th><th>方向</th><th>过程信号</th><th>家长反馈</th><th></th>
      </tr></thead><tbody>
        ${rows.map(r => `<tr>
          <td><b>${esc(r.reportId || '—')}</b></td>
          <td>${esc(r.code)}</td>
          <td>${r.submittedAt ? new Date(r.submittedAt).toLocaleDateString() : '—'}</td>
          <td>${r.durationMs ? (r.durationMs / 60000).toFixed(1) + '′' : '—'}</td>
          <td>${r.answered ?? '—'}/${r.total ?? '—'}</td>
          <td>${esc((r.weak || []).join(',') || '—')}</td>
          <td>${esc(r.F || '—')}/${esc(r.G || '—')}</td>
          <td>${esc((r.combos || []).join(',') || '—')}</td>
          <td>${(r.divergenceTypes || []).length ? `<span class="pill amber">${(r.divergenceTypes || []).length}</span>` : '—'}</td>
          <td>${esc(r.chosenPlan || (r.plan || [])[0] || '—')}</td>
          <td>${esc(LOC[r.locate] || '—')}</td>
          <td>${esc(LOC[r.direction] || '—')}</td>
          <td>${(r.flags || []).filter(f => f !== '未见明显异常').length ? `<span class="pill amber">${(r.flags || []).filter(f => f !== '未见明显异常').length}</span>` : '—'}</td>
          <td>${pfPill(r.shareFeedback)}</td>
          <td><button class="btn small" data-detail="${esc(r.id)}">详情</button></td>
        </tr>`).join('') || `<tr><td colspan="15" class="muted">没有符合条件的记录。</td></tr>`}
      </tbody></table></div>
      <div class="row" style="margin-top:10px">
        <button class="btn small" id="dmPrev"${(d.page || 1) <= 1 ? ' disabled' : ''}>上一页</button>
        <span class="muted">第 ${d.page || 1} / ${pages} 页</span>
        <button class="btn small" id="dmNext"${(d.page || 1) >= pages ? ' disabled' : ''}>下一页</button>
      </div>
      <div class="hint">导出的 CSV 含识别码、细分分、背离类型、建议与自查结果，可直接用于析因分析；导出不会发送给任何外部服务。</div>
    </section>`;

  $('#dmRefresh', root)?.addEventListener('click', () => { S.data = null; load(root); });
  $('#dmApply', root)?.addEventListener('click', () => {
    S.q = $('#dmQ', root).value.trim(); S.only = $('#dmOnly', root).value;
    S.node = $('#dmNode', root).value; S.div = $('#dmDiv', root).value;
    S.page = 1; load(root);
  });
  $('#dmReset', root)?.addEventListener('click', () => {
    S.q = ''; S.only = ''; S.node = ''; S.div = ''; S.page = 1; load(root);
  });
  $('#dmQ', root)?.addEventListener('keydown', e => { if (e.key === 'Enter') $('#dmApply', root).click(); });
  $('#dmPrev', root)?.addEventListener('click', () => { if (S.page > 1) { S.page--; load(root); } });
  $('#dmNext', root)?.addEventListener('click', () => { if (S.page < pages) { S.page++; load(root); } });

  $$('[data-detail]', root).forEach(b => b.addEventListener('click', async () => {
    try {
      const d2 = await api('/api/admin/data/detail?id=' + encodeURIComponent(b.dataset.detail));
      const w = modal(detailHTML(d2.row, d2.journey, d2.testDetail));
      $('#dmClose', w)?.addEventListener('click', () => w.remove());
    } catch (e) { toast(e.message); }
  }));

  $$('[data-exp]', root).forEach(b => b.addEventListener('click', async () => {
    try {
      const res = await fetch('/api/admin/export/' + b.dataset.exp, { headers: { 'x-admin-token': getToken() } });
      if (!res.ok) throw new Error('导出失败');
      const blob = await res.blob(); const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = b.dataset.exp === 'json' ? '学迹_全量数据.json' : '学迹_测评记录.csv';
      a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    } catch (e) { toast(e.message); }
  }));
}

export function mountData(root) {
  root.innerHTML = '<div class="card"><div class="muted">正在加载数据…</div></div>';
  load(root);
}