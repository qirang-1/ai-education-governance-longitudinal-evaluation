import { api } from './api.js';
import { $, $$, esc, toast } from './ui.js';

let S = { config: null, codes: [], loading: false };

function copyText(text) {
  try {
    if (navigator.clipboard && window.isSecureContext) return navigator.clipboard.writeText(text);
  } catch {}
  const ta = document.createElement('textarea');
  ta.value = text; ta.style.position = 'fixed'; ta.style.opacity = '0';
  document.body.appendChild(ta); ta.select();
  try { document.execCommand('copy'); } catch {}
  ta.remove();
  return Promise.resolve();
}

async function load(root) {
  if (S.loading) return;
  S.loading = true;
  try {
    const d = await api('/api/admin/codes');
    S.config = d.config; S.codes = d.codes || []; render(root);
  } catch (e) { toast(e.message); }
  S.loading = false;
}

function render(root) {
  const c = S.config || {};
  root.innerHTML = `
    <div class="page-head"><div><div class="kicker">ACCESS MANAGEMENT</div><h1>测试码管理</h1><p>访客用测试码进入；管理员可以选择一个固定测试码，也可以关闭固定码、生成一次性测试码。</p></div></div>
    <div class="g2 grid">
      <section class="card">
        <div class="row"><div class="grow"><h2 style="margin:0">固定测试码</h2><div class="muted">开启后，所有访客使用同一个测试码；适合现场统一发放。</div></div>
        <label class="pill ${c.fixedCodeEnabled ? 'green' : ''}" style="cursor:pointer"><input type="checkbox" id="fixedToggle" ${c.fixedCodeEnabled ? 'checked' : ''} style="margin-right:5px">启用</label></div>
        <div class="codecard"><div class="muted">当前固定测试码</div><div class="code" id="fixedCode">${esc(c.fixedCode || '未设置')}</div><div class="sub">访客在入口页输入这个码；不区分大小写。</div></div>
        <div class="field"><label>修改固定测试码</label><div class="row"><input class="input grow" id="fixedInput" value="${esc(c.fixedCode || '')}" maxlength="24" placeholder="字母/数字，至少 4 位"><button class="btn" id="randomCode">随机</button></div></div>
        <div class="row" style="margin-top:10px"><button class="btn primary" id="saveFixed">保存设置</button><button class="btn small" id="copyCode">复制测试码</button></div>
        <div class="hint">关闭固定码后，必须至少生成一个未使用的一次性测试码，访客才能进入。</div>
      </section>
      <section class="card">
        <h2>访客入口</h2>
        <div class="muted">把入口链接和测试码发给访客。管理端不要公开分享给访客。</div>
        <div class="field"><label>访客入口</label><input class="input" readonly value="${esc(location.origin + '/')}"></div>
        <div class="field"><label>管理入口（仅管理员）</label><input class="input" readonly value="${esc(location.origin + '/admin')}"></div>
        <div class="notice" style="margin-top:12px">当前公网是明文 HTTP 时，测试码与作答在传输链路上不加密；仅建议在熟悉的现场短期使用。</div>
      </section>
    </div>
    <section class="card">
      <div class="row"><div class="grow"><h2 style="margin:0">一次性测试码</h2><div class="muted">每个码只能创建一次访客记录；失效后可重新生成。固定码关闭时，它们是唯一入口。</div></div>
        <span class="pill">${S.codes.filter(x => !x.usedAt && !x.revoked).length} 个可用</span></div>
      <div class="row" style="margin-top:10px"><input class="input" id="genCount" type="number" min="1" max="100" value="10" style="width:100px"><button class="btn primary" id="genBtn">生成测试码</button><button class="btn small" id="copyUnused">复制全部可用码</button></div>
      <div style="margin-top:10px;max-height:420px;overflow:auto">
        ${S.codes.length ? S.codes.slice().reverse().map(x => `<div class="code-row"><code>${esc(x.code)}</code><span class="pill ${x.revoked ? 'red' : x.usedAt ? 'amber' : 'green'}">${x.revoked ? '已撤销' : x.usedAt ? '已使用' : '可用'}</span><span class="grow"></span><span class="muted">${x.usedAt ? new Date(x.usedAt).toLocaleString() : new Date(x.createdAt).toLocaleDateString()}</span>${!x.usedAt && !x.revoked ? `<button class="btn small" data-copy="${esc(x.code)}">复制</button><button class="btn small" data-revoke="${esc(x.code)}">撤销</button>` : ''}</div>`).join('') : '<div class="muted" style="padding:12px">还没有一次性测试码。</div>'}
      </div>
    </section>`;
  bind(root);
}

function bind(root) {
  root.querySelector('#saveFixed')?.addEventListener('click', async e => {
    const btn = e.currentTarget; btn.disabled = true;
    try {
      await api('/api/admin/config', { method: 'POST', body: { fixedCodeEnabled: root.querySelector('#fixedToggle').checked, fixedCode: root.querySelector('#fixedInput').value.trim() } });
      toast('测试码设置已保存'); S.loading = false; await load(root);
    } catch (err) { btn.disabled = false; toast(err.message); }
  });
  root.querySelector('#randomCode')?.addEventListener('click', () => {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    let s = ''; for (let i = 0; i < 8; i++) s += chars[Math.floor(Math.random() * chars.length)];
    root.querySelector('#fixedInput').value = s;
  });
  root.querySelector('#copyCode')?.addEventListener('click', async () => {
    try { await copyText(S.config?.fixedCode || ''); toast('已复制固定测试码'); }
    catch { toast('复制失败，请手动选择'); }
  });
  root.querySelector('#genBtn')?.addEventListener('click', async e => {
    e.currentTarget.disabled = true;
    try {
      const n = Math.max(1, Math.min(100, Number(root.querySelector('#genCount').value) || 10));
      await api('/api/admin/codes/generate', { method: 'POST', body: { count: n } });
      toast('已生成 ' + n + ' 个测试码'); S.loading = false; await load(root);
    } catch (err) { e.currentTarget.disabled = false; toast(err.message); }
  });
  root.querySelector('#copyUnused')?.addEventListener('click', async () => {
    const text = S.codes.filter(x => !x.usedAt && !x.revoked).map(x => x.code).join('\n');
    try { await copyText(text); toast('已复制可用测试码'); } catch { toast('复制失败'); }
  });
  $$('[data-copy]', root).forEach(b => b.addEventListener('click', async () => {
    try { await copyText(b.dataset.copy); toast('已复制 ' + b.dataset.copy); } catch { toast('复制失败'); }
  }));
  $$('[data-revoke]', root).forEach(b => b.addEventListener('click', async () => {
    if (!confirm('撤销这个测试码？')) return;
    try { await api('/api/admin/code/revoke', { method: 'POST', body: { code: b.dataset.revoke } }); toast('已撤销'); S.loading = false; await load(root); }
    catch (e) { toast(e.message); }
  }));
}

export function mountCodes(root) {
  root.innerHTML = '<div class="card"><div class="muted">正在加载测试码…</div></div>';
  load(root);
}
