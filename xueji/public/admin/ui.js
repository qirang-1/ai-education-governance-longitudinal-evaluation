export const $ = (s, r = document) => r.querySelector(s);
export const $$ = (s, r = document) => [...r.querySelectorAll(s)];
export const esc = v => String(v ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
export function toast(msg, ms = 2600) {
  const el = document.getElementById('toast');
  el.textContent = msg; el.classList.remove('hidden'); el.style.opacity = '1';
  clearTimeout(toast.t); toast.t = setTimeout(() => { el.style.opacity = '0'; setTimeout(() => el.classList.add('hidden'), 200); }, ms);
}
export function modal(html) {
  const w = document.createElement('div'); w.className = 'modal'; w.innerHTML = `<div class="panel">${html}</div>`;
  document.body.appendChild(w);
  w.addEventListener('click', e => { if (e.target === w) w.remove(); });
  return w;
}
export function fmt(n, d = 0) { return n === null || n === undefined || Number.isNaN(Number(n)) ? '—' : Number(n).toFixed(d).replace(/\.0+$/, ''); }
export const CAT = { phenomenon: '现象题', general: '通用能力', scenario: '情境题', attention: '注意力', reference: '节点对照' };
