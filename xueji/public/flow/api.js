const TOKEN_KEY = 'xueji_guest_token';

export function getToken() { return localStorage.getItem(TOKEN_KEY) || ''; }
export function setToken(t) { if (t) localStorage.setItem(TOKEN_KEY, t); else localStorage.removeItem(TOKEN_KEY); }
export function clearToken() { localStorage.removeItem(TOKEN_KEY); }

export async function api(path, { method = 'GET', body, token = getToken(), admin = false } = {}) {
  const headers = { 'Content-Type': 'application/json' };
  if (token) headers[admin ? 'x-admin-token' : 'Authorization'] = admin ? token : `Bearer ${token}`;
  const res = await fetch(path, { method, headers, body: body === undefined ? undefined : JSON.stringify(body) });
  const data = await res.json().catch(() => ({}));
  if (!res.ok || data.ok === false) {
    const err = new Error(data.error || '网络请求失败');
    err.status = res.status;
    throw err;
  }
  return data;
}

export async function loginGuest(code) {
  const d = await api('/api/guest/login', { method: 'POST', body: { code }, token: '' });
  setToken(d.token);
  return d;
}
export async function loadJourney() {
  const d = await api('/api/journey');
  return d.journey;
}
export async function markModule1({ skipped = false, skipToTest = false } = {}) {
  const d = await api('/api/journey/module1', { method: 'POST', body: { skipped, skipToTest } });
  return d.journey;
}
export async function sendFeedback(stage, value) {
  const d = await api('/api/journey/feedback', { method: 'POST', body: { stage, value } });
  return d.journey;
}
export async function wantsTest(value) {
  const d = await api('/api/journey/wants-test', { method: 'POST', body: { value } });
  return d.journey;
}
export async function loadTest() {
  const d = await api('/api/journey/test');
  return d;
}
export async function saveAnswer(itemId, key, activeMs) {
  await api('/api/journey/answer', { method: 'POST', body: { itemId, key, activeMs } });
}
export async function submitTest() {
  const d = await api('/api/journey/submit', { method: 'POST', body: { confirm: true } });
  return d.journey;
}
export async function wantsResult(value) {
  const d = await api('/api/journey/wants-result', { method: 'POST', body: { value } });
  return d.journey;
}
export async function markModule3Viewed() {
  const d = await api('/api/journey/module3-view', { method: 'POST', body: {} });
  return d.journey;
}
export async function markDownload(kind, value) {
  const d = await api('/api/journey/download', { method: 'POST', body: { kind, value } });
  return d.journey;
}
// 识别码：只在下载内容与管理端出现，分析页面不展示
export async function fetchReportId() {
  const d = await api('/api/journey/report-id');
  return d.reportId || '';
}
// 下载用：一次取全识别码与判断选项记录
export async function fetchReportBundle() {
  const d = await api('/api/journey/report-id');
  return { reportId: d.reportId || '', analysisFeedback: d.analysisFeedback || null };
}
// 判断选项 / 建议单选 / 兜底自查：只记录，不改变流程状态
export async function sendAnalysisFeedback(payload) {
  const d = await api('/api/journey/analysis-feedback', { method: 'POST', body: payload });
  return d.analysisFeedback || {};
}
// 回退上一界面：只改流程状态，答案与结果都保留
export async function goBack() {
  const d = await api('/api/journey/back', { method: 'POST', body: {} });
  return d.journey;
}
// 识别码恢复：换浏览器后凭下载文件里的识别码找回分析（只读）
export async function fetchRestore(reportId) {
  const d = await api('/api/restore?reportId=' + encodeURIComponent(reportId), { token: '' });
  return d.journey;
}
// 家长分享：生成/刷新 24 小时有效的分享页
export async function createShare() {
  return await api('/api/journey/share', { method: 'POST', body: {} });
}
export async function finishJourney() {
  const d = await api('/api/journey/finish', { method: 'POST', body: {} });
  return d.journey;
}
