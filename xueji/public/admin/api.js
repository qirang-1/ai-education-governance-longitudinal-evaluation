const KEY = 'xueji_admin_token';
const USER = 'xueji_admin_user';
export function getToken() { return sessionStorage.getItem(KEY) || ''; }
export function getUser() { return sessionStorage.getItem(USER) || ''; }
export function setAuth(token, username) { sessionStorage.setItem(KEY, token); sessionStorage.setItem(USER, username); }
export function clearAuth() { sessionStorage.removeItem(KEY); sessionStorage.removeItem(USER); }

export async function api(path, { method = 'GET', body } = {}) {
  const headers = { 'Content-Type': 'application/json', 'x-admin-token': getToken() };
  const res = await fetch(path, { method, headers, body: body === undefined ? undefined : JSON.stringify(body) });
  const data = await res.json().catch(() => ({}));
  if (!res.ok || data.ok === false) {
    const err = new Error(data.error || '请求失败');
    err.status = res.status;
    throw err;
  }
  return data;
}
export async function login(username, password) {
  const res = await fetch('/api/admin/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ username, password }) });
  const data = await res.json().catch(() => ({}));
  if (!res.ok || data.ok === false) throw new Error(data.error || '登录失败');
  setAuth(data.token, data.username);
  return data;
}
export function logout() { clearAuth(); location.reload(); }
