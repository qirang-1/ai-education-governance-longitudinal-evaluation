import { loadTest, saveAnswer, submitTest } from './api.js';
import { esc, fmtMin, modal, toast } from './ui.js';

const CAT = { phenomenon: '现象题', general: '通用能力', scenario: '情境题', attention: '阅读检查', reference: '情境对照' };

export async function renderModule2(root, onDone) {
  let data;
  try { data = await loadTest(); } catch (e) { root.innerHTML = `<section class="card"><h2>测试暂时无法加载</h2><p class="muted">${esc(e.message)}</p></section>`; return; }
  const items = data.items || [];
  if (!items.length) { root.innerHTML = `<section class="card"><h2>这份测试还没有题目</h2><p class="muted">请联系现场老师。</p></section>`; return; }
  const answers = { ...(data.answers || {}) };
  const timing = { ...(data.timing || {}) };
  let index = items.findIndex(it => !answers[it.id]);
  if (index < 0) index = items.length - 1;
  let shownAt = performance.now();
  let busy = false;

  function riskNote(it) {
    if (it.category === 'attention') return '请按题干要求选择，不用猜测“正确答案”。';
    if (it.category === 'reference') return '不计分；只作为情境线索。';
    if (it.category === 'scenario') return '不计分；只作为情境补充。';
    return '按最近两周的真实情况选择，没有“正确答案”。';
  }

  function render() {
    const q = items[index];
    const done = items.filter(it => answers[it.id]).length;
    const pct = Math.round(done / items.length * 100);
    root.innerHTML = `
      <div class="flow-head">
        <div>
          <div class="step-kicker">MODULE 02 / 测评题</div>
          <h1>${esc(data.form.name)}</h1>
          <p>不是考试，不排名、不诊断。按最近两周的真实情况作答；中途刷新会保留已经选过的答案。</p>
        </div>
        <span class="pill">${done} / ${items.length}</span>
      </div>
      <div class="progress" style="margin-bottom:14px"><i style="width:${pct}%"></i></div>
      <section class="qcard">
        <div class="qmeta"><span>第 ${index + 1} / ${items.length} 题</span><span>${esc(CAT[q.category] || '')}${q.nodeId ? ' · ' + esc(q.nodeId + ' ' + (q.nodeName || '')) : q.dim ? ' · ' + esc(q.dim) : ''}</span></div>
        <div class="qstem">${esc(q.stem)}</div>
        <div class="qhint">${riskNote(q)}</div>
        <div style="margin-top:14px">
          ${(q.options || []).map(o => `<div class="opt ${answers[q.id] === o.key ? 'sel' : ''}" data-opt="${o.key}"><span class="k">${esc(o.key)}</span><span class="t">${esc(o.text)}</span></div>`).join('')}
        </div>
      </section>
      <div class="nav-row">
        <button class="btn" id="prev" ${index === 0 ? 'disabled' : ''}>上一题</button>
        <button class="btn primary" id="next" ${answers[q.id] ? '' : 'disabled'}>${index === items.length - 1 ? '完成测试' : '下一题'}</button>
      </div>
      <div class="hint">已答 ${done} / ${items.length}；提交前会再次确认是否完成测试。</div>`;
    root.querySelectorAll('[data-opt]').forEach(el => el.addEventListener('click', () => choose(el.dataset.opt)));
    root.querySelector('#prev')?.addEventListener('click', () => {
      if (index > 0) { index--; shownAt = performance.now(); render(); }
    });
    root.querySelector('#next')?.addEventListener('click', () => {
      if (!answers[items[index].id]) return toast('先选一个选项');
      if (index >= items.length - 1) openConfirm(); else { index++; shownAt = performance.now(); render(); }
    });
  }

  async function choose(key) {
    if (busy) return;
    const q = items[index];
    if (answers[q.id] === key) return;
    busy = true;
    const activeMs = Math.max(300, Math.round(performance.now() - shownAt));
    answers[q.id] = key;
    timing[q.id] = { activeMs };
    root.querySelectorAll('[data-opt]').forEach(el => el.classList.toggle('sel', el.dataset.opt === key));
    root.querySelector('#next').disabled = false;
    try {
      await saveAnswer(q.id, key, activeMs);
      if (index < items.length - 1) {
        setTimeout(() => { index++; shownAt = performance.now(); render(); busy = false; }, 160);
      } else {
        busy = false;
        render();
      }
    } catch (e) {
      busy = false;
      toast('答案保存失败：' + e.message + '；请再点一次');
    }
  }

  function openConfirm() {
    const missing = items.filter(it => !answers[it.id]).length;
    const m = modal(`
      <h2>是否完成本次测试？</h2>
      <p>已答 <b>${items.length - missing}</b> / ${items.length} 题。${missing ? `<span style="color:#ffd479">还有 ${missing} 题没有作答。</span>` : '所有题目都已作答。'}<br>确认提交后不能再修改答案，也不能回到测试中。</p>
      <div class="row" style="margin-top:16px">
        <button class="btn ghost grow" id="keep">继续作答</button>
        <button class="btn primary grow" id="confirm">确认已完成，提交</button>
      </div>`);
    m.querySelector('#keep').addEventListener('click', () => m.remove());
    m.querySelector('#confirm').addEventListener('click', async () => {
      const btn = m.querySelector('#confirm');
      btn.disabled = true; btn.textContent = '提交中…';
      try {
        await submitTest();
        m.remove();
        onDone();
      } catch (e) {
        btn.disabled = false; btn.textContent = '确认已完成，提交';
        toast(e.message);
      }
    });
  }

  render();
  return { getProgress: () => ({ index, total: items.length, answers }) };
}
