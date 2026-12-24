import { api, getToken, getUser, login, clearAuth, logout } from './api.js';
import { esc, toast } from './ui.js';
import { mountQuestions } from './questions.js';
import { mountCodes } from './codes.js';
import { mountFeedback } from './feedback.js';
import { mountData } from './data.js';

const app = document.getElementById('adminApp');
let tab = 'questions';

function loginView() {
  app.innerHTML = `
    <div class="login-wrap">
      <div class="login-card">
        <div class="kicker">HOST / ADMIN</div>
        <h1>学迹 · 管理端</h1>
        <p>管理题目与发布测试、设置测试码、查看访客反馈。这里的数据来自访客测试，不包含姓名。</p>
        <form id="adminLogin" style="margin-top:18px">
          <div class="field"><label>用户名</label><input class="input" id="adminUser" value="admin" autocomplete="username"></div>
          <div class="field"><label>密码</label><input class="input" id="adminPass" type="password" autocomplete="current-password" placeholder="请输入管理密码"></div>
          <div class="err" id="adminErr" style="color:#b23b3b;font-size:12px;min-height:18px;margin-top:8px"></div>
          <button class="btn primary wide" type="submit" id="adminLoginBtn">登录管理端</button>
        </form>
        <div class="hint" style="margin-top:12px">管理员账号由部署者通过 ADMIN_USER / ADMIN_PASS 环境变量设置。访客请返回 <a href="/">入口页</a>。</div>
      </div>
    </div>`;
  const form = document.getElementById('adminLogin');
  form.addEventListener('submit', async e => {
    e.preventDefault();
    const btn = document.getElementById('adminLoginBtn');
    btn.disabled = true; btn.textContent = '登录中…';
    try {
      await login(document.getElementById('adminUser').value.trim(), document.getElementById('adminPass').value);
      renderShell();
    } catch (err) {
      document.getElementById('adminErr').textContent = err.message;
      btn.disabled = false; btn.textContent = '登录管理端';
    }
  });
}

function shellHTML() {
  return `
    <header class="admin-top"><div class="inner">
      <a class="logo" href="/admin">学迹<small>ADMIN · 管理端</small></a>
      <nav class="admin-tabs">
        <button data-tab="questions" class="${tab === 'questions' ? 'on' : ''}">题目管理</button>
        <button data-tab="codes" class="${tab === 'codes' ? 'on' : ''}">测试码管理</button>
        <button data-tab="feedback" class="${tab === 'feedback' ? 'on' : ''}">反馈管理</button>
        <button data-tab="data" class="${tab === 'data' ? 'on' : ''}">数据管理</button>
      </nav>
      <div class="admin-who"><span>${esc(getUser() || '管理员')}</span><a href="/" class="btn small">访客入口</a><button class="btn small" id="logoutBtn">退出</button></div>
    </div></header>
    <main class="admin-main" id="adminMain"></main>`;
}

function renderShell() {
  if (!getToken()) return loginView();
  app.innerHTML = shellHTML();
  bindShell();
  renderTab();
}
function bindShell() {
  document.querySelectorAll('[data-tab]').forEach(b => b.addEventListener('click', () => {
    tab = b.dataset.tab;
    app.innerHTML = shellHTML();
    bindShell();
    renderTab();
  }));
  document.getElementById('logoutBtn')?.addEventListener('click', async () => {
    try { await api('/api/admin/logout', { method: 'POST', body: {} }); } catch {}
    clearAuth(); loginView();
  });
}
function renderTab() {
  const main = document.getElementById('adminMain');
  if (!main) return;
  if (tab === 'questions') mountQuestions(main);
  else if (tab === 'codes') mountCodes(main);
  else if (tab === 'data') mountData(main);
  else mountFeedback(main);
}

if (getToken()) {
  api('/api/admin/questions').then(() => renderShell()).catch(() => { clearAuth(); loginView(); });
} else loginView();
