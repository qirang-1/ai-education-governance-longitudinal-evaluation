import { api } from './api.js';
import { $, $$, esc, fmt, modal, toast, CAT } from './ui.js';

const S = {
  loaded: false, bank: null, forms: [], tab: 'bank',
  filter: 'all', q: '', selected: new Set(), formId: '', formName: '', formDesc: '',
  page: 0, pageSize: 40
};
const NODE_NAMES = {};
const DIM_NAMES = [];

function ensureLoaded() {
  if (S.loaded) return;
  S.loaded = true;
  load();
}
async function load() {
  try {
    const d = await api('/api/admin/questions');
    S.bank = d.bank; S.forms = d.forms || [];
    (S.bank.nodes || []).forEach(n => NODE_NAMES[n.id] = n.name);
    (S.bank.dims || []).forEach(x => DIM_NAMES.push(x.id));
    const active = S.forms.find(f => f.open);
    if (!S.formId) {
      S.formId = active?.id || '';
      S.formName = active?.name || '学习节点测评 · 基础版';
      S.formDesc = active?.desc || '14 个节点 + 通用能力 + 注意力检查。约 15 分钟。';
      S.selected = new Set(active?.itemIds || S.bank.demoIds || []);
    }
    renderSection();
  } catch (e) { toast(e.message); }
}

function pageHTML() {
  return `
    <div class="page-head"><div><div class="kicker">QUESTION MANAGEMENT</div><h1>题目管理</h1><p>从题库选题发布为测试，编辑题干/选项，也可以新增题目。访客只会看到“已发布”的那份测试。</p></div></div>
    <div class="tabs2">
      <button data-qt="bank" class="${S.tab === 'bank' ? 'on' : ''}">题库选择与发布</button>
      <button data-qt="forms" class="${S.tab === 'forms' ? 'on' : ''}">已发布测试</button>
      <button data-qt="add" class="${S.tab === 'add' ? 'on' : ''}">新增题目</button>
    </div>
    <div id="qbody">${bodyHTML()}</div>`;
}

function bodyHTML() {
  if (S.tab === 'forms') return formsHTML();
  if (S.tab === 'add') return addHTML();
  return bankHTML();
}

function bankHTML() {
  const list = filtered();
  const pages = Math.max(1, Math.ceil(list.length / S.pageSize));
  S.page = Math.min(S.page, pages - 1);
  const view = list.slice(S.page * S.pageSize, S.page * S.pageSize + S.pageSize);
  const total = S.bank?.items?.length || 0;
  return `
    <section class="card">
      <div class="row"><div class="grow"><h2 style="margin:0">发布设置</h2><div class="muted">选中题目后，保存并发布；访客进入测试时只会拿到这一份。</div></div><span class="pill green">已选 ${S.selected.size} 题</span></div>
      <div class="form-grid" style="margin-top:10px">
        <div class="field"><label>测试名称</label><input class="input" id="formName" value="${esc(S.formName)}" maxlength="80"></div>
        <div class="field"><label>测试说明</label><input class="input" id="formDesc" value="${esc(S.formDesc)}" maxlength="300"></div>
      </div>
      <div class="row" style="margin-top:10px">
        <button class="btn primary" id="savePublish">保存并发布</button>
        <button class="btn" id="saveDraft">保存为草稿</button>
        ${S.formId ? `<span class="pill">当前编辑：${esc(S.formId)}</span>` : '<span class="pill amber">新测试</span>'}
      </div>
    </section>
    <section class="card">
      <div class="row"><div class="grow"><h2 style="margin:0">题库</h2><div class="muted">共 ${total} 题；当前筛选 ${list.length} 题。点题干右侧“编辑”可修改。</div></div>
        <button class="btn small" id="selectVisible">选中当前筛选</button><button class="btn small" id="clearSel">清空选择</button><button class="btn small" id="pickDemo">用演示 71</button></div>
      <div class="toolbar">
        <input class="input" id="qsearch" placeholder="搜题号 / 题干" value="${esc(S.q)}">
        <div class="filters">${[['all','全部'],...Object.entries(CAT)].map(([k,n])=>`<button class="chip ${S.filter===k?'on':''}" data-filter="${k}">${n}</button>`).join('')}</div>
      </div>
      <div class="qtable">
        ${view.map(it => `<div class="qrow">
          <input type="checkbox" data-item="${it.id}" ${S.selected.has(it.id) ? 'checked' : ''}>
          <div class="qt"><b>${esc(it.stem)}</b><div class="meta"><span>${esc(it.id)}</span><span>${esc(CAT[it.category] || it.category)}</span><span>${esc(it.nodeId ? it.nodeId + ' ' + (it.nodeName || NODE_NAMES[it.nodeId] || '') : it.dim || '')}</span>${it.scoreable ? '' : '<span class="pill">不计分</span>'}</div></div>
          <div class="acts"><button class="btn small" data-edit="${it.id}">编辑</button></div>
        </div>`).join('') || '<div class="muted" style="padding:16px">没有匹配的题目。</div>'}
      </div>
      <div class="row" style="justify-content:center;margin-top:10px">
        <button class="btn small" id="prevPage" ${S.page===0?'disabled':''}>上一页</button>
        <span class="muted">${S.page + 1} / ${pages}</span>
        <button class="btn small" id="nextPage" ${S.page>=pages-1?'disabled':''}>下一页</button>
      </div>
    </section>`;
}

function formsHTML() {
  return `<section class="card"><div class="row"><div class="grow"><h2 style="margin:0">测试列表</h2><div class="muted">同一时间只有一份测试处于“已发布”状态；已收集的作答不受影响。</div></div></div>
    ${S.forms.length ? S.forms.map(f => `<div class="row" style="border-bottom:1px solid #eee6d7;padding:12px 0"><div class="grow"><b>${esc(f.name)}</b><div class="muted">${f.itemIds?.length || 0} 题 · ${esc(f.desc || '')}</div></div><span class="pill ${f.open ? 'green' : ''}">${f.open ? '已发布' : '草稿/已下线'}</span><button class="btn small" data-loadform="${f.id}">载入编辑</button><button class="btn small" data-toggleform="${f.id}" data-open="${f.open ? '0' : '1'}">${f.open ? '下线' : '发布'}</button></div>`).join('') : '<div class="muted" style="padding:14px">还没有测试。</div>'}
  </section>`;
}

function addHTML() {
  return `<section class="card"><div class="row"><div class="grow"><h2 style="margin:0">新增题目</h2><div class="muted">新增后会进入题库；需要在“题库选择与发布”里勾选并重新发布，访客才会看到。</div></div></div><div id="newQuestion"></div></section>`;
}

function filtered() {
  let arr = S.bank?.items || [];
  if (S.filter !== 'all') arr = arr.filter(it => it.category === S.filter);
  const q = S.q.trim().toLowerCase();
  if (q) arr = arr.filter(it => `${it.id} ${it.stem}`.toLowerCase().includes(q));
  return arr;
}

function renderSection() {
  const root = $('#questionsRoot');
  if (!root) return;
  root.innerHTML = pageHTML();
  $$('[data-qt]', root).forEach(b => b.addEventListener('click', () => { S.tab = b.dataset.qt; renderSection(); }));
  if (S.tab === 'bank') bindBank(root);
  else if (S.tab === 'forms') bindForms(root);
  else bindAdd(root);
}

function bindBank(root) {
  root.querySelector('#savePublish')?.addEventListener('click', () => saveForm(true));
  root.querySelector('#saveDraft')?.addEventListener('click', () => saveForm(false));
  root.querySelector('#pickDemo')?.addEventListener('click', () => { S.selected = new Set(S.bank.demoIds || []); renderSection(); });
  root.querySelector('#clearSel')?.addEventListener('click', () => { S.selected.clear(); renderSection(); });
  root.querySelector('#selectVisible')?.addEventListener('click', () => { filtered().forEach(it => S.selected.add(it.id)); renderSection(); });
  root.querySelector('#prevPage')?.addEventListener('click', () => { S.page = Math.max(0, S.page - 1); renderSection(); });
  root.querySelector('#nextPage')?.addEventListener('click', () => { S.page++; renderSection(); });
  root.querySelector('#qsearch')?.addEventListener('input', e => {
    S.q = e.target.value; S.page = 0; clearTimeout(bindBank.t);
    bindBank.t = setTimeout(() => { renderSection(); const el = document.querySelector('#qsearch'); if (el) { el.focus(); el.setSelectionRange(el.value.length, el.value.length); } }, 260);
  });
  $$('[data-filter]', root).forEach(b => b.addEventListener('click', () => { S.filter = b.dataset.filter; S.page = 0; renderSection(); }));
  $$('[data-item]', root).forEach(el => el.addEventListener('change', () => {
    if (el.checked) S.selected.add(el.dataset.item); else S.selected.delete(el.dataset.item);
    renderSection();
  }));
  $$('[data-edit]', root).forEach(b => b.addEventListener('click', () => editQuestion(b.dataset.edit)));
}

async function saveForm(open) {
  const name = document.querySelector('#formName')?.value.trim() || '';
  const desc = document.querySelector('#formDesc')?.value.trim() || '';
  if (!name) return toast('请填写测试名称');
  if (!S.selected.size) return toast('至少选择 1 道题');
  try {
    const d = await api('/api/admin/form/save', { method: 'POST', body: { id: S.formId, name, desc, itemIds: [...S.selected], open } });
    S.formId = d.form?.id || S.formId; S.formName = name; S.formDesc = desc;
    toast(open ? '测试已发布，访客现在可以进入' : '已保存为草稿');
    await reload();
  } catch (e) { toast(e.message); }
}

async function reload() {
  try {
    const d = await api('/api/admin/questions');
    S.bank = d.bank; S.forms = d.forms || [];
    const active = S.forms.find(f => f.open);
    if (!S.formId && active) S.formId = active.id;
    renderSection();
  } catch (e) { toast(e.message); }
}

function bindForms(root) {
  $$('[data-loadform]', root).forEach(b => b.addEventListener('click', () => {
    const f = S.forms.find(x => x.id === b.dataset.loadform); if (!f) return;
    S.formId = f.id; S.formName = f.name; S.formDesc = f.desc || ''; S.selected = new Set(f.itemIds || []); S.tab = 'bank'; renderSection();
  }));
  $$('[data-toggleform]', root).forEach(b => b.addEventListener('click', async () => {
    b.disabled = true;
    try {
      await api('/api/admin/form/toggle', { method: 'POST', body: { id: b.dataset.toggleform, open: b.dataset.open === '1' } });
      await reload(); toast(b.dataset.open === '1' ? '已发布' : '已下线');
    } catch (e) { b.disabled = false; toast(e.message); }
  }));
}

function bindAdd(root) {
  const host = root.querySelector('#newQuestion');
  host.innerHTML = editorHTML(null, 'new');
  bindEditor(host, null, async () => {
    await reload();
    S.tab = 'bank';
    renderSection();
    toast('题目已新增，记得勾选并重新发布测试');
  });
}

function editorHTML(item, prefix) {
  const isNew = !item;
  const cat = item?.category || 'phenomenon';
  const opts = item?.options?.length ? item.options : [
    { key: 'A', text: '', score: 4 }, { key: 'B', text: '', score: 3 },
    { key: 'C', text: '', score: 2 }, { key: 'D', text: '', score: 1 }, { key: 'E', text: '', score: 0 }
  ];
  return `<div class="form-grid">
    <div class="field"><label>题型</label><select class="input" id="${prefix}Cat">
      ${Object.entries(CAT).map(([k,n]) => `<option value="${k}" ${cat===k?'selected':''}>${n}</option>`).join('')}
    </select></div>
    <div class="field"><label>对应节点（现象题 / 节点对照）</label><select class="input" id="${prefix}Node">
      ${(S.bank.nodes || []).map(n => `<option value="${n.id}" ${item?.nodeId===n.id?'selected':''}>${n.id} ${esc(n.name)}</option>`).join('')}
    </select></div>
    <div class="field"><label>对应维度（通用能力）</label><select class="input" id="${prefix}Dim">
      ${(S.bank.dims || []).map(d => `<option value="${esc(d.id)}" ${item?.dim===d.id?'selected':''}>${esc(d.id)}</option>`).join('')}
    </select></div>
    <div class="field full"><label>题干</label><textarea id="${prefix}Stem" rows="3">${esc(item?.stem || '')}</textarea></div>
    <div class="field full"><label>选项与分数</label>
      <div id="${prefix}Opts">${opts.map((o,i) => `<div class="opt-edit"><span class="key">${String.fromCharCode(65+i)}</span><input class="input" data-opt-text="${i}" placeholder="选项文字" value="${esc(o.text || '')}"><input class="input" data-opt-score="${i}" type="number" min="0" max="10" step="0.5" value="${o.score ?? 0}" title="分数越高表示越通畅"></div>`).join('')}</div>
      <div class="hint">分数只用于自动归一化；反向题请把高分放在更健康的方向。</div>
    </div>
    <div class="field full" id="${prefix}CorrectWrap"><label>注意力正确选项（仅注意力题）</label><input class="input" id="${prefix}Correct" maxlength="1" placeholder="A" value="${esc(item?.correct || '')}"></div>
    <div class="full row" style="justify-content:flex-end;margin-top:4px">
      <button class="btn primary" id="${prefix}Save">${isNew ? '新增题目' : '保存修改'}</button>
      ${isNew ? '' : `<button class="btn" id="${prefix}Cancel">取消</button>`}
    </div>
  </div>`;
}

function bindEditor(host, item, onSaved) {
  const prefix = item ? 'edit' : 'new';
  host.querySelector(`#${prefix}Cancel`)?.addEventListener('click', () => host.closest('.modal')?.remove());
  host.querySelector(`#${prefix}Save`)?.addEventListener('click', async e => {
    const btn = e.currentTarget; btn.disabled = true;
    const cat = host.querySelector(`#${prefix}Cat`).value;
    const nodeId = host.querySelector(`#${prefix}Node`).value;
    const dim = host.querySelector(`#${prefix}Dim`).value;
    const stem = host.querySelector(`#${prefix}Stem`).value.trim();
    const options = [...host.querySelectorAll(`[data-opt-text]`)].map((el, i) => ({
      text: el.value.trim(), score: Number(host.querySelector(`[data-opt-score="${i}"]`)?.value) || 0
    })).filter(o => o.text);
    if (stem.length < 4) { btn.disabled = false; return toast('题干至少 4 个字'); }
    if (options.length < 2) { btn.disabled = false; return toast('至少填写 2 个选项'); }
    try {
      await api('/api/admin/question/save', { method: 'POST', body: {
        id: item?.id || undefined, category: cat, nodeId, dim, stem, options,
        correct: host.querySelector(`#${prefix}Correct`)?.value.trim().toUpperCase() || undefined
      } });
      host.closest('.modal')?.remove();
      await onSaved();
    } catch (err) { btn.disabled = false; toast(err.message); }
  });
}

function editQuestion(id) {
  const it = (S.bank?.items || []).find(x => x.id === id);
  if (!it) return;
  const m = modal(`<h2>编辑题目</h2><div class="muted" style="margin-bottom:8px">${esc(it.id)} · 保存后会同步到题库；已收集的作答不追溯改分。</div><div id="editHost"></div>`);
  const host = m.querySelector('#editHost');
  host.innerHTML = editorHTML(it, 'edit');
  bindEditor(host, it, async () => {
    await reload();
    toast('题目已保存');
  });
}

export function mountQuestions(root) {
  ensureLoaded();
  if (S.bank) renderSection();
  root.innerHTML = '<div id="questionsRoot"><div class="card"><div class="muted">正在加载题库…</div></div></div>';
  if (S.bank) renderSection();
}

