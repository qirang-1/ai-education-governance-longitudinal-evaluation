import { api, getToken, setToken, clearToken } from './flow/api.js';
import { esc, toast } from './flow/ui.js';

const form = document.getElementById('loginForm');
const input = document.getElementById('codeInput');
const err = document.getElementById('loginErr');
const btn = document.getElementById('loginBtn');
const cont = document.getElementById('continueBox');
let busy = false;

input.addEventListener('input', () => {
  input.value = input.value.toUpperCase().replace(/[^A-Z0-9-]/g, '');
  err.textContent = '';
});

async function checkExisting() {
  const t = getToken();
  if (!t) return;
  try {
    const d = await api('/api/journey');
    if (d.journey) {
      cont.classList.remove('hidden');
      const meta = document.createElement('div');
      meta.className = 'hint';
      meta.textContent = `上次进度：${d.journey.code} · ${d.journey.status === 'module1' ? '待完成节点演示' : d.journey.status === 'module2' ? '测试进行中' : d.journey.status === 'done' ? '已完成' : '待继续'}`;
      cont.insertBefore(meta, cont.querySelector('.row'));
    }
  } catch (e) {
    if (e.status === 401) clearToken();
  }
}

document.getElementById('continueBtn')?.addEventListener('click', () => { location.href = '/flow'; });
document.getElementById('resetBtn')?.addEventListener('click', () => {
  clearToken(); cont.classList.add('hidden'); toast('已清除本机上次进度，可以输入新的测试码'); input.focus();
});

form.addEventListener('submit', async e => {
  e.preventDefault();
  if (busy) return;
  const code = input.value.trim();
  if (!code) { err.textContent = '请输入测试码'; input.focus(); return; }
  busy = true; btn.disabled = true; btn.textContent = '正在进入…'; err.textContent = '';
  try {
    const res = await fetch('/api/guest/login', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ code })
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok || data.ok === false) throw new Error(data.error || '测试码无效');
    setToken(data.token);
    location.href = '/flow';
  } catch (e2) {
    err.textContent = e2.message;
    busy = false; btn.disabled = false; btn.textContent = '进入学习宇宙'; input.focus();
  }
});

// 扫码带码进入：URL 含 ?code= 时自动登录，免手动输入（失败回退手动表单）
async function autoEnter() {
  const code = (new URLSearchParams(location.search).get('code') || '').trim().toUpperCase();
  if (!code) return false;
  err.textContent = '';
  btn.disabled = true; btn.textContent = '扫码进入中…';
  try {
    const res = await fetch('/api/guest/login', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ code })
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok || data.ok === false) throw new Error(data.error || '测试码无效');
    setToken(data.token);
    location.href = '/flow';
    return true;
  } catch (e2) {
    err.textContent = '自动进入失败：' + e2.message + '（可手动输入测试码）';
    input.value = code;
    busy = false; btn.disabled = false; btn.textContent = '进入学习宇宙';
    return false;
  }
}

autoEnter().then(ok => { if (!ok) checkExisting(); });
