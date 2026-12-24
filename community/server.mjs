// 五育 · 智育共建演示 —— 独立本机版
// 新工程：不复用旧社区页面、样式、脚本或路由；只沿用同一事实口径与 8920 工具样品。
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import * as D from './lib/data.mjs';
import { homePage, entryPage } from './lib/layout.mjs';
import { frameworkPage, profilePage, flowPage, boundaryPage, introPage } from './lib/pages-core.mjs';
import { grayModePage, subjectIntroPage, libraryPage, questionFormPage, structuresPage, structureFormPage, runPage, reportPage, resourcesPage, aiPage, uploadFormPage } from './lib/pages-learn.mjs';
import { aiAvailable, aiAdvice, aiSubjectReport } from './lib/ai.mjs';
import { parseForm, sendHtml, sendJson, sendText, redirect, serveFile, EXT_MIME, TYPE_EXTENSIONS, ALLOWED_EXTS, MAX_UPLOAD_BYTES } from './lib/http.mjs';

const ROOT = D.ROOT;
const ASSETS = path.join(ROOT, 'assets');
const PORT = Number(process.env.PORT || 8930);
const HOST = process.env.HOST || '127.0.0.1';

function q(url, key, fallback = '') { return url.searchParams.get(key) ?? fallback; }
function noticeOf(url) { return url.searchParams.get('notice') || ''; }
function base(pathname) { return pathname.replace(/\/+$/, '') || '/'; }
function withNotice(pathname, notice) {
  const u = new URL(pathname, 'http://local');
  if (notice) u.searchParams.set('notice', notice);
  return u.pathname + u.search + u.hash;
}
function go(res, pathname, notice = '') { return redirect(res, withNotice(pathname, notice)); }
function notFound(res) {
  return sendHtml(res, `<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><link rel="stylesheet" href="/assets/style.css"><title>页面未找到</title></head><body class="plain-body"><main class="plain-message"><div class="kicker">404</div><h1>页面未找到</h1><p>这个地址没有对应页面。</p><p><a class="btn" href="/home">回到五育首页</a></p></main></body></html>`, 404);
}
function fail(res, status, message) {
  return sendHtml(res, `<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><link rel="stylesheet" href="/assets/style.css"><title>页面错误</title></head><body class="plain-body"><main class="plain-message"><div class="kicker">${status}</div><h1>${message.replace(/[<>&"]/g, '')}</h1><p>该操作没有完成。请返回上一页重试。</p><p><a class="btn" href="/home">回到五育首页</a></p></main></body></html>`, status);
}
function targetLabelFor(scope, subjectId, targetKey) {
  if (scope === 'intro') return targetKey === 'ALL' ? '总说明' : D.nodeLabel(targetKey.replace(/^node:/, ''));
  if (scope === 'subject-intro') return D.subjectName(subjectId) + ' · 学科介绍';
  return D.targetLabel(targetKey, subjectId);
}
function backFor(scope, subjectId) {
  if (scope === 'intro') return '/overview/intro';
  if (scope === 'subject-intro') return `/learn/${encodeURIComponent(subjectId)}/intro`;
  return `/learn/${encodeURIComponent(subjectId)}/learn/resources`;
}
function fileExt(name) { return path.extname(String(name || '')).toLowerCase(); }
function saveFile(file, ext) {
  const stored = 'f-' + crypto.randomUUID() + ext;
  fs.writeFileSync(path.join(D.FILES_DIR, stored), file.value);
  return {
    name: path.basename(String(file.filename || '文件').replaceAll('\\', '/')).slice(0, 160) || ('文件' + ext),
    storedName: stored, size: file.size, mime: EXT_MIME[ext] || 'application/octet-stream', ext,
    url: '/files/' + stored
  };
}
function parseNodeList(raw) {
  return D.cleanText(raw, 200).split(/[,\s，、]+/).map(x => x.trim()).filter(Boolean);
}
function questionFromFields(fields, subjectId) {
  const errors = [];
  const targetKey = D.cleanText(fields.targetKey, 120);
  if (!D.validTargetKey(targetKey, subjectId)) errors.push('请选择有效的检测位置。');
  const stem = D.cleanText(fields.stem, 1200);
  if (!stem) errors.push('题干不能为空。');
  const options = ['A', 'B', 'C', 'D'].map(k => ({ key: k, text: D.cleanText(fields['option' + k], 240) }));
  if (options.some(o => !o.text)) errors.push('请填写四个选项。');
  const answer = D.cleanText(fields.answer, 1).toUpperCase();
  if (!['A', 'B', 'C', 'D'].includes(answer)) errors.push('请选择正确答案。');
  if (fields.rights !== '1') errors.push('请确认题目权益声明。');
  const explanation = D.cleanText(fields.explanation, 2000);
  const contributor = D.cleanText(fields.contributor, 30) || '共建者（演示）';
  const value = { targetKey, stem, options, answer, explanation, contributor };
  if (errors.length) return { errors, value };
  return {
    errors: [],
    value: {
      targetKey, targetLabel: D.targetLabel(targetKey, subjectId), stem, options, answer, explanation, contributor,
      status: '待审核（演示）', rights: '题目权益归上传者；平台仅在本机演示中展示。'
    }
  };
}
function structureFromFields(fields, subjectId, existing = null) {
  const errors = [];
  const kind = existing ? existing.kind : D.cleanText(fields.kind, 10);
  if (!['chain', 'loop'].includes(kind)) errors.push('结构类型无效。');
  const title = D.cleanText(fields.title, 60);
  if (!title) errors.push('名称不能为空。');
  const nodes = parseNodeList(fields.nodes);
  if (nodes.length < 2) errors.push('请至少填写两个节点。');
  if (new Set(nodes).size !== nodes.length) errors.push('节点不能重复。');
  if (nodes.some(id => !D.content.nodes?.[id])) errors.push('节点ID无效。');
  if (fields.rights !== '1') errors.push('请确认共建声明。');
  const note = D.cleanText(fields.note, 400);
  const contributor = D.cleanText(fields.contributor, 30) || '共建者（演示）';
  const value = { kind, title, nodes, note, contributor };
  return { errors, value };
}
function runQuestionsForTargets(targets, subjectId) {
  const qMap = new Map();
  for (const key of targets) for (const q of D.questionsForTargetKey(key, subjectId)) qMap.set(q.id, q);
  return [...qMap.values()];
}
function validTargets(list, subjectId) {
  return [...new Set(list.filter(x => D.validTargetKey(x, subjectId)))];
}

async function handleUpload(req, res, url, fixedScope = null, fixedSubjectId = '', fixedTargetKey = '') {
  let parsed;
  try { parsed = await parseForm(req); } catch (e) {
    return fail(res, e.status || 400, e.message || '表单读取失败');
  }
  const f = parsed.fields || {};
  const scope = fixedScope || D.cleanText(f.scope, 20);
  const subjectId = fixedSubjectId || D.cleanText(f.subjectId, 40);
  const targetKey = fixedTargetKey || D.cleanText(f.targetKey, 120) || 'ALL';
  const subject = subjectId ? D.subject(subjectId) : null;
  const errors = [];
  if (!['intro', 'subject-intro', 'learn'].includes(scope)) errors.push('上传范围无效。');
  if ((scope === 'subject-intro' || scope === 'learn') && !subject) errors.push('请选择有效学科。');
  if (scope === 'intro' && subjectId) errors.push('节点通用介绍不使用学科。');
  if (scope === 'intro' && targetKey !== 'ALL' && !targetKey.startsWith('node:')) errors.push('节点位置无效。');
  if (scope === 'intro' && targetKey !== 'ALL' && !D.content.nodes?.[targetKey.slice(5)]) errors.push('节点位置无效。');
  if (scope === 'subject-intro' && targetKey !== 'ALL') errors.push('学科介绍位置无效。');
  if (scope === 'learn' && !D.validTargetKey(targetKey, subjectId)) errors.push('学习资源位置无效。');
  const fileTypes = D.content.uploadKinds?.fileTypes || ['视频', 'PPT课件', '图文', '其他'];
  const toolType = D.content.uploadKinds?.toolType || '工具（含AI工具）';
  const allowedTypes = scope === 'learn' ? [...fileTypes, toolType] : fileTypes;
  const type = D.cleanText(f.type, 30);
  if (!allowedTypes.includes(type)) errors.push('内容类别无效。');
  const title = D.cleanText(f.title, 80);
  if (!title) errors.push('请填写标题。');
  const content = D.cleanText(f.content, 1200);
  const need = D.cleanText(f.need, 300);
  if (scope === 'learn' && !need) errors.push('请填写对应学生的具体需求。');
  const contributor = D.cleanText(f.contributor, 30) || '共建者（演示）';
  if (f.rights !== '1') errors.push('请确认上传者权益声明。');
  const file = parsed.file;
  const isFileType = fileTypes.includes(type);
  let ext = '';
  if (isFileType && !file) errors.push('该内容类别需要选择真实文件。');
  if (type === toolType && !content) errors.push('工具请填写链接或使用说明。');
  if (file) {
    ext = fileExt(file.filename);
    if (!ALLOWED_EXTS.has(ext)) errors.push('不支持的文件格式。');
    if (file.size > MAX_UPLOAD_BYTES) errors.push('单个文件不能超过 100MB。');
    if (isFileType) {
      const allowed = TYPE_EXTENSIONS[type] || [];
      if (!allowed.includes(ext)) errors.push(`“${type}”类别不支持该文件格式。`);
    }
  }
  const values = { type, title, content, need, contributor };
  const label = targetLabelFor(scope, subjectId, targetKey);
  const backHref = backFor(scope, subjectId);
  if (errors.length) {
    return sendHtml(res, uploadFormPage({ scope, subjectId, targetKey, targetLabel: label, backHref, values, error: errors[0] }), 400);
  }
  let fileInfo = null;
  if (file) fileInfo = saveFile(file, ext);
  const item = {
    id: 'u-' + crypto.randomUUID(), scope, subjectId: subject ? subject.id : '', subjectName: subject?.name || '',
    targetKey, targetLabel: label, type, title, content, need, contributor, status: '待审核（演示）',
    rights: '上传者保留权益；平台仅在本机演示中展示。', file: fileInfo, createdAt: Date.now()
  };
  D.addUpload(item);
  return go(res, backHref, '已保存到本机演示暂存，并标注待审核（演示）。');
}

async function handleQuestion(req, res, subjectId, existing = null, targetPrefill = '') {
  const subject = D.subject(subjectId);
  if (!subject) return notFound(res);
  let form;
  try { form = await parseForm(req); } catch (e) { return fail(res, e.status || 400, e.message || '表单读取失败'); }
  const result = questionFromFields(form.fields || {}, subjectId);
  if (result.errors.length) {
    return sendHtml(res, questionFormPage({ subjectId, question: { ...result.value, id: existing?.id, targetKey: result.value.targetKey || targetPrefill }, editing: !!existing, error: result.errors[0] }), 400);
  }
  if (existing) {
    D.updateQuestion(existing.id, result.value);
    return go(res, `/learn/${encodeURIComponent(subjectId)}/test/library${result.value.targetKey ? '?target=' + encodeURIComponent(result.value.targetKey) : ''}`, '题目已更新（本机演示）。');
  }
  D.addQuestion({ id: 'q-' + crypto.randomUUID(), subjectId, ...result.value, createdAt: Date.now(), updatedAt: Date.now() });
  return go(res, `/learn/${encodeURIComponent(subjectId)}/test/library${result.value.targetKey ? '?target=' + encodeURIComponent(result.value.targetKey) : ''}`, '题目已保存到本机演示暂存。');
}

async function handleStructure(req, res, subjectId, existing = null, presetKind = 'chain') {
  const subject = D.subject(subjectId);
  if (!subject) return notFound(res);
  let form;
  try { form = await parseForm(req); } catch (e) { return fail(res, e.status || 400, e.message || '表单读取失败'); }
  const result = structureFromFields(form.fields || {}, subjectId, existing);
  if (result.errors.length) {
    return sendHtml(res, structureFormPage({ subjectId, kind: existing ? existing.kind : (result.value.kind || presetKind), structure: { ...result.value, id: existing?.id }, editing: !!existing, error: result.errors[0] }), 400);
  }
  if (existing) {
    D.updateStructure(existing.id, result.value);
    return go(res, `/learn/${encodeURIComponent(subjectId)}/test/structures`, '流程链/回路已更新（本机演示）。');
  }
  const kind = result.value.kind;
  D.addStructure({ id: (kind === 'chain' ? 'chain-' : 'loop-') + crypto.randomUUID(), subjectId, ...result.value, status: '待审核（演示）', rights: '结构由共建者提交；平台仅在本机演示中展示。', createdAt: Date.now(), updatedAt: Date.now() });
  return go(res, `/learn/${encodeURIComponent(subjectId)}/test/structures`, '流程链/回路已保存到本机演示暂存。');
}

async function handleRun(req, res, subjectId) {
  const subject = D.subject(subjectId);
  if (!subject) return notFound(res);
  let form;
  try { form = await parseForm(req); } catch (e) { return fail(res, e.status || 400, e.message || '表单读取失败'); }
  const f = form.fields || {};
  const targets = validTargets(String(f.targets || '').split(',').map(x => x.trim()).filter(Boolean), subjectId);
  if (!targets.length) {
    const answers = {};
    return sendHtml(res, runPage({ subjectId, targets, answers, error: '请选择至少一个有题目的检测目标。' }), 400);
  }
  const questions = runQuestionsForTargets(targets, subjectId);
  if (!questions.length) {
    return sendHtml(res, runPage({ subjectId, targets, error: '所选目标暂无题目。' }), 400);
  }
  const answers = {};
  for (const q of questions) {
    const v = D.cleanText(f['answer_' + q.id], 2).toUpperCase();
    if (!(q.options || []).some(o => o.key === v)) {
      return sendHtml(res, runPage({ subjectId, targets, answers: Object.fromEntries(questions.map(x => [x.id, f['answer_' + x.id] || ''])), error: '请完成全部题目后再提交。' }), 400);
    }
    answers[q.id] = v;
  }
  const qMap = new Map(questions.map(q => [q.id, q]));
  const targetResults = targets.map(key => {
    const qs = D.questionsForTargetKey(key, subjectId).filter(q => qMap.has(q.id));
    const correct = qs.filter(q => answers[q.id] === q.answer).length;
    return {
      key, label: D.targetLabel(key, subjectId), correct, total: qs.length,
      score: qs.length ? correct / qs.length * 100 : 0
    };
  });
  const totalCorrect = questions.filter(q => answers[q.id] === q.answer).length;
  const result = { createdAt: Date.now(), targets: targetResults, total: questions.length, correct: totalCorrect };
  D.setResult(subjectId, result);
  return go(res, `/learn/${encodeURIComponent(subjectId)}/test/report`, '自选检测结果已记录在本机演示，并更新学科画像。');
}

const server = http.createServer(async (req, res) => {
  try {
    const url = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
    const pathname = base(decodeURIComponent(url.pathname));
    const method = req.method || 'GET';

    if (req.method === 'GET' && (pathname === '/assets/style.css' || pathname === '/assets/enhance.js')) {
      const file = path.join(ASSETS, path.basename(pathname));
      if (!fs.existsSync(file)) return sendText(res, 'Not found', 404);
      return serveFile(res, req, file, pathname.endsWith('.css') ? 'text/css; charset=utf-8' : 'text/javascript; charset=utf-8');
    }
    if (req.method === 'GET' && pathname === '/favicon.ico') return sendText(res, '', 204);
    if (req.method === 'GET' && (pathname === '/health' || pathname === '/api/health')) return sendJson(res, { ok: true, service: 'five-education-own', port: PORT, aiEnabled: aiAvailable() });
    if (req.method === 'GET' && pathname.startsWith('/files/')) {
      const name = path.basename(pathname.slice('/files/'.length));
      const found = D.uploadStore().items.find(u => u.file?.storedName === name || u.file?.url === '/files/' + name);
      if (!found) return sendText(res, 'Not found', 404);
      const file = path.join(D.FILES_DIR, path.basename(found.file.storedName));
      return serveFile(res, req, file, found.file.mime || EXT_MIME[found.file.ext] || 'application/octet-stream');
    }

    if (pathname === '/' && method === 'GET') return sendHtml(res, entryPage());
    if (pathname === '/home' && method === 'GET') return sendHtml(res, homePage());
    if (pathname === '/framework' && method === 'GET') return sendHtml(res, frameworkPage({ notice: noticeOf(url) }));

    if (pathname === '/overview/profile' && method === 'GET') return sendHtml(res, profilePage({ sampleId: q(url, 'sample'), notice: noticeOf(url) }));
    if (pathname === '/overview/flow' && method === 'GET') return sendHtml(res, flowPage({ notice: noticeOf(url) }));
    const bm = /^\/overview\/flow\/([^/]+)$/.exec(pathname);
    if (bm && method === 'GET') {
      const page = boundaryPage(bm[1], { notice: noticeOf(url) });
      return page ? sendHtml(res, page) : notFound(res);
    }
    if (pathname === '/overview/intro' && method === 'GET') return sendHtml(res, introPage({ notice: noticeOf(url) }));
    if (pathname === '/overview/intro/upload') {
      if (method === 'GET') {
        const node = q(url, 'node', 'ALL');
        const targetKey = node === 'ALL' ? 'ALL' : 'node:' + node;
        if (targetKey !== 'ALL' && !D.content.nodes?.[node]) return notFound(res);
        return sendHtml(res, uploadFormPage({ scope: 'intro', targetKey, targetLabel: targetLabelFor('intro', '', targetKey), backHref: backFor('intro', '') }));
      }
      if (method === 'POST') return handleUpload(req, res, url, 'intro');
    }

    if (pathname === '/learn') {
      if (method !== 'GET') return notFound(res);
      const mode = q(url, 'mode', 'subject-node');
      if (mode === 'node-subject') return sendHtml(res, grayModePage({ notice: noticeOf(url) }));
      return redirect(res, `/learn/${encodeURIComponent(D.DEFAULT_SUBJECT)}/intro`);
    }

    const lm = /^\/learn\/([^/]+)(?:\/(.*))?$/.exec(pathname);
    if (lm) {
      const subjectId = lm[1];
      const subject = D.subject(subjectId);
      if (!subject) return notFound(res);
      const rest = (lm[2] || '').replace(/\/$/, '');
      const subBase = `/learn/${encodeURIComponent(subjectId)}`;
      if (!rest) return redirect(res, `${subBase}/intro`);

      if (rest === 'intro' && method === 'GET') return sendHtml(res, subjectIntroPage({ subjectId, notice: noticeOf(url) }));
      if (rest === 'intro/upload') {
        if (method === 'GET') return sendHtml(res, uploadFormPage({ scope: 'subject-intro', subjectId, targetKey: 'ALL', targetLabel: targetLabelFor('subject-intro', subjectId, 'ALL'), backHref: backFor('subject-intro', subjectId) }));
        if (method === 'POST') return handleUpload(req, res, url, 'subject-intro', subjectId, 'ALL');
      }

      if (rest === 'test') return redirect(res, `${subBase}/test/library`);
      if (rest === 'test/library' && method === 'GET') {
        let target = q(url, 'target');
        if (target && !D.validTargetKey(target, subjectId)) target = '';
        return sendHtml(res, libraryPage({ subjectId, targetFilter: target, notice: noticeOf(url) }));
      }
      if (rest === 'test/library/new') {
        if (method === 'GET') {
          let target = q(url, 'target');
          if (target && !D.validTargetKey(target, subjectId)) target = '';
          return sendHtml(res, questionFormPage({ subjectId, question: { targetKey: target }, editing: false }));
        }
        if (method === 'POST') {
          return handleQuestion(req, res, subjectId, null, q(url, 'target'));
        }
      }
      const qe = /^test\/library\/edit\/([^/]+)$/.exec(rest);
      if (qe) {
        const qid = qe[1];
        const existing = D.questionStore().items.find(x => x.id === qid && x.subjectId === subjectId);
        if (!existing) return notFound(res);
        if (method === 'GET') return sendHtml(res, questionFormPage({ subjectId, question: existing, editing: true }));
        if (method === 'POST') return handleQuestion(req, res, subjectId, existing);
      }

      if (rest === 'test/structures' && method === 'GET') return sendHtml(res, structuresPage({ subjectId, notice: noticeOf(url) }));
      if (rest === 'test/structures/new') {
        if (method === 'GET') {
          const kind = q(url, 'kind') === 'loop' ? 'loop' : 'chain';
          return sendHtml(res, structureFormPage({ subjectId, kind, editing: false }));
        }
        if (method === 'POST') return handleStructure(req, res, subjectId, null, q(url, 'kind') === 'loop' ? 'loop' : 'chain');
      }
      const se = /^test\/structures\/edit\/([^/]+)$/.exec(rest);
      if (se) {
        const sid = se[1];
        const existing = D.customStructuresForSubject(subjectId).find(x => x.id === sid);
        if (!existing) return notFound(res);
        if (method === 'GET') return sendHtml(res, structureFormPage({ subjectId, structure: existing, editing: true }));
        if (method === 'POST') return handleStructure(req, res, subjectId, existing);
      }

      if (rest === 'test/run') {
        if (method === 'GET') {
          const targets = validTargets(url.searchParams.getAll('targets'), subjectId);
          return sendHtml(res, runPage({ subjectId, targets, showAll: q(url, 'show') === 'all', notice: noticeOf(url) }));
        }
        if (method === 'POST') return handleRun(req, res, subjectId);
      }
      if (rest === 'test/report') {
        if (method === 'GET') {
          const sampleId = q(url, 'sample');
          return sendHtml(res, reportPage({ subjectId, sampleId, aiEnabled: aiAvailable(), notice: noticeOf(url) }));
        }
        if (method === 'POST') {
          let form;
          try { form = await parseForm(req); } catch (e) { return fail(res, e.status || 400, e.message || '表单读取失败'); }
          const formFields = form.fields || {};
          const sampleId = D.cleanText(formFields.sampleId, 60);
          try {
            const report = await aiSubjectReport({ subjectId, sampleId });
            return sendHtml(res, reportPage({ subjectId, sampleId, report, aiEnabled: aiAvailable() }));
          } catch (e) {
            return sendHtml(res, reportPage({ subjectId, sampleId, aiEnabled: aiAvailable(), error: e.message || '报告生成失败' }), 400);
          }
        }
      }

      if (rest === 'learn') return redirect(res, `${subBase}/learn/resources`);
      if (rest === 'learn/resources' && method === 'GET') return sendHtml(res, resourcesPage({ subjectId, notice: noticeOf(url) }));
      if (rest === 'learn/resources/upload') {
        const target = q(url, 'target');
        if (method === 'GET') {
          if (!D.validTargetKey(target, subjectId)) return notFound(res);
          return sendHtml(res, uploadFormPage({ scope: 'learn', subjectId, targetKey: target, targetLabel: targetLabelFor('learn', subjectId, target), backHref: backFor('learn', subjectId) }));
        }
        if (method === 'POST') return handleUpload(req, res, url, 'learn', subjectId);
      }
      if (rest === 'learn/ai') {
        if (method === 'GET') {
          const aids = D.samplesData.samples || [];
          return sendHtml(res, aiPage({ subjectId, aiEnabled: aiAvailable(), form: { sampleId: q(url, 'sample') || aids[0]?.id || '', targetKey: 'node:N01', helpKey: 'understand', helpNote: '' }, notice: noticeOf(url) }));
        }
        if (method === 'POST') {
          let form;
          try { form = await parseForm(req); } catch (e) { return fail(res, e.status || 400, e.message || '表单读取失败'); }
          const f = form.fields || {};
          const sampleId = D.cleanText(f.sampleId, 60);
          const targetKey = D.cleanText(f.targetKey, 120);
          const helpKey = D.cleanText(f.helpKey, 30);
          const helpNote = D.cleanText(f.helpNote, 300);
          try {
            const result = await aiAdvice({ subjectId, sampleId, targetKey, helpKey, helpNote });
            return sendHtml(res, aiPage({ subjectId, aiEnabled: aiAvailable(), form: { sampleId, targetKey, helpKey, helpNote }, result }));
          } catch (e) {
            return sendHtml(res, aiPage({ subjectId, aiEnabled: aiAvailable(), form: { sampleId, targetKey, helpKey, helpNote }, error: e.message || '生成失败' }), 400);
          }
        }
      }
    }

    return notFound(res);
  } catch (e) {
    console.error(e);
    return fail(res, e.status || 500, '服务处理失败');
  }
});

server.listen(PORT, HOST, () => {
  console.log(`五育·智育共建演示（独立版）: http://${HOST}:${PORT}`);
});
