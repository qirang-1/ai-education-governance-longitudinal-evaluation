import { api, getToken } from './api.js';
import { $, $$, esc, fmt, toast } from './ui.js';

let S = { loading: false, data: null };

async function load(root) {
  if (S.loading) return;
  S.loading = true;
  try {
    const d = await api('/api/admin/feedback');
    S.data = d; render(root);
  } catch (e) { toast(e.message); }
  S.loading = false;
}

const F1 = { useful: '有用', neutral: '一般', not_useful: '没什么用' };
const F2 = { helpful: '有帮助', neutral: '一般', not_helpful: '没帮助' };
const F3 = { fit: '符合', partial: '部分符合', not_fit: '不符合' };

function render(root) {
  const d = S.data; if (!d) return;
  const s = d.stats; const rows = d.journeys || [];
  root.innerHTML = `
    <div class="page-head"><div><div class="kicker">FEEDBACK MANAGEMENT</div><h1>反馈管理</h1><p>只统计访客测试码产生的反馈；管理员操作不计入。这里看“进入反馈 1 的人数、选择有用的人数和比率”。</p></div><button class="btn" id="refreshFb">刷新</button></div>
    <div class="grid g4">
      <div class="stat"><b>${s.enteredF1}</b><span>进入反馈 1</span></div>
      <div class="stat"><b>${s.useful}</b><span>反馈 1 选择“有用”</span><em>${s.usefulRate}% · 按进入 ${s.enteredF1} 人（已答 ${s.f1Answered}，按已答 ${s.usefulRateAnswered}%）</em></div>
      <div class="stat"><b>${s.helpful}</b><span>反馈 2 选择“有帮助”</span><em>${s.helpfulRate}% · 按已答 ${s.f2Answered} 人</em></div>
      <div class="stat"><b>${s.fit}</b><span>反馈 3 选择“符合”</span><em>${s.fitRate}% · 按已答 ${s.f3Answered} 人</em></div>
    </div>
    <div class="g2 grid" style="margin-top:14px">
      <section class="card"><h2>反馈 1 · 节点演示是否有用</h2>
        <div class="row" style="margin-top:8px"><span class="pill green">有用 ${s.useful}</span><span class="pill amber">一般 ${s.neutral1}</span><span class="pill red">没什么用 ${s.not1}</span></div>
        <div class="muted" style="margin-top:8px">进入反馈 1 人数：${s.enteredF1}；已选择：${s.f1Answered}；“有用”比率：${s.usefulRate}%（有用 / 进入）；按已答人数为 ${s.usefulRateAnswered}%。</div>
        <div class="hint">这个数字只代表访客对演示的主观反馈，不代表演示本身的质量结论。</div>
      </section>
      <section class="card"><h2>后续意愿</h2>
        <div class="stat" style="margin-top:8px"><b>${s.f4Yes} <small style="font-size:11px;color:#6d7f78">/ ${s.f4Answered}</small></b><span>希望生成家长支持建议</span></div>
        <div class="stat" style="margin-top:8px"><b>${s.f5Yes} <small style="font-size:11px;color:#6d7f78">/ ${s.f5Answered}</small></b><span>希望生成给老师的状态描述</span></div>
        <div class="stat" style="margin-top:8px"><b>${s.f6Yes} <small style="font-size:11px;color:#6d7f78">/ ${s.f6Answered}</small></b><span>希望增加科目化节点演示</span></div>
      </section>
    </div>
    <section class="card">
      <div class="row"><div class="grow"><h2 style="margin:0">访客反馈明细</h2><div class="muted">共 ${rows.length} 个访客记录。未提交测试的访客也会保留其反馈。</div></div>
        <button class="btn small" data-exp="json">导出 JSON</button><button class="btn small" data-exp="journeys.csv">导出 CSV</button></div>
      <div class="table-wrap" style="margin-top:10px;max-height:520px"><table><thead><tr><th>测试代号</th><th>进入</th><th>节点演示</th><th>测试</th><th>结果</th><th>F1</th><th>F2</th><th>F3</th><th>F4</th><th>F5</th><th>F6</th><th>下载</th><th>质量</th></tr></thead><tbody>
        ${rows.map(j => `<tr><td><b>${esc(j.code)}</b></td><td>${j.createdAt ? new Date(j.createdAt).toLocaleDateString() : '—'}</td><td>${j.module1Status === 'completed' ? '完成' : j.module1Status === 'skipped' ? '跳过' : '—'}</td><td>${j.testSubmitted ? '已提交' : '—'}</td><td>${j.resultViewed ? '已看' : '—'}</td><td>${esc(F1[j.feedbacks?.f1] || '—')}</td><td>${esc(F2[j.feedbacks?.f2] || '—')}</td><td>${esc(F3[j.feedbacks?.f3] || '—')}</td><td>${j.feedbacks?.f4 === 'yes' ? '希望' : j.feedbacks?.f4 === 'no' ? '不需要' : '—'}</td><td>${j.feedbacks?.f5 === 'yes' ? '希望' : j.feedbacks?.f5 === 'no' ? '不需要' : '—'}</td><td>${j.feedbacks?.f6 === 'yes' ? '希望' : j.feedbacks?.f6 === 'no' ? '不需要' : '—'}</td><td>${j.downloads?.detail || j.downloads?.analysis || '—'}</td><td>${(j.quality || []).slice(0, 3).join(' / ') ? `<span class="pill amber">${esc((j.quality || []).slice(0, 3).join(' / '))}</span>` : '—'}</td></tr>`).join('') || '<tr><td colspan="13" class="muted">还没有访客反馈。</td></tr>'}
      </tbody></table></div>
    </section>`;
  root.querySelector('#refreshFb')?.addEventListener('click', () => { S.data = null; load(root); });
  $$('[data-exp]', root).forEach(b => b.addEventListener('click', async () => {
    try {
      const res = await fetch('/api/admin/export/' + b.dataset.exp, { headers: { 'x-admin-token': getToken() } });
      if (!res.ok) throw new Error('导出失败');
      const blob = await res.blob(); const a = document.createElement('a');
      a.href = URL.createObjectURL(blob); a.download = b.dataset.exp === 'json' ? 'xueji_v2_export.json' : 'xueji_v2_journeys.csv'; a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    } catch (e) { toast(e.message); }
  }));
}

export function mountFeedback(root) {
  root.innerHTML = '<div class="card"><div class="muted">正在加载反馈…</div></div>';
  load(root);
}
