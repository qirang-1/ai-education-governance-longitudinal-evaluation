import fs from 'node:fs';
import path from 'node:path';
import * as D from './data.mjs';

function dshKey() {
  if (process.env.DSH_API_KEY) return process.env.DSH_API_KEY.trim();
  try {
    const v = fs.readFileSync(path.join(D.ROOT, 'community.key.txt'), 'utf8').trim();
    if (v) return v;
  } catch {}
  return '';
}
export function aiAvailable() { return !!dshKey(); }

function uploadSummary(u) {
  return {
    id: u.id, title: u.title, type: u.type, need: u.need || '', content: (u.content || '').slice(0, 240),
    contributor: u.contributor || '', url: u.file?.url || '', scope: u.scope, targetKey: u.targetKey || ''
  };
}
function specNodes(key, subjectId) {
  return new Set(D.targetNodeSet(key, subjectId));
}
function compatibleTarget(resource, targetKey, subjectId) {
  const t = D.parseTargetKey(targetKey);
  const rt = D.parseTargetKey(resource.targetKey);
  if (!t) return false;
  if (resource.scope === 'subject-intro') return true;
  if (resource.scope === 'intro') {
    if (resource.targetKey === 'ALL') return true;
    if (!rt) return false;
    return t.kind === 'node' || t.kind === 'split' ? rt.nodeId === t.nodeId : specNodes(targetKey, subjectId).has(rt.nodeId);
  }
  if (resource.scope !== 'learn' || resource.subjectId !== subjectId) return false;
  if (!rt) return false;
  if (resource.targetKey === targetKey) return true;
  if (t.kind === 'node' && rt.kind === 'split' && rt.nodeId === t.nodeId) return true;
  if (t.kind === 'split' && rt.kind === 'split' && rt.nodeId === t.nodeId && rt.subId === t.subId) return true;
  if (t.kind === 'split' && rt.kind === 'node' && rt.nodeId === t.nodeId) return true;
  if (t.kind === 'chain' || t.kind === 'loop') {
    return specNodes(targetKey, subjectId).has(rt.nodeId);
  }
  return false;
}
function helpTerms(helpType, helpNote) {
  const terms = new Set();
  for (const k of helpType?.keywords || []) terms.add(String(k));
  const note = D.cleanText(helpNote, 300);
  if (note) note.split(/[，。；、,.!！?？\s]+/).filter(x => x.length >= 2).slice(0, 8).forEach(x => terms.add(x));
  return [...terms];
}
function searchUploads(subjectId, targetKey, helpType, helpNote) {
  const target = D.parseTargetKey(targetKey);
  const terms = helpTerms(helpType, helpNote);
  const candidates = D.uploadStore().items.filter(u => compatibleTarget(u, targetKey, subjectId));
  const scored = candidates.map(u => {
    const text = [u.title, u.content, u.need, u.type, u.file?.name].join(' ');
    const matched = terms.filter(t => text.includes(t));
    return { u, matched, score: matched.length };
  });
  scored.sort((a, b) => b.score - a.score || (b.u.createdAt || 0) - (a.u.createdAt || 0));
  return {
    matches: scored.filter(x => x.score > 0).slice(0, 8),
    related: scored.filter(x => x.score === 0).slice(0, 8),
    terms, target
  };
}
function basisText(generalWeak, subjectResult) {
  const general = generalWeak.length
    ? generalWeak.map(w => `${w.id || ''} ${w.name || ''}（${Math.round(Number(w.effective) || 0)}）`).join('；')
    : '暂无';
  const targets = (subjectResult?.targets || []).map(t => `${t.label || ''}（${Math.round(Number(t.score) || 0)}%）`).join('；') || '暂无';
  return `参考依据：通用画像偏弱线索 ${general}；专属学科画像 ${targets}。`;
}
function generalWeak(sample) {
  return (sample?.result?.weak || []).slice(0, 5).map(w => ({ id: w.id, name: D.nodeName(w.id) || w.name, effective: w.effective }));
}
export async function aiAdvice(payload) {
  const subject = D.subject(payload.subjectId);
  if (!subject) throw new Error('请选择有效学科');
  const targetKey = D.cleanText(payload.targetKey, 120);
  if (!D.validTargetKey(targetKey, subject.id)) throw new Error('请选择有效帮助目标');
  const helpType = (D.content.helpTypes || []).find(x => x.value === payload.helpKey) || null;
  const helpNote = D.cleanText(payload.helpNote, 400);
  const sample = D.getSample(payload.sampleId);
  const general = generalWeak(sample);
  const subjectResult = D.getResult(subject.id);
  const basis = basisText(general, subjectResult);
  const { matches, related, terms } = searchUploads(subject.id, targetKey, helpType, helpNote);
  const baseNotice = '只在平台内部暂存资料的标题、简介、需求说明和类别中按位置与关键词检索；不是语义检索，也不识别真实需求。';
  const subjectProfileMissing = !subjectResult;
  if (!matches.length && !related.length) {
    return { mode: 'rule', insufficient: true, subjectProfileMissing, notice: '内部已有资料不足，未能检索到与该目标和帮助类型相关的文件；建议向老师或教研员求助。' + baseNotice, basis, items: [], matches: [], related: [], terms };
  }
  const key = dshKey();
  if (!key) {
    const chosen = matches.length ? matches.slice(0, 5) : related.slice(0, 3);
    const items = chosen.map(({ u }) => ({
      text: `可先参考「${u.title}」（${u.type}）。${u.need ? '资料标注的对应需求：' + u.need : '资料说明：' + (u.content || '').slice(0, 80)}`,
      resourceId: u.id, resourceTitle: u.title, url: u.file?.url || ''
    }));
    return {
      mode: 'rule', insufficient: matches.length === 0, subjectProfileMissing,
      notice: (matches.length ? '规则检索演示：已按位置与帮助类型匹配内部暂存资料；资料未审核，仅作参考。' : '未命中帮助类型关键词；以下仅按位置列出相关资料，建议向老师或教研员求助。') + baseNotice,
      basis, items, matches: matches.map(x => ({ ...uploadSummary(x.u), matched: x.matched })), related: related.map(x => uploadSummary(x.u)), terms
    };
  }
  const candidatesForModel = [...matches, ...related].slice(0, 5);
  if (!candidatesForModel.length) {
    return { mode: 'rule', insufficient: true, subjectProfileMissing, notice: '内部资料不足；建议向老师或教研员求助。' + baseNotice, basis, items: [], matches: [], related: [], terms };
  }
  const weak = general.map(w => `${w.id} ${w.name} ${Math.round(w.effective)}`).join('；') || '无';
  const sp = subjectResult ? JSON.stringify({ targets: subjectResult.targets, total: subjectResult.total, correct: subjectResult.correct }).slice(0, 1200) : '暂无';
  const resList = candidatesForModel.map((x, i) => `[${i + 1}] ${x.u.title}（${x.u.type}；需求：${x.u.need || '未填写'}；简介：${(x.u.content || '').slice(0, 220)}；文件：${x.u.file?.url || '无'}）`).join('\n');
  const sys = '你是中学生自适应学习区的参考建议助手。只能基于给定的内部暂存资料给参考建议，不能虚构、不能诊断、不能排名，不能把建议当结论。资料不足时必须建议向老师或教研员求助。用简体中文，每条不超过80字。输出JSON：{"insufficient":false,"items":[{"text":"参考建议","resourceIndex":1}]}。';
  const usr = `学科：${subject.name}\n帮助目标：${D.targetLabel(targetKey, subject.id)}\n学生的帮助类型：${helpType?.label || '未选择'}\n学生补充：${helpNote || '无'}\n通用画像偏弱线索（演示）：${weak}\n专属学科画像（演示）：${sp}\n内部暂存资料（只能使用）：\n${resList}\n请最多给3条建议并标明资料序号；资料不足时把 insufficient 设为 true。`;
  try {
    const resp = await fetch('https://api.deepseek.com/chat/completions', {
      method: 'POST', headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${key}` },
      body: JSON.stringify({ model: 'deepseek-chat', messages: [{ role: 'system', content: sys }, { role: 'user', content: usr }], temperature: 0.3, max_tokens: 800, response_format: { type: 'json_object' } }),
      signal: AbortSignal.timeout(30000)
    });
    if (!resp.ok) throw new Error('HTTP ' + resp.status);
    const data = await resp.json();
    const parsed = JSON.parse(data.choices?.[0]?.message?.content || '{}');
    if (!Array.isArray(parsed.items)) throw new Error('bad shape');
    const items = parsed.items.slice(0, 3).map(it => {
      const idx = Number(it.resourceIndex) - 1;
      const r = candidatesForModel[idx]?.u;
      return { text: D.cleanText(it.text, 300), resourceId: r?.id || '', resourceTitle: r?.title || '', url: r?.file?.url || '' };
    });
    return {
      mode: 'dsh', insufficient: !!parsed.insufficient, subjectProfileMissing, notice: '由模型基于内部暂存资料生成的参考建议，仅作线索，不替代使用者判断。',
      basis, items, matches: matches.map(x => ({ ...uploadSummary(x.u), matched: x.matched })), related: related.map(x => uploadSummary(x.u)), terms
    };
  } catch {
    const items = candidatesForModel.slice(0, 5).map(({ u }) => ({
      text: `可先参考「${u.title}」（${u.type}）。${u.need ? '资料标注的对应需求：' + u.need : ''}`,
      resourceId: u.id, resourceTitle: u.title, url: u.file?.url || ''
    }));
    return { mode: 'rule-fallback', insufficient: false, subjectProfileMissing, notice: '模型调用失败，已回退规则检索参考资料；建议仅作参考。', basis, items, matches: matches.map(x => ({ ...uploadSummary(x.u), matched: x.matched })), related: related.map(x => uploadSummary(x.u)), terms };
  }
}

export async function aiSubjectReport(payload) {
  const subject = D.subject(payload.subjectId);
  if (!subject) throw new Error('请选择有效学科');
  const latest = D.getResult(subject.id);
  if (!latest) throw new Error('请先完成一次专题检测，再生成学科分析报告');
  const sample = D.getSample(payload.sampleId);
  const general = generalWeak(sample);
  const targets = latest.targets || [];
  const weak = general.map(w => `${w.id} ${w.name} ${Math.round(w.effective)}`).join('；') || '无';
  const lines = targets.map(t => `${t.label}：正确率 ${Math.round(t.score)}%（${t.correct}/${t.total}）`).join('\n');
  const key = dshKey();
  if (!key) {
    const low = targets.filter(t => t.score < 50), mid = targets.filter(t => t.score >= 50 && t.score < 75), high = targets.filter(t => t.score >= 75);
    const paragraphs = [
      `本次演示性专题检测覆盖 ${targets.length} 个目标，共作答 ${latest.total} 题；正确率只作卡点参考，不是标准化测量。`,
      low.length ? `正确率较低、建议先复查的目标：${low.map(t => t.label).join('、')}。` : '本次没有低于 50% 的目标；请结合通用画像和日常表现继续观察。',
      mid.length ? `需要复核的目标：${mid.map(t => t.label).join('、')}。` : '',
      high.length ? `本次较稳的目标：${high.map(t => t.label).join('、')}。` : '',
      general.length ? `通用画像（演示样例）偏弱线索：${weak}。` : '通用画像暂无明显偏弱节点。',
      '本报告为规则演示，不是 AI 正式报告，也不是学科测量结论；题量、题型与判定细则仍待共建和教研校准。具体支持选择建议向老师或教研员确认。'
    ].filter(Boolean);
    return { mode: 'rule', title: subject.name + ' · 专题检测参考报告', summary: '规则演示报告（未配置模型）', paragraphs, nextSteps: [], notice: '规则演示：把专题检测结果与通用画像线索组合成参考文本；不是 AI 正式报告。' };
  }
  const sys = '你是中学生自适应学习区的“学科分析报告”参考助手。根据通用画像与本次演示性专题检测结果，用简体中文写简短、克制的参考报告。不能诊断、排名、选拔，不能把演示性正确率当成标准化测量；题量或证据不足时须建议向老师或教研员确认。输出JSON：{"title":"","summary":"","paragraphs":["..."],"nextSteps":[{"text":""}]}。';
  const usr = `学科：${subject.name}\n通用画像偏弱线索（演示样例）：${weak}\n专题检测结果（演示性，题目来自共建者自拟题库）：\n${lines}\n共作答 ${latest.total} 题，答对 ${latest.correct} 题。`;
  try {
    const resp = await fetch('https://api.deepseek.com/chat/completions', {
      method: 'POST', headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${key}` },
      body: JSON.stringify({ model: 'deepseek-chat', messages: [{ role: 'system', content: sys }, { role: 'user', content: usr }], temperature: 0.4, max_tokens: 900, response_format: { type: 'json_object' } }),
      signal: AbortSignal.timeout(30000)
    });
    if (!resp.ok) throw new Error('HTTP ' + resp.status);
    const data = await resp.json();
    const parsed = JSON.parse(data.choices?.[0]?.message?.content || '{}');
    return {
      mode: 'dsh', title: D.cleanText(parsed.title, 100) || subject.name + ' · 学科分析报告',
      summary: D.cleanText(parsed.summary, 400),
      paragraphs: Array.isArray(parsed.paragraphs) ? parsed.paragraphs.slice(0, 6).map(x => D.cleanText(x, 500)) : [],
      nextSteps: Array.isArray(parsed.nextSteps) ? parsed.nextSteps.slice(0, 4).map(x => D.cleanText(x?.text || x, 300)) : [],
      notice: '由模型基于当前演示数据生成的参考报告，不是诊断或标准化测量；请向老师或教研员确认。'
    };
  } catch {
    const low = targets.filter(t => t.score < 50);
    return {
      mode: 'rule-fallback', title: subject.name + ' · 专题检测参考报告', summary: '模型调用失败，已回退规则报告',
      paragraphs: [
        `本次演示性检测覆盖 ${targets.length} 个目标；正确率仅作卡点参考。`,
        low.length ? `正确率较低的目标：${low.map(t => t.label).join('、')}。` : '没有低于 50% 的目标。',
        '建议向老师或教研员确认学习支持方式；正式判定细则待教研共建。'
      ],
      nextSteps: [], notice: '模型调用失败，已回退规则报告。'
    };
  }
}
