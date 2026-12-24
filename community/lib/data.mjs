import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export const DATA_DIR = path.join(ROOT, 'data');
export const FILES_DIR = path.join(DATA_DIR, 'files');
fs.mkdirSync(FILES_DIR, { recursive: true });

function readJson(file, fallback) {
  try { return JSON.parse(fs.readFileSync(file, 'utf8')); } catch { return fallback; }
}
export function writeJson(file, value) {
  const tmp = `${file}.${process.pid}.tmp`;
  fs.writeFileSync(tmp, JSON.stringify(value, null, 2) + '\n', 'utf8');
  fs.renameSync(tmp, file);
}
export function cleanText(v, max) {
  return String(v ?? '').replace(/\u0000/g, '').trim().slice(0, max);
}
export const content = readJson(path.join(DATA_DIR, 'content.json'), {});
export const samplesData = readJson(path.join(DATA_DIR, 'samples.json'), { samples: [] });
// 部署时可用环境变量覆盖通用测试地址（本地默认 127.0.0.1:8920，云上指向原测评端口）
if (process.env.ASSESSMENT_URL) {
  if (content.site) content.site.assessmentUrl = process.env.ASSESSMENT_URL;
  if (content.framework?.tool) content.framework.tool.url = process.env.ASSESSMENT_URL;
}
if (process.env.SITE_TAG && content.site) content.site.tag = process.env.SITE_TAG;
if (process.env.SITE_FOOTER && content.site) content.site.footer = process.env.SITE_FOOTER;

export const STORE_FILES = {
  uploads: path.join(DATA_DIR, 'uploads.json'),
  questions: path.join(DATA_DIR, 'questions.json'),
  structures: path.join(DATA_DIR, 'structures.json'),
  results: path.join(DATA_DIR, 'results.json')
};
function readStore(name, init) {
  const val = readJson(STORE_FILES[name], init);
  if (name === 'uploads' && !Array.isArray(val.items)) val.items = [];
  if (name === 'questions' && !Array.isArray(val.items)) val.items = [];
  if (name === 'structures' && !Array.isArray(val.items)) val.items = [];
  if (name === 'results' && !val.subjects) val.subjects = {};
  return val;
}
export const uploadStore = () => readStore('uploads', { note: '本机演示暂存，不是正式审核流。', items: [] });
export const questionStore = () => readStore('questions', { note: '专题检测共建题库：本机演示暂存。', items: [] });
export const structureStore = () => readStore('structures', { note: '流程链/回路共建：本机演示暂存。', items: [] });
export const resultStore = () => readStore('results', { note: '本机演示中的最近一次专题检测结果。', subjects: {} });

export const SEGMENTS = content.segments || [];
export const NODE_IDS = SEGMENTS.flatMap(s => s.nodes || []);
export const SUBJECTS = content.subjects || [];
export const DEFAULT_SUBJECT = SUBJECTS.length ? SUBJECTS[0].id : 'chinese';

export function node(id) { return content.nodes?.[id] || { id, name: id, plain: '', boundary: '', boundarySplits: [], learningSplits: [] }; }
export function nodeName(id) { return node(id).name || id; }
export function nodeLabel(id) { return `${id} ${nodeName(id)}`; }
export function splitInfo(nodeId, subId) {
  return (node(nodeId).learningSplits || []).find(s => s.id === subId) || null;
}
export function splitLabel(nodeId, subId) {
  const sp = splitInfo(nodeId, subId);
  return `${nodeLabel(nodeId)}${sp ? ' · ' + sp.name : ' · ' + subId}`;
}
export function subject(id) { return SUBJECTS.find(s => s.id === id) || null; }
export function subjectName(id) { return subject(id)?.name || id; }
export function currentStage() { return content.stage?.current || '初中'; }

export function exampleChains() {
  return (content.chains || SEGMENTS).map(s => ({ ...s, kind: 'chain', example: true }));
}
export function exampleLoops() {
  return (content.examples?.loops || []).map(l => ({ ...l, kind: 'loop', example: true }));
}
export function allStructuresForSubject(subjectId) {
  const custom = structureStore().items
    .filter(s => s.subjectId === subjectId)
    .map(s => ({ ...s, example: false }));
  return [...exampleChains(), ...exampleLoops(), ...custom];
}
export function customStructuresForSubject(subjectId) {
  return structureStore().items.filter(s => s.subjectId === subjectId);
}
export function structureById(id, subjectId) {
  const list = subjectId ? allStructuresForSubject(subjectId) : [...exampleChains(), ...exampleLoops(), ...structureStore().items];
  return list.find(s => s.id === id) || null;
}
export function structureLabel(st) {
  return `${st.kind === 'chain' ? '流程链' : '回路'} · ${st.title}`;
}

export function parseTargetKey(key) {
  const p = String(key || '').split(':');
  if (p[0] === 'node' && content.nodes?.[p[1]]) return { kind: 'node', nodeId: p[1] };
  if (p[0] === 'split' && content.nodes?.[p[1]]) {
    const sp = splitInfo(p[1], p.slice(2).join(':'));
    if (sp) return { kind: 'split', nodeId: p[1], subId: sp.id };
  }
  if (p[0] === 'chain' || p[0] === 'loop') return { kind: p[0], structureId: p.slice(1).join(':') };
  return null;
}
export function targetLabel(key, subjectId) {
  const t = parseTargetKey(key);
  if (!t) return key;
  if (t.kind === 'node') return nodeLabel(t.nodeId);
  if (t.kind === 'split') return `${nodeLabel(t.nodeId)} · ${splitInfo(t.nodeId, t.subId)?.name || t.subId}`;
  const st = structureById(t.structureId, subjectId);
  return st ? structureLabel(st) : key;
}
export function targetNodeSet(key, subjectId) {
  const t = parseTargetKey(key);
  if (!t) return [];
  if (t.kind === 'node' || t.kind === 'split') return [t.nodeId];
  const st = structureById(t.structureId, subjectId);
  return st ? [...(st.nodes || [])] : [];
}
export function targetNodesLabel(key, subjectId) {
  return targetNodeSet(key, subjectId).map(nodeLabel).join('、');
}
export function questionTargetKey(q) { return q.targetKey; }
export function questionsForSubject(subjectId) {
  return questionStore().items.filter(q => q.subjectId === subjectId);
}
export function questionsForTargetKey(key, subjectId) {
  const t = parseTargetKey(key);
  if (!t) return [];
  const all = questionsForSubject(subjectId);
  return all.filter(q => {
    if (q.targetKey === key) return true;
    const qt = parseTargetKey(q.targetKey);
    if (!qt) return false;
    if (t.kind === 'node' && qt.kind === 'split' && qt.nodeId === t.nodeId) return true;
    if ((t.kind === 'chain' || t.kind === 'loop') && (qt.kind === 'node' || qt.kind === 'split')) {
      return targetNodeSet(key, subjectId).includes(qt.nodeId);
    }
    return false;
  });
}
export function questionCount(key, subjectId) {
  return questionsForTargetKey(key, subjectId).length;
}
export function keywordLabelsForChoices(subjectId) {
  const out = [];
  for (const seg of SEGMENTS) {
    for (const id of seg.nodes || []) {
      out.push({ key: `node:${id}`, label: nodeLabel(id), kind: 'node' });
      for (const sp of node(id).learningSplits || []) {
        out.push({ key: `split:${id}:${sp.id}`, label: splitLabel(id, sp.id), kind: 'split' });
      }
    }
  }
  for (const st of allStructuresForSubject(subjectId)) {
    out.push({ key: `${st.kind}:${st.id}`, label: structureLabel(st), kind: st.kind });
  }
  return out;
}
export function allTargetKeysForSubject(subjectId) {
  return keywordLabelsForChoices(subjectId).map(t => t.key);
}
export function targetGroupsForSubject(subjectId) {
  const segments = SEGMENTS.map(seg => ({
    ...seg,
    nodes: (seg.nodes || []).map(id => ({
      id,
      label: nodeLabel(id),
      count: questionCount('node:' + id, subjectId),
      splits: (node(id).learningSplits || []).map(sp => ({
        key: `split:${id}:${sp.id}`,
        label: splitLabel(id, sp.id),
        count: questionCount(`split:${id}:${sp.id}`, subjectId)
      }))
    }))
  }));
  const structures = allStructuresForSubject(subjectId).map(st => ({
    key: `${st.kind}:${st.id}`,
    label: structureLabel(st),
    count: questionCount(`${st.kind}:${st.id}`, subjectId),
    kind: st.kind,
    example: !!st.example
  }));
  return {
    segments,
    chains: structures.filter(x => x.kind === 'chain'),
    loops: structures.filter(x => x.kind === 'loop')
  };
}
export function validTargetKey(key, subjectId, learningOnly = true) {
  const t = parseTargetKey(key);
  if (!t) return false;
  if (t.kind === 'node' || t.kind === 'split') return true;
  if (!subjectId) return false;
  const st = structureById(t.structureId, subjectId);
  return !!st && st.kind === t.kind;
}

export function getSample(sampleId) {
  const list = samplesData.samples || [];
  return list.find(s => s.id === sampleId) || list[0] || null;
}
export function samplePair(sample) {
  if (!sample?.pairId) return [];
  return (samplesData.samples || []).filter(s => s.pairId === sample.pairId);
}
export function getResult(subjectId) { return resultStore().subjects?.[subjectId] || null; }
export function setResult(subjectId, result) {
  const s = resultStore();
  if (!s.subjects) s.subjects = {};
  s.subjects[subjectId] = result;
  writeJson(STORE_FILES.results, s);
  return result;
}

export function addUpload(item) {
  const s = uploadStore();
  s.items.push(item);
  writeJson(STORE_FILES.uploads, s);
  return item;
}
export function addQuestion(item) {
  const s = questionStore();
  s.items.push(item);
  writeJson(STORE_FILES.questions, s);
  return item;
}
export function updateQuestion(id, patch) {
  const s = questionStore();
  const idx = s.items.findIndex(q => q.id === id);
  if (idx < 0) throw new Error('题目不存在');
  s.items[idx] = { ...s.items[idx], ...patch, id, updatedAt: Date.now() };
  writeJson(STORE_FILES.questions, s);
  return s.items[idx];
}
export function addStructure(item) {
  const s = structureStore();
  s.items.push(item);
  writeJson(STORE_FILES.structures, s);
  return item;
}
export function updateStructure(id, patch) {
  const s = structureStore();
  const idx = s.items.findIndex(x => x.id === id);
  if (idx < 0) throw new Error('结构不存在');
  s.items[idx] = { ...s.items[idx], ...patch, id, updatedAt: Date.now() };
  writeJson(STORE_FILES.structures, s);
  return s.items[idx];
}

export function uploadsFor(scope, opts = {}) {
  return uploadStore().items.filter(u => {
    if (u.scope !== scope) return false;
    if (opts.subjectId && u.subjectId !== opts.subjectId) return false;
    if (opts.targetKey && u.targetKey !== opts.targetKey) return false;
    return true;
  });
}
