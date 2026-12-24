import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import crypto from 'node:crypto';
import zlib from 'node:zlib';
import { fileURLToPath } from 'node:url';
import { computeResult, JUDGMENT } from './public/shared/scoring.js';
import { qrSvg } from './qr.mjs';
import { NODE_STORY, buildReportBlocks } from './public/flow/module3.js';

const ROOT = path.dirname(fileURLToPath(import.meta.url));
const PUBLIC = path.join(ROOT, 'public');
const DATA = path.join(ROOT, 'data');
const PORT0 = Number(process.env.PORT || 8920);
const HOST = process.env.HOST || '0.0.0.0';
const ADMIN_USER = process.env.ADMIN_USER || 'admin';
const ADMIN_PASS = process.env.ADMIN_PASS || 'change-me-please';
const ADMIN_TTL = 8 * 60 * 60 * 1000;
const adminSessions = new Map();
let port = PORT0;
const gzipCache = new Map();

const MIME = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8', '.json': 'application/json; charset=utf-8',
  '.png': 'image/png', '.svg': 'image/svg+xml', '.ico': 'image/x-icon',
  '.woff2': 'font/woff2', '.txt': 'text/plain; charset=utf-8'
};

const DEFAULT_CONFIG = {
  siteName: '学迹',
  fixedCodeEnabled: true,
  fixedCode: 'DEMO2026',
  updatedAt: Date.now()
};

function readJson(p, fallback) {
  try { return JSON.parse(fs.readFileSync(p, 'utf8')); } catch { return fallback; }
}
function writeJson(p, v) {
  const tmp = `${p}.${process.pid}.tmp`;
  fs.writeFileSync(tmp, JSON.stringify(v, null, 2), 'utf8');
  fs.renameSync(tmp, p);
}
function bank() { return readJson(path.join(DATA, 'bank.json'), { items: [], nodes: [], dims: [], support: {}, groups: [] }); }
function config() { return readJson(path.join(DATA, 'config.json'), DEFAULT_CONFIG); }
function codes() { return readJson(path.join(DATA, 'codes.json'), []); }
function forms() { return readJson(path.join(DATA, 'forms.json'), []); }
function journeys() { return readJson(path.join(DATA, 'journeys.json'), []); }
function saveJourneys(v) { writeJson(path.join(DATA, 'journeys.json'), v); }
function saveForm(v) { writeJson(path.join(DATA, 'forms.json'), v); }

function ensure() {
  fs.mkdirSync(DATA, { recursive: true });
  if (!fs.existsSync(path.join(DATA, 'bank.json'))) throw new Error('data/bank.json 缺失');
  if (!fs.existsSync(path.join(DATA, 'config.json'))) writeJson(path.join(DATA, 'config.json'), DEFAULT_CONFIG);
  if (!fs.existsSync(path.join(DATA, 'codes.json'))) writeJson(path.join(DATA, 'codes.json'), []);
  if (!fs.existsSync(path.join(DATA, 'journeys.json'))) writeJson(path.join(DATA, 'journeys.json'), []);
  if (!fs.existsSync(path.join(DATA, 'forms.json'))) {
    const seedPath = path.join(DATA, 'default-form.json');
    if (fs.existsSync(seedPath)) {
      const seed = readJson(seedPath, null);
      if (seed && Array.isArray(seed.itemIds) && seed.itemIds.length) {
        writeJson(path.join(DATA, 'forms.json'), [{ ...seed, open: true, updatedAt: Date.now() }]);
        return;
      }
    }
    const b = bank();
    const itemIds = Array.isArray(b.demoIds) && b.demoIds.length ? b.demoIds.slice() : b.items.filter(i => i.scoreable).slice(0, 35).map(i => i.id);
    writeJson(path.join(DATA, 'forms.json'), [{
      id: 'default-form', name: '学习节点测评 · 基础版',
      desc: '14 个节点 + 通用能力 + 注意力检查。约 15 分钟。',
      itemIds, open: true, createdAt: Date.now(), updatedAt: Date.now()
    }]);
  }
}

function json(res, code, obj) {
  const b = JSON.stringify(obj);
  res.writeHead(code, {
    'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store',
    'Content-Length': Buffer.byteLength(b)
  });
  res.end(b);
}
function bad(res, code, msg) { json(res, code, { ok: false, error: msg }); }
function text(res, code, msg, type = 'text/plain; charset=utf-8') {
  res.writeHead(code, { 'Content-Type': type, 'Cache-Control': 'no-store' });
  res.end(msg);
}
function body(req) {
  return new Promise((resolve, reject) => {
    let n = 0, s = '';
    req.on('data', c => {
      n += c.length;
      if (n > 16 * 1024 * 1024) { reject(new Error('body too large')); req.destroy(); return; }
      s += c;
    });
    req.on('end', () => { try { resolve(s ? JSON.parse(s) : {}); } catch { reject(new Error('bad json')); } });
    req.on('error', reject);
  });
}
function id(n = 16) { return crypto.randomBytes(n).toString('hex'); }
function cleanCode(v) { return String(v || '').trim().toUpperCase().replace(/[^A-Z0-9-]/g, ''); }
function adminAuth(req) {
  const t = String(req.headers['x-admin-token'] || '');
  const s = adminSessions.get(t);
  if (!s) return null;
  if (s.expiresAt < Date.now()) { adminSessions.delete(t); return null; }
  return s;
}
function guestAuth(req) {
  const h = String(req.headers.authorization || '');
  const t = h.startsWith('Bearer ') ? h.slice(7) : '';
  if (!t) return null;
  return journeys().find(j => j.token === t) || null;
}
// 注意：reportId / analysisFeedback 不在白名单内，识别码只经 /api/journey/report-id 单独下发
function publicJourney(j) {
  return {
    id: j.id, code: j.code, status: j.status, module1Status: j.module1Status || 'pending',
    createdAt: j.createdAt, module1At: j.module1At || null, submittedAt: j.test?.submittedAt || null,
    durationMs: j.test?.durationMs || null,
    form: j.test ? { id: j.test.formId, name: j.test.formName, count: j.test.itemIds.length } : null,
    feedbacks: j.feedbacks || {}, downloads: j.downloads || {},
    result: j.result || null,
    resultViewedAt: j.resultViewedAt || null,
    testDetail: testDetailOf(j)
  };
}
function publicQuestion(it) {
  return {
    id: it.id, stem: it.stem, category: it.category, nodeId: it.nodeId || '', nodeName: it.nodeName || '',
    dim: it.dim || '', scoreable: !!it.scoreable,
    options: (it.options || []).map(o => ({ key: o.key, text: o.text }))
  };
}
// 逐题作答明细（不含正确答案与norm，学生端/恢复/管理端/导出共用）
function testDetailOf(j) {
  if (!j.test) return null;
  const b = bank(); const imap = Object.fromEntries((b.items || []).map(i => [i.id, i]));
  return {
    items: (j.test.itemIds || []).map(iid => imap[iid]).filter(Boolean).map(publicQuestion),
    answers: j.test.answers || {}, timing: j.test.timing || {}
  };
}
function answersDetailOf(j) {
  const b = bank(); const imap = Object.fromEntries((b.items || []).map(i => [i.id, i]));
  const t = j.test || {}; const answers = t.answers || {}, timing = t.timing || {};
  return (t.itemIds || []).map(iid => {
    const it = imap[iid]; if (!it) return null;
    const a = answers[iid] || null; const o = (it.options || []).find(x => x.key === a);
    return {
      id: it.id, category: it.category, nodeId: it.nodeId || '', stem: it.stem,
      answer: a, answerText: o?.text || '',
      options: (it.options || []).map(x => ({ key: x.key, text: x.text })),
      activeMs: timing[iid]?.activeMs ?? null
    };
  }).filter(Boolean);
}
function openForm() {
  const list = forms();
  return list.find(f => f.open) || null;
}
function formPublic(f) {
  if (!f) return null;
  return { id: f.id, name: f.name, desc: f.desc || '', count: (f.itemIds || []).length };
}
function feedbackStats(js) {
  const enteredF1 = js.filter(j => j.module1At && j.module1Status !== 'skipped').length;
  const f1 = js.filter(j => j.feedbacks?.f1);
  const useful = f1.filter(j => j.feedbacks.f1 === 'useful').length;
  const neutral1 = f1.filter(j => j.feedbacks.f1 === 'neutral').length;
  const not1 = f1.filter(j => j.feedbacks.f1 === 'not_useful').length;
  const f2 = js.filter(j => j.feedbacks?.f2);
  const helpful = f2.filter(j => j.feedbacks.f2 === 'helpful').length;
  const f3 = js.filter(j => j.feedbacks?.f3);
  const fit = f3.filter(j => j.feedbacks.f3 === 'fit').length;
  const partial = f3.filter(j => j.feedbacks.f3 === 'partial').length;
  const notFit = f3.filter(j => j.feedbacks.f3 === 'not_fit').length;
  const yes = (k) => js.filter(j => j.feedbacks?.[k] === 'yes').length;
  const answered = (k) => js.filter(j => j.feedbacks?.[k]).length;
  return {
    enteredF1, f1Answered: f1.length, useful, neutral1, not1,
    usefulRate: enteredF1 ? Math.round(useful / enteredF1 * 1000) / 10 : 0,
    usefulRateAnswered: f1.length ? Math.round(useful / f1.length * 1000) / 10 : 0,
    f2Answered: f2.length, helpful, helpfulRate: f2.length ? Math.round(helpful / f2.length * 1000) / 10 : 0,
    f3Answered: f3.length, fit, partial, notFit, fitRate: f3.length ? Math.round(fit / f3.length * 1000) / 10 : 0,
    f4Answered: answered('f4'), f4Yes: yes('f4'),
    f5Answered: answered('f5'), f5Yes: yes('f5'),
    f6Answered: answered('f6'), f6Yes: yes('f6'),
    downloadAnswered: js.filter(j => j.downloads?.analysis || j.downloads?.detail).length,
    downloadYes: js.filter(j => j.downloads?.analysis === 'yes' || j.downloads?.detail === 'yes').length
  };
}

function dataRow(j) {
  const r = j.result || {};
  const af = j.analysisFeedback || {};
  const fb = af.fallback || {};
  const subs = r.subScores || {};
  const subText = Object.entries(subs).map(([nid, arr]) =>
    nid + ':' + (arr || []).map(s => s.name + '=' + (s.covered ? s.score : '未测')).join('/')
  ).join('; ');
  const divTypes = (r.divergence?.triggered || []).map(d => d.dim + '/' + (d.types || []).join('+'));
  const checks = fb.checks || {};
  const failNodes = Object.entries(checks).filter(([, v]) => v === 'fail').map(([k]) => k);
  return {
    id: j.id, reportId: j.reportId || '', code: j.code, entryCode: j.entryCode || '',
    createdAt: j.createdAt, status: j.status, module1Status: j.module1Status || 'pending',
    submitted: !!j.test?.submittedAt, submittedAt: j.test?.submittedAt || null,
    durationMs: j.test?.durationMs ?? null, resultViewed: !!j.resultViewedAt,
    formName: j.test?.formName || '', answered: r.counts?.answered ?? null, total: r.counts?.total ?? null,
    flags: r.quality?.flags || [], weak: (r.weak || []).map(n => n.id),
    top: (r.top || []).map(n => n.id + ':' + n.score),
    nodeScores: r.nodeScores || {}, dimScores: r.dimScores || {},
    dedicated: r.nodeDedicated || {}, effective: r.nodeEffective || {}, diluted: r.nodeDiluted || {},
    blindSpotCount: (r.blindSpots?.findings || []).length,
    shareFeedback: j.shareFeedback || null, shareExpiresAt: j.share?.expiresAt || null,
    subScores: subs, subScoresText: subText,
    F: r.tree?.F || '', G: r.tree?.G || '', combos: (r.combos || []).map(c => c.id),
    divergenceTypes: divTypes,
    plan: (r.plan || []).map(p => p.node + (p.sub ? '.' + p.sub : '')),
    locate: af.locate || '', direction: af.direction || '', chosenPlan: af.chosenPlan || '',
    fallbackScene: fb.scene || '', fallbackProbe: fb.probe || '',
    fallbackFailNodes: failNodes, fallbackNote: fb.note || '',
    feedbacks: j.feedbacks || {}, downloads: j.downloads || {},
    engineVersion: r.engineVersion || '', hints: (r.hints || []).map(h => h.kind),
    userAgent: j.userAgent || ''
  };
}
function dataStats(rows) {
  const sub = rows.filter(r => r.submitted);
  const n = sub.length || 1;
  const pct = x => Math.round(x / n * 1000) / 10;
  const cnt = (fn) => sub.filter(fn).length;
  const nodeWeak = {}, comboCount = {}, divCount = {}, subWeak = {};
  for (const r of sub) {
    for (const w of r.weak) nodeWeak[w] = (nodeWeak[w] || 0) + 1;
    for (const c of r.combos) comboCount[c] = (comboCount[c] || 0) + 1;
    for (const d of r.divergenceTypes) { const k = d.split('/')[1] || d; divCount[k] = (divCount[k] || 0) + 1; }
    for (const [nid, arr] of Object.entries(r.subScores || {})) {
      for (const s of arr || []) if (s.covered && s.score !== null && s.score < 50) { const k = nid + '.' + s.name; subWeak[k] = (subWeak[k] || 0) + 1; }
    }
  }
  const withAf = rows.filter(r => r.locate || r.direction);
  const loc = v => withAf.filter(r => r.locate === v).length;
  const dir = v => withAf.filter(r => r.direction === v).length;
  return {
    total: rows.length, submitted: sub.length,
    enteredModule1: rows.filter(r => r.module1Status === 'completed').length,
    skippedModule1: rows.filter(r => r.module1Status === 'skipped').length,
    viewed: rows.filter(r => r.resultViewed).length,
    viewRate: pct(cnt(r => r.resultViewed)),
    withReportId: rows.filter(r => r.reportId).length,
    divergenceCount: cnt(r => r.divergenceTypes.length), divergenceRate: pct(cnt(r => r.divergenceTypes.length)),
    flaggedCount: cnt(r => r.flags.some(f => f !== '未见明显异常')),
    nodeWeak, comboCount, divCount, subWeak,
    analysisFeedbackAnswered: withAf.length,
    locateYes: loc('yes'), locatePartial: loc('partial'), locateNo: loc('no'),
    directionYes: dir('yes'), directionPartial: dir('partial'), directionNo: dir('no'),
    locateRate: withAf.length ? Math.round(loc('yes') / withAf.length * 1000) / 10 : 0,
    fallbackUsed: rows.filter(r => r.fallbackScene || r.fallbackFailNodes.length).length,
    chosenPlanCount: rows.filter(r => r.chosenPlan).length,
    parentFeedbackAnswered: rows.filter(r => r.shareFeedback).length,
    parentYes: rows.filter(r => r.shareFeedback?.helpful === 'yes').length,
    parentPartial: rows.filter(r => r.shareFeedback?.helpful === 'partial').length,
    parentNo: rows.filter(r => r.shareFeedback?.helpful === 'no').length,
    engineVersions: [...new Set(sub.map(r => r.engineVersion).filter(Boolean))]
  };
}

// ===== 识别码（数据区分用，仅下载内容与管理端可见）=====
const RID_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; // 32 字符，剔除易混 I O 0 1
function ridChecksum(s) {
  let sum = 0;
  for (const ch of s) sum += RID_ALPHABET.indexOf(ch) >= 0 ? RID_ALPHABET.indexOf(ch) : ch.charCodeAt(0);
  return RID_ALPHABET[sum % 32];
}
function makeReportId(ts, taken) {
  const d = new Date(ts || Date.now());
  const yy = String(d.getFullYear()).slice(2);
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  const date = `${yy}${mm}${dd}`;
  for (let attempt = 0; attempt < 200; attempt++) {
    const bytes = crypto.randomBytes(4);
    let body = '';
    for (const b of bytes) body += RID_ALPHABET[b % 32];
    const head = `XJ-${date}-${body}`;
    const full = `${head}-${ridChecksum(body + date)}`;
    if (!taken.has(full)) { taken.add(full); return full; }
  }
  const fallback = `XJ-${date}-${id(2).toUpperCase().slice(0, 4)}`;
  return `${fallback}-${ridChecksum(fallback.slice(-4) + date)}`;
}
function ensureReportIds() {
  const js = journeys();
  const taken = new Set(js.map(j => j.reportId).filter(Boolean));
  let changed = false;
  for (const j of js) {
    if (j.reportId) continue;
    if (!j.test?.submittedAt && !j.result) continue; // 未提交的不发码
    j.reportId = makeReportId(j.test?.submittedAt || j.createdAt, taken);
    changed = true;
  }
  if (changed) saveJourneys(js);
  return changed;
}

// ===== 回退 / 识别码恢复 / 浏览器下载 / 家长分享（2026-12-11）=====
const CONTACT_EMAIL = '2714208602@qq.com';
const SHARE_TTL = 24 * 60 * 60 * 1000;
const AI_HINT_BODY = '该报告不含你的个人隐私，因此可以直接导出内容后使用AI（豆包、千问等）分析，注意只说具体年级，不说姓名等个人信息。';
const BACK_MAP = {
  feedback1: 'module1', willing_test: 'feedback1', declined_test: 'willing_test',
  module2: 'willing_test', feedback2: 'module2', willing_result: 'feedback2',
  test_download: 'willing_result', module3: 'willing_result',
  feedback3: 'module3', feedback4: 'feedback3', feedback5: 'feedback4',
  feedback6: 'feedback5', download: 'feedback6'
};
function backTarget(j) {
  if (BACK_MAP[j.status]) return BACK_MAP[j.status];
  if (j.status === 'done') return j.feedbacks?.f6 ? 'download' : 'test_download';
  return null;
}
function siteBase(req) {
  try {
    const v = fs.readFileSync(path.join(ROOT, 'public-url.txt'), 'utf8').trim();
    if (v) return v.replace(/\/+$/, '');
  } catch { /* 未配置公网地址时用请求 Host */ }
  return `http://${req.headers.host || 'localhost:' + port}`;
}
function findByReportId(rid) {
  const v = String(rid || '').trim().toUpperCase();
  if (!/^XJ-\d{6}-[A-Z0-9]{4}-[A-Z0-9]$/.test(v)) return null;
  return journeys().find(j => j.reportId === v) || null;
}
function findByShareToken(t) {
  const v = String(t || '').trim();
  if (!/^[0-9a-f]{32}$/.test(v)) return null;
  return journeys().find(j => j.share?.token === v) || null;
}
const h = s => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
function tierOf(score) {
  if (score === null || score === undefined) return { cls: 'na', label: '本次未测到' };
  if (score >= 75) return { cls: 'ok', label: '比较稳' };
  if (score >= 50) return { cls: 'mid', label: '有点波动' };
  return { cls: 'low', label: '先留意' };
}
function reportDetailCsv(j) {
  const b = bank(); const imap = Object.fromEntries((b.items || []).map(i => [i.id, i]));
  const cell = v => `"${String(v ?? '').replace(/"/g, '""')}"`;
  const cat = { phenomenon: '现象题', general: '通用能力', scenario: '情境题', attention: '阅读检查', reference: '情境对照' };
  const t = j.test || {}; const answers = t.answers || {}, timing = t.timing || {};
  const rows = (t.itemIds || []).map(iid => {
    const it = imap[iid]; if (!it) return null;
    const a = answers[iid] || ''; const o = (it.options || []).find(x => x.key === a);
    const ms = timing[iid]?.activeMs;
    return [it.id, cat[it.category] || it.category, it.nodeId || it.dim || '', it.stem, a, o?.text || '未答', ms ? (ms / 1000).toFixed(1) : ''];
  }).filter(Boolean);
  const header = ['题号', '题型', '节点/维度', '题干', '你的选择', '选项文本', '单题用时（秒）'];
  const meta = [
    ['测试代号', j.code], ['识别码', j.reportId || ''], ['测试名称', t.formName || ''],
    ['提交时间', t.submittedAt ? new Date(t.submittedAt).toLocaleString('zh-CN', { timeZone: 'Asia/Shanghai' }) : ''],
    ['作答情况', `${j.result?.counts?.answered || 0} / ${j.result?.counts?.total || 0}`],
    ['系统质量提示', (j.result?.quality?.flags || []).join(' / ')],
    [], ['说明', '这是本次测试的原始作答详情，不含诊断结论。'], []
  ];
  return '\ufeff' + [...meta.map(r => r.map(cell).join(',')), header.map(cell).join(','), ...rows.map(r => r.map(cell).join(','))].join('\r\n');
}
function reportAnalysisJson(j) {
  return JSON.stringify({
    exportedAt: new Date().toISOString(),
    code: j.code, reportId: j.reportId || '',
    form: j.test ? { id: j.test.formId, name: j.test.formName, count: j.test.itemIds.length } : null,
    submittedAt: j.test?.submittedAt || null,
    answers: answersDetailOf(j),
    result: j.result || null,
    analysisFeedback: j.analysisFeedback || null,
    feedbacks: j.feedbacks || {}, downloads: j.downloads || {},
    note: '这是学习状态线索整理，不是诊断、排名或选拔。',
    scoreCaliber: '节点判级以 result.nodeEffective（专属分，无专属题时回落合成分）为准；result.nodeScores 为合成分，可能被相邻节点题连带拉低；result.nodeDiluted 标记被连带的节点。answers 为逐题原始作答（含题干、所选选项全文与单题用时），供人工或AI核对判断依据，避免只看分数误判。',
    aiHint: AI_HINT_BODY
  }, null, 2);
}
function sharePageHtml(j, expired) {
  // 家长端与学生端模块3报告同构（buildReportBlocks 共用），红线：不呈现具体分数与数据质量分析
  const head = `<!DOCTYPE html><html lang="zh-CN"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="theme-color" content="#041012">
<title>学迹 · 家长报告</title>
<link rel="stylesheet" href="/flow.css">
<style>
.pf-wrap{max-width:880px;margin:0 auto;padding:18px 16px 10px}
.pf-foot{margin:26px auto 0;padding:0 16px 30px;text-align:center;font-size:12px;color:#5f857d;line-height:1.8}
.pf-foot a{color:#5eead4}
.pf-fb-opts{display:flex;flex-wrap:wrap;gap:8px;margin-top:10px}
.pf-fb-note{width:100%;margin-top:10px;background:#071b1d;border:1px solid #24514c;border-radius:10px;color:#d9fff7;padding:9px 11px;font:12px/1.7 inherit;min-height:64px;resize:vertical}
.pf-msg{font-size:11.5px;color:#ffd9a8;margin-top:8px;min-height:16px}
</style></head><body><main class="pf-wrap">`;
  const foot = `<footer class="pf-foot">如果对此有疑问或想咨询，欢迎邮件联系 <a href="mailto:${CONTACT_EMAIL}">${CONTACT_EMAIL}</a><br>学迹 · 学习节点测评 · 不是诊断、排名或选拔</footer></main></body></html>`;
  if (expired) {
    return head + `<div class="flow-head"><div><div class="step-kicker">XUEJI / SHARE</div><h1>这次分享已过期</h1></div></div>
<div class="card"><p>家长分享页的有效期为 24 小时，现在已经过期，内容不再展示。</p>
<p>如需了解这次测评的情况，可以凭下面的识别码联系我们手动查询：</p>
<p><b>识别码：${h(j.reportId || '—')}</b></p>
<p>联系方式：<a href="mailto:${CONTACT_EMAIL}" style="color:#5eead4">${CONTACT_EMAIL}</a></p></div>` + foot;
  }
  const r = j.result;
  if (!r) {
    return head + `<div class="card"><h2>这次还没有可展示的分析</h2><p class="muted">学生完成测试后，这里才会出现报告。</p></div>` + foot;
  }
  const B = buildReportBlocks(r, { hideScores: true, parent: true });
  const fbDone = j.shareFeedback;
  const FB_LABEL = { yes: '有帮助', partial: '部分有帮助', no: '没有帮助' };
  const fbBody = fbDone
    ? `<p class="muted">已收到您的反馈：<b>${h(FB_LABEL[fbDone.helpful] || fbDone.helpful)}</b>${fbDone.note ? `，留言「${h(fbDone.note)}」` : ''}。谢谢您，这会帮我们把分析做得更贴近孩子。</p>`
    : `<div class="pf-fb-opts">${[['yes', '有帮助'], ['partial', '部分有帮助'], ['no', '没有帮助']].map(([v, t]) =>
      `<label class="m3-opt"><input type="radio" name="pfHelpful" value="${v}"><span>${t}</span></label>`).join('')}</div>
<textarea class="pf-fb-note" id="pfNote" maxlength="300" placeholder="想补充的话可以写在这里（选填，300字以内）"></textarea>
<div class="nav-row" style="margin-top:10px"><button class="btn primary" id="pfSend">提交反馈</button></div>
<p class="pf-msg" id="pfMsg"></p>`;
  const script = `<script>
(function(){
  var tabs=[].slice.call(document.querySelectorAll('.m3-tab'));
  var panels=[].slice.call(document.querySelectorAll('.m3-panel'));
  function show(name,focus){
    tabs.forEach(function(t){var on=t.getAttribute('data-tab')===name;t.classList.toggle('on',on);t.setAttribute('aria-selected',String(on));});
    panels.forEach(function(p){p.hidden=p.getAttribute('data-panel')!==name;});
    if(name==='single'&&focus){
      var el=document.querySelector('details[data-node="'+focus+'"]');
      if(el){el.open=true;setTimeout(function(){el.scrollIntoView({behavior:'smooth',block:'center'});},40);return;}
    }
    window.scrollTo({top:0,behavior:'smooth'});
  }
  tabs.forEach(function(t){t.addEventListener('click',function(){show(t.getAttribute('data-tab'));});});
  [].slice.call(document.querySelectorAll('[data-goto-all]')).forEach(function(b){b.addEventListener('click',function(){show('all');});});
  [].slice.call(document.querySelectorAll('[data-goto-single]')).forEach(function(b){b.addEventListener('click',function(){show('single',b.getAttribute('data-goto-single'));});});
  var btn=document.getElementById('pfSend');
  if(btn)btn.addEventListener('click',function(){
    var sel=document.querySelector('input[name="pfHelpful"]:checked');
    var msg=document.getElementById('pfMsg');
    if(!sel){msg.textContent='请先选择一个选项';return;}
    btn.disabled=true;msg.textContent='';
    fetch('/api/share/feedback',{method:'POST',headers:{'Content-Type':'application/json'},
      body:JSON.stringify({token:'${h(j.share.token)}',helpful:sel.value,note:(document.getElementById('pfNote').value||'').slice(0,300)})})
    .then(function(r){return r.json();})
    .then(function(d){
      if(d.ok){document.getElementById('pfFbBody').innerHTML='<p class="muted">已收到您的反馈，谢谢！我们会用它改进分析内容。如需进一步沟通，欢迎邮件联系 ${CONTACT_EMAIL}。</p>';}
      else{msg.textContent=d.error||d.message||'提交失败，请稍后再试';btn.disabled=false;}
    })
    .catch(function(){msg.textContent='网络异常，请稍后再试';btn.disabled=false;});
  });
})();
</script>`;
  return head + `
<div class="flow-head">
  <div>
    <div class="step-kicker">XUEJI / PARENT VIEW</div>
    <h1>孩子这次学习状态 · 家长报告</h1>
    <p>本页由学生自愿分享，与学生端分析报告同构；<b>不呈现具体答题情况、具体分数及数据质量分析</b>。红/黄/绿只表示这次线索的强弱，不是能力标签，也不是诊断。分享有效期 24 小时。</p>
  </div>
  <span class="pill">${h(r.formName || '')}</span>
</div>

<div class="m3-tabs" role="tablist">
  <button class="m3-tab on" data-tab="single" role="tab" aria-selected="true">单节点说明</button>
  <button class="m3-tab" data-tab="all" role="tab" aria-selected="false">综合分析</button>
</div>

<section class="m3-panel" data-panel="single">
  <div class="card">
    <div class="row"><h2 style="margin:0">单节点说明</h2><span class="pill">14 个节点</span></div>
    <p class="muted">每个节点回答四件事：这次看到了什么、可能是什么原因、平时和考试要注意什么、今天能做什么。怎么陪孩子用：先聊「比较稳」的环节，肯定已经做到的部分；再挑一个「先留意」的环节，按小建议试一周，不一次改所有习惯。</p>
    <div class="m3-node-list">${B.singleHTML}</div>
  </div>
</section>

<section class="m3-panel" data-panel="all" hidden>
  <div class="card">
    <div class="row"><h2 style="margin:0">综合分析</h2><span class="pill">沿流程链定位</span></div>
    <p class="muted">不是把 14 个节点相加，而是顺着前置门、接收—加工链、校正链、输出链和迁移链，找出这周最值得先动的地方。</p>
    ${B.overviewHTML}
  </div>
  <div class="card">
    <div class="row"><h2 style="margin:0">问题出在哪一环</h2><span class="pill">${(B.tree.attributed || []).length} 处</span></div>
    ${B.gateHTML}
    <div class="m3-attr-list">${B.attrHTML}</div>
  </div>
  ${B.subBlockHTML}
  ${B.comboBlockHTML}
  ${B.divBlockHTML}
  ${B.blindHTML}
  <div class="card">
    <div class="row"><h2 style="margin:0">这周先做哪一个</h2><span class="pill">建议顺序</span></div>
    <p class="muted">第一条是系统推荐的本周起点。被前置拖累的环节只给观察级，不排在最前。具体练法由孩子本人在学生端选择与记录。</p>
    <div class="m3-plan-list">${B.planHTML}</div>
    <div class="m3-plan">${B.daysHTML}</div>
  </div>
  <div class="card">
    <div class="m3-dim"><b>五个底层维度</b><p class="muted">只作对照，不改变节点结论。</p>${B.dimHTML}${B.dimNoteHTML}</div>
  </div>
</section>

<div class="card" id="pfFb">
  <div class="row"><h2 style="margin:0">家长反馈</h2><span class="pill">可跳过</span></div>
  <p class="muted">这份测试分析对学子是否有帮助？您的反馈会同步给我们，用于改进分析内容，不影响孩子的报告。</p>
  <div id="pfFbBody">${fbBody}</div>
</div>
` + script + foot;
}

function sendFile(req, res, full) {
  const ext = path.extname(full).toLowerCase();
  const type = MIME[ext] || 'application/octet-stream';
  const raw = fs.readFileSync(full);
  if ((req.headers['accept-encoding'] || '').includes('gzip') && ['.json', '.js', '.css', '.html', '.svg'].includes(ext)) {
    const key = full + ':' + fs.statSync(full).mtimeMs;
    let gz = gzipCache.get(key);
    if (!gz) { gz = zlib.gzipSync(raw); gzipCache.set(key, gz); if (gzipCache.size > 80) gzipCache.clear(); }
    res.writeHead(200, { 'Content-Type': type, 'Content-Encoding': 'gzip', 'Vary': 'Accept-Encoding', 'Content-Length': gz.length, 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' });
    return res.end(gz);
  }
  res.writeHead(200, { 'Content-Type': type, 'Content-Length': raw.length, 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' });
  return res.end(raw);
}
function staticFile(req, res, p) {
  let rel = p === '/' ? 'index.html' : p === '/flow' ? 'flow.html' : p === '/admin' ? 'admin.html' : p.replace(/^\/+/, '');
  if (!rel || rel.endsWith('/')) rel += 'index.html';
  const full = path.resolve(PUBLIC, rel);
  if (!full.startsWith(PUBLIC + path.sep) && full !== PUBLIC) return text(res, 404, 'Not found');
  if (!fs.existsSync(full) || !fs.statSync(full).isFile()) return text(res, 404, 'Not found');
  return sendFile(req, res, full);
}
function lanIPs() {
  const out = [];
  for (const list of Object.values(os.networkInterfaces())) for (const n of list || []) if (n.family === 'IPv4' && !n.internal) out.push(n.address);
  return [...new Set(out)];
}

ensure();
const ridBackfilled = ensureReportIds();
if (ridBackfilled) console.log('[xueji] 已为历史记录补生成识别码');
console.log('[xueji] 判定引擎版本 ' + JUDGMENT.version);

const server = http.createServer(async (req, res) => {
  try {
    const u = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
    const p = decodeURIComponent(u.pathname);
    if (req.method === 'GET') {
      if (p === '/api/public-url') {
        try { return json(res, 200, { ok: true, url: fs.readFileSync(path.join(ROOT, 'public-url.txt'), 'utf8').trim() }); }
        catch { return json(res, 200, { ok: true, url: '' }); }
      }
      if (p === '/api/forms') {
        const list = forms().filter(f => f.open).map(formPublic);
        return json(res, 200, { ok: true, forms: list });
      }
      if (p === '/api/journey') {
        const j = guestAuth(req); if (!j) return bad(res, 401, '请先使用测试码进入');
        return json(res, 200, { ok: true, journey: publicJourney(j) });
      }
      if (p === '/api/journey/report-id') {
        const j = guestAuth(req); if (!j) return bad(res, 401, '请先使用测试码进入');
        if (!j.reportId) {
          if (!j.test?.submittedAt) return bad(res, 409, '尚未完成测试，暂无识别码');
          const js = journeys(); const cur = js.find(x => x.id === j.id);
          cur.reportId = makeReportId(cur.test.submittedAt, new Set(js.map(x => x.reportId).filter(Boolean)));
          saveJourneys(js);
          return json(res, 200, { ok: true, reportId: cur.reportId, analysisFeedback: cur.analysisFeedback || null });
        }
        return json(res, 200, { ok: true, reportId: j.reportId, analysisFeedback: j.analysisFeedback || null });
      }
      if (p === '/api/journey/test') {
        const j = guestAuth(req); if (!j) return bad(res, 401, '请先使用测试码进入');
        if (!j.test) return bad(res, 404, '尚未开始测试');
        const b = bank(); const imap = Object.fromEntries((b.items || []).map(i => [i.id, i]));
        const items = (j.test.itemIds || []).map(id => imap[id]).filter(Boolean).map(publicQuestion);
        return json(res, 200, { ok: true, form: { id: j.test.formId, name: j.test.formName, count: items.length }, items, answers: j.test.answers || {}, timing: j.test.timing || {} });
      }
      if (p === '/api/admin/questions') {
        if (!adminAuth(req)) return bad(res, 401, '请先登录管理员');
        return json(res, 200, { ok: true, bank: bank(), forms: forms() });
      }
      if (p === '/api/admin/codes') {
        if (!adminAuth(req)) return bad(res, 401, '请先登录管理员');
        const c = config();
        return json(res, 200, { ok: true, config: c, codes: codes(), forms: forms() });
      }
      if (p === '/api/admin/feedback') {
        if (!adminAuth(req)) return bad(res, 401, '请先登录管理员');
        const js = journeys().slice().sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
        return json(res, 200, { ok: true, stats: feedbackStats(js), journeys: js.map(j => ({
          id: j.id, code: j.code, entryCode: j.entryCode || '', createdAt: j.createdAt,
          module1Status: j.module1Status || 'pending', testSubmitted: !!j.test?.submittedAt,
          resultViewed: !!j.resultViewedAt, status: j.status,
          feedbacks: j.feedbacks || {}, downloads: j.downloads || {},
          quality: j.result?.quality?.flags || [],
          weak: (j.result?.weak || []).map(n => n.id)
        })) });
      }
      if (p === '/api/admin/data') {
        if (!adminAuth(req)) return bad(res, 401, '请先登录管理员');
        const js = journeys().slice().sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
        const rows = js.map(j => dataRow(j));
        const q = (u.searchParams.get('q') || '').trim().toLowerCase();
        const only = u.searchParams.get('only') || '';
        const node = u.searchParams.get('node') || '';
        const div = u.searchParams.get('div') || '';
        let filtered = rows;
        if (q) filtered = filtered.filter(r => (r.reportId + ' ' + r.code + ' ' + r.entryCode).toLowerCase().includes(q));
        if (only === 'submitted') filtered = filtered.filter(r => r.submitted);
        if (only === 'viewed') filtered = filtered.filter(r => r.resultViewed);
        if (only === 'divergence') filtered = filtered.filter(r => r.divergenceTypes.length);
        if (only === 'feedback') filtered = filtered.filter(r => r.locate || r.direction);
        if (node) filtered = filtered.filter(r => r.weak.includes(node));
        if (div) filtered = filtered.filter(r => r.divergenceTypes.some(t => t.includes(div)));
        const page = Math.max(1, Number(u.searchParams.get('page') || 1));
        const size = Math.min(200, Math.max(10, Number(u.searchParams.get('size') || 30)));
        const start = (page - 1) * size;
        return json(res, 200, {
          ok: true, total: filtered.length, page, size,
          rows: filtered.slice(start, start + size),
          stats: dataStats(rows), engineVersion: JUDGMENT.version,
          nodeOrder: JUDGMENT.nodeOrder, dims: (bank().dims || []).map(d => d.id)
        });
      }
      if (p === '/api/admin/data/detail') {
        if (!adminAuth(req)) return bad(res, 401, '请先登录管理员');
        const want = u.searchParams.get('id') || u.searchParams.get('reportId') || '';
        const j = journeys().find(x => x.id === want || x.reportId === want);
        if (!j) return bad(res, 404, '记录不存在');
        return json(res, 200, { ok: true, row: dataRow(j), journey: j, testDetail: testDetailOf(j) });
      }
      if (p === '/api/admin/export/json') {
        if (!adminAuth(req)) return bad(res, 401, '请先登录管理员');
        const out = { exportedAt: Date.now(), config: config(), forms: forms(), codes: codes(), journeys: journeys() };
        res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8', 'Content-Disposition': 'attachment; filename="xueji_v2_export.json"' });
        return res.end(JSON.stringify(out, null, 2));
      }
      if (p === '/api/admin/export/journeys.csv') {
        if (!adminAuth(req)) return bad(res, 401, '请先登录管理员');
        const js = journeys();
        const hdr = ['report_id', 'code', 'entry_code', 'created_at', 'module1', 'test_submitted', 'result_viewed', 'f1', 'f2', 'f3', 'f4', 'f5', 'f6', 'download_detail', 'download_analysis', 'quality', 'weak_nodes', 'locate', 'direction', 'chosen_plan', 'divergence_types', 'sub_scores', 'fallback_scene', 'fallback_fail_nodes', 'engine_version', 'gate_F', 'gate_G', 'combos', 'duration_ms'];
        const esc = v => `"${String(v ?? '').replace(/"/g, '""')}"`;
        const rows = js.map(j => {
          const r = dataRow(j);
          return [r.reportId, j.code, j.entryCode || '', new Date(j.createdAt).toISOString(), j.module1Status || '', r.submitted ? 'yes' : 'no', r.resultViewed ? 'yes' : 'no', j.feedbacks?.f1 || '', j.feedbacks?.f2 || '', j.feedbacks?.f3 || '', j.feedbacks?.f4 || '', j.feedbacks?.f5 || '', j.feedbacks?.f6 || '', j.downloads?.detail || '', j.downloads?.analysis || '', r.flags.join(' / '), r.weak.join(' '), r.locate, r.direction, r.chosenPlan, r.divergenceTypes.join(' '), r.subScoresText, r.fallbackScene, r.fallbackFailNodes.join(' '), r.engineVersion, r.F, r.G, r.combos.join(' '), r.durationMs ?? ''];
        });
        res.writeHead(200, { 'Content-Type': 'text/csv; charset=utf-8', 'Content-Disposition': 'attachment; filename="xueji_v2_journeys.csv"' });
        return res.end('\ufeff' + [hdr, ...rows].map(r => r.map(esc).join(',')).join('\r\n'));
      }
      if (p === '/api/restore') {
        const j = findByReportId(u.searchParams.get('reportId'));
        if (!j) return bad(res, 404, '识别码不正确，或还没有对应的已完成测试');
        if (!j.result) return bad(res, 409, '该识别码对应的测试尚未完成');
        return json(res, 200, { ok: true, journey: {
          code: j.code, status: 'module3', readonly: true, reportId: j.reportId,
          form: j.test ? { id: j.test.formId, name: j.test.formName, count: j.test.itemIds.length } : null,
          submittedAt: j.test?.submittedAt || null, result: j.result,
          testDetail: testDetailOf(j)
        } });
      }
      if (p === '/api/report/detail' || p === '/api/report/analysis') {
        const j = findByReportId(u.searchParams.get('reportId'));
        if (!j || !j.test?.submittedAt) return bad(res, 404, '识别码不正确，或还没有已提交的测试');
        const isCsv = p.endsWith('/detail');
        const content = isCsv ? reportDetailCsv(j) : reportAnalysisJson(j);
        const fname = `xueji_${isCsv ? 'detail' : 'analysis'}_${j.reportId}.${isCsv ? 'csv' : 'json'}`;
        res.writeHead(200, {
          'Content-Type': isCsv ? 'text/csv; charset=utf-8' : 'application/json; charset=utf-8',
          'Content-Disposition': `attachment; filename="${fname}"`,
          'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff'
        });
        return res.end(content);
      }
      if (p === '/api/share-qr') {
        const j = findByShareToken(u.searchParams.get('token'));
        if (!j || !j.share) return text(res, 404, 'Not found');
        if (j.share.expiresAt < Date.now()) return text(res, 410, 'Expired');
        const url = siteBase(req) + '/share/' + j.share.token;
        const svg = qrSvg(url, { scale: 8, margin: 4 });
        res.writeHead(200, { 'Content-Type': 'image/svg+xml', 'Cache-Control': 'no-store' });
        return res.end(svg);
      }
      if (p.startsWith('/share/')) {
        const j = findByShareToken(p.slice(7));
        if (!j || !j.share) return text(res, 404, '分享不存在或已被刷新', 'text/plain; charset=utf-8');
        const expired = j.share.expiresAt < Date.now();
        return text(res, 200, sharePageHtml(j, expired), 'text/html; charset=utf-8');
      }
      return staticFile(req, res, p);
    }

    if (req.method === 'POST') {
      let data; try { data = await body(req); } catch (e) { return bad(res, 400, e.message); }

      if (p === '/api/share/feedback') {
        // 家长无登录态：凭分享token校验，24h内有效；反馈同步进管理端数据板块
        const j = findByShareToken(data.token);
        if (!j || !j.share) return bad(res, 404, '分享不存在或已被刷新');
        if (j.share.expiresAt < Date.now()) return bad(res, 410, '分享已过期，无法提交反馈');
        const helpful = String(data.helpful || '');
        if (!['yes', 'partial', 'no'].includes(helpful)) return bad(res, 400, '请先选择一个选项');
        const note = String(data.note || '').slice(0, 300);
        const js = journeys(); const cur = js.find(x => x.id === j.id);
        cur.shareFeedback = { helpful, note, at: Date.now() };
        saveJourneys(js);
        return json(res, 200, { ok: true });
      }
      if (p === '/api/admin/login') {
        const username = String(data.username || '').trim();
        const password = String(data.password || '');
        if (username !== ADMIN_USER || password !== ADMIN_PASS) return bad(res, 401, '用户名或密码不正确');
        const token = id(24);
        adminSessions.set(token, { username, expiresAt: Date.now() + ADMIN_TTL });
        return json(res, 200, { ok: true, token, username, expiresAt: Date.now() + ADMIN_TTL });
      }
      if (p === '/api/admin/logout') {
        const t = String(req.headers['x-admin-token'] || '');
        adminSessions.delete(t); return json(res, 200, { ok: true });
      }
      if (p === '/api/guest/login') {
        const raw = String(data.code || '').trim();
        const code = cleanCode(raw);
        if (!code) return bad(res, 400, '请输入测试码');
        const c = config();
        let entryCode = code;
        if (c.fixedCodeEnabled) {
          if (!c.fixedCode) return bad(res, 400, '管理员尚未设置固定测试码');
          if (cleanCode(c.fixedCode) !== code) return bad(res, 401, '测试码不正确');
          entryCode = code;
        } else {
          const list = codes();
          const rec = list.find(x => x.code === code && !x.revoked && !x.usedAt);
          if (!rec) return bad(res, 401, '测试码不正确或已被使用');
        }
        const token = id(24);
        const j = {
          id: id(10), token, code: 'GUEST-' + id(3).toUpperCase(), entryCode: raw.toUpperCase(),
          createdAt: Date.now(), status: 'module1', module1Status: 'pending', module1At: null,
          test: null, result: null, resultViewedAt: null,
          feedbacks: {}, downloads: {}, userAgent: String(req.headers['user-agent'] || '').slice(0, 200)
        };
        const js = journeys(); js.push(j); saveJourneys(js);
        if (!c.fixedCodeEnabled) {
          const list = codes(); const rec = list.find(x => x.code === code && !x.usedAt && !x.revoked);
          if (rec) { rec.usedAt = Date.now(); rec.journeyId = j.id; writeJson(path.join(DATA, 'codes.json'), list); }
        }
        return json(res, 200, { ok: true, token, journey: publicJourney(j) });
      }

      const j = guestAuth(req);
      if (j) {
        const js = journeys();
        const cur = js.find(x => x.id === j.id);
        if (!cur) return bad(res, 404, '访客记录不存在');
        if (p === '/api/journey/module1') {
          const skipToTest = !!data.skipToTest;
          cur.module1Status = data.skipped ? 'skipped' : 'completed';
          cur.module1At = Date.now();
          if (skipToTest) {
            const f = openForm();
            if (!f) return bad(res, 404, '管理员还没有发布测试');
            const b = bank(); const idset = new Set((b.items || []).map(i => i.id));
            const itemIds = (f.itemIds || []).filter(x => idset.has(x));
            if (!itemIds.length) return bad(res, 409, '测试没有可用题目');
            if (!(cur.test && !cur.test.submittedAt)) cur.test = { formId: f.id, formName: f.name, itemIds, startedAt: Date.now(), answers: {}, timing: {}, submittedAt: null, durationMs: null };
            cur.status = 'module2';
          } else {
            cur.status = 'feedback1';
          }
          saveJourneys(js); return json(res, 200, { ok: true, journey: publicJourney(cur) });
        }
        if (p === '/api/journey/feedback') {
          const stage = Number(data.stage);
          const value = String(data.value || '');
          const allowed = {
            1: ['useful', 'neutral', 'not_useful'],
            2: ['helpful', 'neutral', 'not_helpful'],
            3: ['fit', 'partial', 'not_fit'],
            4: ['yes', 'no'], 5: ['yes', 'no'], 6: ['yes', 'no']
          };
          if (!allowed[stage] || !allowed[stage].includes(value)) return bad(res, 400, '反馈选项无效');
          cur.feedbacks = cur.feedbacks || {}; cur.feedbacks['f' + stage] = value;
          cur.status = stage === 1 ? 'willing_test' : stage === 2 ? 'willing_result' : stage === 3 ? 'feedback4' : stage === 4 ? 'feedback5' : stage === 5 ? 'feedback6' : 'download';
          saveJourneys(js); return json(res, 200, { ok: true, journey: publicJourney(cur) });
        }
        if (p === '/api/journey/wants-test') {
          if (cur.status !== 'willing_test') return bad(res, 409, '当前步骤不允许');
          if (!data.value) { cur.status = 'declined_test'; saveJourneys(js); return json(res, 200, { ok: true, journey: publicJourney(cur) }); }
          const f = openForm();
          if (!f) return bad(res, 404, '管理员还没有发布测试');
          const b = bank(); const idset = new Set((b.items || []).map(i => i.id));
          const itemIds = (f.itemIds || []).filter(x => idset.has(x));
          if (!itemIds.length) return bad(res, 409, '测试没有可用题目');
          if (!(cur.test && !cur.test.submittedAt)) cur.test = { formId: f.id, formName: f.name, itemIds, startedAt: Date.now(), answers: {}, timing: {}, submittedAt: null, durationMs: null };
          cur.status = 'module2'; saveJourneys(js);
          return json(res, 200, { ok: true, journey: publicJourney(cur) });
        }
        if (p === '/api/journey/answer') {
          if (cur.status !== 'module2' || !cur.test) return bad(res, 409, '当前不在测试中');
          if (cur.test.submittedAt) return bad(res, 409, '测试已提交，不能再修改答案');
          const itemId = String(data.itemId || ''), key = String(data.key || '');
          if (!cur.test.itemIds.includes(itemId)) return bad(res, 404, '题目不在本卷');
          const b = bank(); const it = b.items.find(x => x.id === itemId);
          if (!it || !(it.options || []).some(o => o.key === key)) return bad(res, 400, '选项无效');
          cur.test.answers[itemId] = key;
          cur.test.timing[itemId] = { activeMs: Math.max(0, Number(data.activeMs) || 0), at: Date.now() };
          saveJourneys(js); return json(res, 200, { ok: true });
        }
        if (p === '/api/journey/submit') {
          if (cur.status !== 'module2' || !cur.test) return bad(res, 409, '当前不在测试中');
          if (!data.confirm) return bad(res, 400, '需要确认已完成测试');
          if (cur.test.submittedAt) { cur.status = 'feedback2'; saveJourneys(js); return json(res, 200, { ok: true, journey: publicJourney(cur) }); }
          cur.test.submittedAt = Date.now();
          cur.test.durationMs = cur.test.submittedAt - (cur.test.startedAt || cur.test.submittedAt);
          cur.result = computeResult(cur, bank());
          if (!cur.reportId) cur.reportId = makeReportId(cur.test.submittedAt, new Set(js.map(x => x.reportId).filter(Boolean)));
          cur.status = 'feedback2'; saveJourneys(js);
          return json(res, 200, { ok: true, journey: publicJourney(cur) });
        }
        if (p === '/api/journey/analysis-feedback') {
          const L = ['yes', 'partial', 'no'];
          const out = cur.analysisFeedback || {};
          if (data.locate !== undefined) {
            const v = String(data.locate || '');
            if (!L.includes(v)) return bad(res, 400, '定位选项无效');
            out.locate = v;
          }
          if (data.direction !== undefined) {
            const v = String(data.direction || '');
            if (!L.includes(v)) return bad(res, 400, '方向选项无效');
            out.direction = v;
          }
          if (data.chosenPlan !== undefined) {
            const v = String(data.chosenPlan || '');
            if (v && !/^N(0[1-9]|1[0-4])$/.test(v)) return bad(res, 400, '建议节点无效');
            out.chosenPlan = v;
          }
          if (data.fallback !== undefined) {
            const f = data.fallback || {};
            const prev = out.fallback || {};
            out.fallback = {
              scene: String(f.scene ?? prev.scene ?? '').slice(0, 40),
              probe: String(f.probe ?? prev.probe ?? '').slice(0, 40),
              checks: (f.checks && typeof f.checks === 'object') ? { ...prev.checks, ...f.checks } : (prev.checks || {}),
              note: String(f.note ?? prev.note ?? '').slice(0, 300)
            };
          }
          out.at = Date.now();
          cur.analysisFeedback = out;
          saveJourneys(js); return json(res, 200, { ok: true, analysisFeedback: out });
        }
        if (p === '/api/journey/wants-result') {
          if (cur.status !== 'willing_result') return bad(res, 409, '当前步骤不允许');
          if (!data.value) cur.status = 'test_download';
          else cur.status = 'module3';
          saveJourneys(js); return json(res, 200, { ok: true, journey: publicJourney(cur) });
        }
        if (p === '/api/journey/module3-view') {
          cur.resultViewedAt = cur.resultViewedAt || Date.now();
          if (cur.status === 'module3') cur.status = 'feedback3';
          saveJourneys(js); return json(res, 200, { ok: true, journey: publicJourney(cur) });
        }
        if (p === '/api/journey/download') {
          const kind = data.kind === 'analysis' ? 'analysis' : 'detail';
          cur.downloads = cur.downloads || {};
          cur.downloads[kind] = data.value ? 'yes' : 'no';
          if (cur.status === 'test_download' || cur.status === 'download') cur.status = 'done';
          saveJourneys(js); return json(res, 200, { ok: true, journey: publicJourney(cur) });
        }
        if (p === '/api/journey/back') {
          const target = backTarget(cur);
          if (!target) return bad(res, 409, '当前步骤没有上一步可回');
          cur.status = target;
          saveJourneys(js); return json(res, 200, { ok: true, journey: publicJourney(cur) });
        }
        if (p === '/api/journey/share') {
          if (!cur.result || !cur.test?.submittedAt) return bad(res, 409, '还没有可分享的分析结果');
          const now = Date.now();
          if (!cur.share) cur.share = { token: id(16), createdAt: now };
          cur.share.expiresAt = now + SHARE_TTL; // 重复点击刷新有效期
          saveJourneys(js);
          return json(res, 200, { ok: true, token: cur.share.token, expiresAt: cur.share.expiresAt, url: siteBase(req) + '/share/' + cur.share.token });
        }
        if (p === '/api/journey/finish') {
          cur.status = 'done'; saveJourneys(js); return json(res, 200, { ok: true, journey: publicJourney(cur) });
        }
      }

      const admin = adminAuth(req);
      if (!admin) return bad(res, 401, 'unauthorized');
      if (p === '/api/admin/config') {
        const c = config();
        if (data.fixedCodeEnabled !== undefined) c.fixedCodeEnabled = !!data.fixedCodeEnabled;
        if (data.fixedCode !== undefined) {
          const v = cleanCode(data.fixedCode);
          if (!v || v.length < 4) return bad(res, 400, '固定测试码至少 4 位（字母/数字）');
          c.fixedCode = v;
        }
        c.updatedAt = Date.now(); writeJson(path.join(DATA, 'config.json'), c);
        return json(res, 200, { ok: true, config: c });
      }
      if (p === '/api/admin/codes/generate') {
        const n = Math.max(1, Math.min(100, Number(data.count) || 10));
        const list = codes();
        const made = [];
        while (made.length < n) {
          const code = 'T' + id(3).toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 5);
          if (!list.some(x => x.code === code) && !made.includes(code)) made.push(code);
        }
        const now = Date.now();
        made.forEach(code => list.push({ code, createdAt: now, usedAt: null, journeyId: null, revoked: false }));
        writeJson(path.join(DATA, 'codes.json'), list);
        return json(res, 200, { ok: true, codes: made, all: list });
      }
      if (p === '/api/admin/code/revoke') {
        const list = codes(); const rec = list.find(x => x.code === cleanCode(data.code));
        if (!rec) return bad(res, 404, '测试码不存在');
        rec.revoked = true; writeJson(path.join(DATA, 'codes.json'), list);
        return json(res, 200, { ok: true });
      }
      if (p === '/api/admin/question/save') {
        const b = bank();
        const cats = ['phenomenon', 'general', 'scenario', 'attention', 'reference'];
        const cat = String(data.category || 'phenomenon');
        if (!cats.includes(cat)) return bad(res, 400, '题型无效');
        const stem = String(data.stem || '').trim();
        if (stem.length < 4) return bad(res, 400, '题干太短');
        const nodeId = String(data.nodeId || '').trim();
        const dim = String(data.dim || '').trim();
        const options = Array.isArray(data.options) ? data.options : [];
        if (options.length < 2) return bad(res, 400, '至少需要 2 个选项');
        const keys = 'ABCDEFG';
        const cleanOptions = options.slice(0, 7).map((o, i) => ({
          key: keys[i], text: String(o.text || '').trim(),
          score: Math.max(0, Number(o.score) || 0)
        })).filter(o => o.text);
        if (cleanOptions.length < 2) return bad(res, 400, '选项内容不能为空');
        const vals = cleanOptions.map(o => o.score); const mn = Math.min(...vals), mx = Math.max(...vals);
        cleanOptions.forEach(o => o.norm = mx > mn ? Math.round((o.score - mn) / (mx - mn) * 1000) / 1000 : 0);
        const existing = data.id ? b.items.find(x => x.id === String(data.id)) : null;
        const categoryChanged = !existing || existing.category !== cat;
        const it = existing || {
          id: 'C-' + Date.now().toString(36).toUpperCase(), sourceId: 'custom',
          category: cat, sheet: '管理员新增', nodeId: '', nodeName: '', dim: '',
          nodeWeights: {}, dimWeights: {}, direction: '正向', status: '管理员编辑',
          reliability: '', readingRisk: '低', source: '管理员新增', sourceUrl: '',
          machineAnchor: '', teacherSupport: '', parentSupport: '', aiNote: '', order: b.items.length
        };
        it.category = cat; it.stem = stem; it.options = cleanOptions; it.scoreable = cat === 'phenomenon' || cat === 'general';
        it.correct = cat === 'attention' ? String(data.correct || options.find(o => o.correct)?.key || 'A') : null;
        if (cat === 'phenomenon' || cat === 'reference') {
          const node = (b.nodes || []).find(n => n.id === nodeId) || (b.nodes || [])[0];
          it.nodeId = node.id; it.nodeName = node.name;
          if (categoryChanged || existing?.nodeId !== node.id || !it.nodeWeights || !Object.keys(it.nodeWeights).length) {
            it.nodeWeights = Object.fromEntries((b.nodes || []).map(n => [n.id, n.id === node.id ? 1 : 0]));
          }
          it.dim = '';
          it.dimWeights = {};
        } else if (cat === 'general') {
          const d = (b.dims || []).find(x => x.id === dim) || (b.dims || [])[0];
          it.dim = d.id;
          if (categoryChanged || existing?.dim !== d.id || !it.dimWeights || !Object.keys(it.dimWeights).length) {
            it.dimWeights = Object.fromEntries((b.dims || []).map(x => [x.id, x.id === d.id ? 1 : 0]));
          }
          it.nodeId = ''; it.nodeName = ''; it.nodeWeights = {};
        } else {
          it.nodeWeights = {}; it.dimWeights = {}; if (cat === 'reference') { it.nodeId = nodeId; }
        }
        it.maxScore = Math.max(...cleanOptions.map(o => o.score));
        it.minScore = Math.min(...cleanOptions.map(o => o.score));
        if (!existing) b.items.push(it);
        writeJson(path.join(DATA, 'bank.json'), b);
        return json(res, 200, { ok: true, item: it });
      }
      if (p === '/api/admin/form/save') {
        const b = bank(); const known = new Set((b.items || []).map(i => i.id));
        const ids = [...new Set((data.itemIds || []).map(String).filter(x => known.has(x)))];
        if (!String(data.name || '').trim()) return bad(res, 400, '请填写测试名称');
        if (!ids.length) return bad(res, 400, '至少选择 1 道题');
        const list = forms();
        const f = data.id ? list.find(x => x.id === data.id) : null;
        const rec = f || { id: 'form-' + Date.now().toString(36), createdAt: Date.now() };
        rec.name = String(data.name).trim().slice(0, 80);
        rec.desc = String(data.desc || '').trim().slice(0, 300);
        rec.itemIds = ids; rec.open = !!data.open; rec.updatedAt = Date.now();
        if (rec.open) list.forEach(x => { if (x.id !== rec.id) x.open = false; });
        if (!f) list.push(rec);
        saveForm(list);
        return json(res, 200, { ok: true, form: formPublic(rec), forms: list.map(formPublic) });
      }
      if (p === '/api/admin/form/toggle') {
        const list = forms(); const f = list.find(x => x.id === String(data.id));
        if (!f) return bad(res, 404, '测试不存在');
        f.open = !!data.open;
        if (f.open) list.forEach(x => { if (x.id !== f.id) x.open = false; });
        saveForm(list); return json(res, 200, { ok: true, forms: list.map(formPublic) });
      }
      return bad(res, 404, 'not found');
    }
    return text(res, 405, 'Method not allowed');
  } catch (e) {
    console.error(e);
    return text(res, 500, 'Server error');
  }
});
server.on('error', e => {
  if (e.code === 'EADDRINUSE' && port < PORT0 + 10) { port += 1; setTimeout(() => server.listen(port, HOST), 150); return; }
  console.error(e); process.exit(1);
});
server.listen(port, HOST, () => {
  console.log('学迹 · 学习节点测评（账号版）');
  console.log(`本机：http://127.0.0.1:${port}/`);
  for (const ip of lanIPs()) console.log(`手机（同一 Wi-Fi）：http://${ip}:${port}/`);
  console.log(`管理：http://127.0.0.1:${port}/admin  （用户名由 ADMIN_USER 环境变量设置，默认 admin）`);
  console.log('数据目录：data/；按 Ctrl+C 停止。');
});

