import { getToken, clearToken, loadJourney, wantsTest, wantsResult, goBack, fetchRestore } from './api.js';
import { esc, toast } from './ui.js';
import { renderModule1 } from './module1.js';
import { renderModule2 } from './module2.js';
import { renderModule3 } from './module3.js';
import { renderFeedback } from './feedback.js';
import { renderTestDownload, renderAnalysisDownload, endHTML } from './download.js';

const root = document.getElementById('flowRoot');
const top = document.getElementById('flowTop');
const steps = [...document.querySelectorAll('.flow-steps .s')];
const meta = document.getElementById('flowMeta');
let journey = null;
let loading = false;

function setSteps() {
  const s = journey?.status || 'module1';
  let n = 1;
  if (s === 'feedback1' || s === 'willing_test') n = 2;
  if (s === 'module2' || s === 'feedback2' || s === 'willing_result') n = 2;
  if (s === 'module3' || s === 'feedback3' || s === 'feedback4' || s === 'feedback5' || s === 'feedback6' || s === 'download') n = 3;
  if (s === 'test_download' || s === 'done') n = 3;
  steps.forEach((el, i) => {
    const idx = i + 1;
    el.classList.toggle('on', idx === n);
    el.classList.toggle('done', idx < n);
  });
  if (meta) meta.textContent = journey ? `${journey.code} · ${journey.form?.name || '学习节点测评'}` : '';
}

function topVisible(v) {
  if (top) top.style.display = v ? '' : 'none';
}

// 回退上一界面：模块1演示与结束页不显示；识别码恢复的只读视图也不显示
const backBar = document.getElementById('flowBack');
const backBtn = document.getElementById('flowBackBtn');
let backBusy = false;
function syncBack() {
  if (!backBar) return;
  const s = journey?.status || '';
  const show = !!journey && !journey.readonly && s !== 'module1' && s !== 'done' && s !== 'declined_test';
  backBar.hidden = !show;
}
backBtn?.addEventListener('click', async () => {
  if (backBusy || !journey || journey.readonly) return;
  backBusy = true; backBtn.disabled = true;
  try { journey = await goBack(); render(); }
  catch (e) { toast(e.message); }
  backBusy = false; backBtn.disabled = false;
});

function errorCard(e) {
  topVisible(false);
  root.innerHTML = `<section class="card" style="margin-top:24px"><h2>暂时无法继续</h2><p class="muted">${esc(e.message || '网络请求失败')}</p><div class="row" style="margin-top:14px"><button class="btn primary" id="retry">重试</button><a class="btn" href="/">回到入口</a></div></section>`;
  root.querySelector('#retry')?.addEventListener('click', () => location.reload());
}

function loadingCard(label = '正在准备下一步…') {
  root.innerHTML = `<div class="m1-loading" style="position:static;min-height:260px">${esc(label)}</div>`;
}

async function refresh() {
  try {
    journey = await loadJourney();
  } catch (e) {
    if (e.status === 401) { clearToken(); location.href = '/'; return; }
    errorCard(e); return;
  }
  render();
}

function renderWillingTest() {
  topVisible(true); setSteps();
  root.innerHTML = `
    <div class="flow-head"><div><div class="step-kicker">NEXT / 选择</div><h1>你愿意继续了解自己各节点的可能表现吗？</h1>
    <p>接下来是一组由管理员发布的选择题，约 10–15 分钟。它不是考试，不排名，也不诊断；你可以随时停下来。</p></div><span class="pill">模块 2</span></div>
    <section class="card">
      <div class="feedback-q">是否进入测试板块？</div>
      <div class="feedback-note">如果不愿意，也可以直接结束；不会有任何“必须完成”的记录。</div>
      <button class="choice" data-go="yes"><b>愿意，进入测试</b><span>我想看看这些题目能不能帮我更具体地了解自己的学习状态。</span></button>
      <button class="choice" data-go="no"><b>暂时不愿意</b><span>我现在不想做题，先到这里。</span></button>
    </section>`;
  root.querySelectorAll('[data-go]').forEach(b => b.addEventListener('click', async () => {
    b.disabled = true;
    try { await wantsTest(b.dataset.go === 'yes'); await refresh(); }
    catch (e) { b.disabled = false; toast(e.message); }
  }));
}

function renderWillingResult() {
  topVisible(true); setSteps();
  root.innerHTML = `
    <div class="flow-head"><div><div class="step-kicker">NEXT / 选择</div><h1>你想现在了解自己的测评结果吗？</h1>
    <p>结果会用节点图呈现，并附上数据质量提示。它不是诊断，也不会替你做结论。</p></div><span class="pill">模块 3</span></div>
    <section class="card">
      <div class="feedback-q">是否进入测评分析？</div>
      <div class="feedback-note">如果暂时不想看，可以下载本次测试详情表格带走，之后再看。</div>
      <button class="choice" data-go="yes"><b>愿意，查看分析</b><span>看数据质量、14 个节点和五个底层维度。</span></button>
      <button class="choice" data-go="no"><b>暂时不看分析</b><span>我只需要本次测试的原始作答详情。</span></button>
    </section>`;
  root.querySelectorAll('[data-go]').forEach(b => b.addEventListener('click', async () => {
    b.disabled = true;
    try { await wantsResult(b.dataset.go === 'yes'); await refresh(); }
    catch (e) { b.disabled = false; toast(e.message); }
  }));
}

async function render() {
  if (!journey) return;
  setSteps();
  syncBack();
  const s = journey.status;
  if (s === 'module1') { topVisible(false); renderModule1(root, refresh); return; }
  if (s === 'feedback1') { topVisible(true); renderFeedback(root, journey, 1, refresh); return; }
  if (s === 'willing_test') { renderWillingTest(); return; }
  if (s === 'declined_test') { topVisible(true); root.innerHTML = `<div style="padding-top:28px">${endHTML('declined')}</div>`; return; }
  if (s === 'module2') {
    topVisible(true); loadingCard('正在加载测试…');
    renderModule2(root, refresh); return;
  }
  if (s === 'feedback2') { topVisible(true); renderFeedback(root, journey, 2, refresh); return; }
  if (s === 'willing_result') { renderWillingResult(); return; }
  if (s === 'test_download') { topVisible(true); renderTestDownload(root, journey, refresh); return; }
  if (s === 'module3') {
    topVisible(true); renderModule3(root, journey, refresh); return;
  }
  if (/^feedback[3-6]$/.test(s)) { topVisible(true); renderFeedback(root, journey, Number(s.slice(-1)), refresh); return; }
  if (s === 'download') { topVisible(true); renderAnalysisDownload(root, journey, refresh); return; }
  if (s === 'done') { topVisible(true); root.innerHTML = `<div style="padding-top:28px">${endHTML('done')}</div>`; return; }
  errorCard(new Error('未知的流程状态：' + s));
}

async function boot() {
  // 换浏览器后凭识别码恢复：/flow?restore=XJ-xxxxxx-xxxx-x
  const rid = new URLSearchParams(location.search).get('restore');
  if (rid) {
    loadingCard('正在恢复报告…');
    try {
      journey = await fetchRestore(rid);
      topVisible(true);
      render();
      return;
    } catch (e) {
      topVisible(false);
      root.innerHTML = `<section class="card" style="margin-top:24px"><h2>没有找到这份报告</h2><p class="muted">${esc(e.message || '识别码不正确')}</p><p class="muted">识别码在下载文件的开头几行（形如 XJ-261211-ABCD-E）。如仍有疑问，欢迎邮件联系 2714208602@qq.com。</p><div class="row" style="margin-top:14px"><a class="btn primary" href="/">回到入口</a></div></section>`;
      return;
    }
  }
  if (!getToken()) { location.href = '/'; return; }
  loadingCard();
  await refresh();
}

boot();
