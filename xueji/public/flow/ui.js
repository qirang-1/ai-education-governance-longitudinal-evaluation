export const $ = (s, r = document) => r.querySelector(s);
export const $$ = (s, r = document) => [...r.querySelectorAll(s)];
export const esc = v => String(v ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');

export function toast(msg, ms = 2600) {
  let el = document.getElementById('toast');
  if (!el) {
    el = document.createElement('div');
    el.id = 'toast';
    el.style.cssText = 'position:fixed;left:50%;bottom:28px;transform:translateX(-50%);z-index:200;background:#0a2426f2;border:1px solid #5eead455;color:#d9fff7;border-radius:10px;padding:10px 14px;font-size:12px;max-width:min(520px,90vw);text-align:center;box-shadow:0 12px 36px #0008;transition:.2s';
    document.body.appendChild(el);
  }
  el.textContent = msg;
  el.style.opacity = '1';
  clearTimeout(toast.t);
  toast.t = setTimeout(() => { el.style.opacity = '0'; }, ms);
}

export function statusOf(score) {
  if (score === null || score === undefined || Number.isNaN(Number(score))) return { cls: 'na', label: '证据不足', short: '—' };
  if (score >= 75) return { cls: 'green', label: '比较稳', short: Math.round(score) };
  if (score >= 50) return { cls: 'amber', label: '有点波动', short: Math.round(score) };
  return { cls: 'red', label: '先留意', short: Math.round(score) };
}

export function fmtMin(ms) {
  if (!ms || ms < 0) return '—';
  const m = Math.floor(ms / 60000), s = Math.round(ms % 60000 / 1000);
  return m ? `${m} 分 ${s} 秒` : `${s} 秒`;
}

export function downloadBlob(filename, content, type = 'application/octet-stream') {
  const blob = new Blob([content], { type });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 1200);
}

export function modal(html) {
  const wrap = document.createElement('div');
  wrap.className = 'modal';
  wrap.innerHTML = `<div class="panel">${html}</div>`;
  document.body.appendChild(wrap);
  wrap.addEventListener('click', e => { if (e.target === wrap) wrap.remove(); });
  return wrap;
}
