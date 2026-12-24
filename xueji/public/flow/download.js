import { fetchReportBundle, loadTest, markDownload, createShare } from './api.js';
import { downloadBlob, esc, modal, toast } from './ui.js';

// 微信内置浏览器常拦截文件下载：提供复制链接到系统浏览器的通道
const IS_WECHAT = /MicroMessenger/i.test(navigator.userAgent || '');
async function copyText(text) {
  try { await navigator.clipboard.writeText(text); return true; }
  catch {
    const ta = document.createElement('textarea');
    ta.value = text; ta.style.cssText = 'position:fixed;opacity:0';
    document.body.appendChild(ta); ta.select();
    let ok = false;
    try { ok = document.execCommand('copy'); } catch { ok = false; }
    ta.remove(); return ok;
  }
}
function copyLinkBlock(kind, journey) {
  const wrap = document.createElement('div');
  wrap.className = 'm3-note';
  wrap.innerHTML = `<b>下载没反应？复制下载链接，到浏览器里打开</b>
    <p class="m3-mini">${IS_WECHAT ? '检测到你正在微信内打开，微信常常拦截文件下载。' : '如果点击上面按钮没有弹出文件，'}可以复制下面的链接，粘贴到手机自带浏览器或电脑浏览器（如 Chrome、Edge、Safari）的地址栏打开，即可直接下载。链接里只有识别码，不含姓名。</p>
    <div class="row" style="margin-top:8px"><button class="btn grow" data-copylink>复制下载链接</button></div>
    <p class="m3-mini" data-copytip hidden>已复制。打开浏览器 → 粘贴到地址栏 → 前往，就会开始下载。</p>`;
  const btn = wrap.querySelector('[data-copylink]');
  btn.disabled = true; btn.textContent = '正在准备链接…';
  reportBundleSafe(journey).then(({ reportId }) => {
    if (!reportId) { btn.textContent = '暂无识别码，无法生成链接'; return; }
    const url = location.origin + '/api/report/' + kind + '?reportId=' + encodeURIComponent(reportId);
    btn.disabled = false; btn.textContent = '复制下载链接';
    btn.addEventListener('click', async () => {
      const ok = await copyText(url);
      wrap.querySelector('[data-copytip]').hidden = !ok;
      toast(ok ? '链接已复制，去浏览器粘贴打开即可下载' : '复制失败，请长按下方链接手动复制');
      if (!ok) {
        let p = wrap.querySelector('[data-copyurl]');
        if (!p) { p = document.createElement('p'); p.className = 'm3-mini'; p.dataset.copyurl = '1'; p.style.wordBreak = 'break-all'; wrap.appendChild(p); }
        p.textContent = url;
      }
    });
  });
  return wrap;
}
// 家长分享：先说明不含答题/分数/质量分析，确认后生成 24h 二维码
function shareBlock() {
  const wrap = document.createElement('div');
  wrap.className = 'm3-note';
  wrap.innerHTML = `<b>想把这次情况分享给家长吗？</b>
    <p class="m3-mini">家长看到的是一份通俗的「家长速览」：只有各环节的说明和建议，<b>不会显示你的具体答题情况、具体分数及数据质量分析</b>。是否分享完全由你决定。</p>
    <div class="row" style="margin-top:8px"><button class="btn grow" data-share>生成家长分享二维码</button></div>`;
  wrap.querySelector('[data-share]').addEventListener('click', async e => {
    const b = e.currentTarget;
    b.disabled = true;
    try {
      const d = await createShare();
      const expires = new Date(d.expiresAt).toLocaleString('zh-CN');
      const m = modal(`
        <h2>家长分享二维码</h2>
        <p>让家长用微信扫下面的二维码，或在浏览器打开分享链接。</p>
        <div style="text-align:center;margin:12px 0"><img src="/api/share-qr?token=${esc(d.token)}" alt="家长分享二维码" style="width:220px;height:220px;background:#fff;border-radius:10px;padding:6px"></div>
        <p class="m3-mini" style="word-break:break-all">${esc(d.url)}</p>
        <div class="row" style="margin-top:10px">
          <button class="btn grow" id="copyShare">复制分享链接</button>
          <button class="btn ghost" id="closeShare">关闭</button>
        </div>
        <p class="m3-mini">该二维码 <b>24 小时内有效</b>（至 ${esc(expires)}）。过期后页面只保留识别码和我们的联系方式，便于你联系我们手动查询。再次点击分享按钮会刷新有效期。家长页不含具体答题情况、具体分数及数据质量分析。</p>`);
      m.querySelector('#copyShare').addEventListener('click', async () => {
        toast(await copyText(d.url) ? '分享链接已复制' : '复制失败，请长按上方链接手动复制');
      });
      m.querySelector('#closeShare').addEventListener('click', () => m.remove());
    } catch (err) { toast(err.message); }
    b.disabled = false;
  });
  return wrap;
}

function csvCell(v) { return `"${String(v ?? '').replace(/"/g, '""')}"`; }

// 需求⑥：用户原话，逐字保留，不改写
const AI_HINT_TITLE = '想看看AI对你的分析结果吗？';
const AI_HINT_BODY = '该报告不含你的个人隐私，因此可以直接导出内容后使用AI（豆包、千问等）分析，注意只说具体年级，不说姓名等个人信息。';
function aiHintHTML(short) {
  return `<div class="m3-note ai-hint"><b>${AI_HINT_TITLE}</b>
    <p>${short ? '这份作答表同样不含个人隐私，可以直接导出后用AI（豆包、千问等）帮你看。' : AI_HINT_BODY}</p>
    <p class="m3-mini">注意只说具体年级，不说姓名、学校等个人信息。文件里的测试代号与识别码是伪匿名编号，不是个人信息。</p></div>`;
}
// 识别码只在下载内容与管理端出现；取不到时不阻断下载
async function reportBundleSafe(journey) {
  if (journey?.readonly) return { reportId: journey.reportId || '', analysisFeedback: null };
  try { return await fetchReportBundle(); } catch { return { reportId: journey?.reportId || '', analysisFeedback: null }; }
}

export async function downloadTestDetail(journey) {
  let data = journey.readonly ? (journey.testDetail || null) : null;
  if (!data) { try { data = await loadTest(); } catch { data = journey.testDetail || { items: [], answers: {}, timing: {} }; } }
  const { reportId } = await reportBundleSafe(journey);
  const header = ['题号', '题型', '节点/维度', '题干', '你的选择', '选项文本', '单题用时（秒）'];
  const cat = { phenomenon: '现象题', general: '通用能力', scenario: '情境题', attention: '阅读检查', reference: '情境对照' };
  const rows = (data.items || []).map(it => {
    const a = data.answers?.[it.id] || '';
    const o = (it.options || []).find(x => x.key === a);
    const ms = data.timing?.[it.id]?.activeMs;
    return [it.id, cat[it.category] || it.category, it.nodeId || it.dim || '', it.stem, a, o?.text || '未答', ms ? (ms / 1000).toFixed(1) : ''];
  });
  const meta = [
    ['测试代号', journey.code], ['识别码', reportId], ['测试名称', journey.form?.name || ''],
    ['提交时间', journey.submittedAt ? new Date(journey.submittedAt).toLocaleString() : ''],
    ['作答情况', `${journey.result?.counts?.answered || 0} / ${journey.result?.counts?.total || 0}`],
    ['系统质量提示', (journey.result?.quality?.flags || []).join(' / ')],
    [], ['说明', '这是本次测试的原始作答详情，不含诊断结论。'],
    []
  ];
  const body = [...meta.map(r => r.map(csvCell).join(',')), header.map(csvCell).join(','), ...rows.map(r => r.map(csvCell).join(','))].join('\r\n');
  downloadBlob(`学迹_测试详情_${journey.code}.csv`, '\ufeff' + body, 'text/csv;charset=utf-8');
}

export async function downloadAnalysis(journey) {
  const { reportId, analysisFeedback } = await reportBundleSafe(journey);
  let td = journey.testDetail || null;
  if (!td && !journey.readonly) { try { td = await loadTest(); } catch { td = null; } }
  const answers = td ? (td.items || []).map(it => {
    const a = td.answers?.[it.id] || null;
    const o = (it.options || []).find(x => x.key === a);
    return {
      id: it.id, category: it.category, nodeId: it.nodeId || '', stem: it.stem,
      answer: a, answerText: o?.text || '',
      options: (it.options || []).map(x => ({ key: x.key, text: x.text })),
      activeMs: td.timing?.[it.id]?.activeMs ?? null
    };
  }) : [];
  const payload = {
    exportedAt: new Date().toISOString(),
    code: journey.code,
    reportId,
    form: journey.form,
    submittedAt: journey.submittedAt,
    answers,
    result: journey.result,
    analysisFeedback,
    feedbacks: journey.feedbacks,
    downloads: journey.downloads,
    note: '这是学习状态线索整理，不是诊断、排名或选拔。',
    scoreCaliber: '节点判级以 result.nodeEffective（专属分，无专属题时回落合成分）为准；result.nodeScores 为合成分，可能被相邻节点题连带拉低；result.nodeDiluted 标记被连带的节点。answers 为逐题原始作答（含题干、所选选项全文与单题用时），供人工或AI核对判断依据，避免只看分数误判。',
    aiHint: AI_HINT_BODY
  };
  downloadBlob(`学迹_测评分析_${journey.code}.json`, JSON.stringify(payload, null, 2), 'application/json;charset=utf-8');
}

export function renderTestDownload(root, journey, onDone) {
  root.innerHTML = `
    <div class="flow-head">
      <div><div class="step-kicker">AFTER TEST / 数据去向</div><h1>那要不要带走这页测试详情？</h1>
      <p>你选择了先不看测评分析。你仍然可以下载本次测试的原始作答表；它只有你的测试代号，不包含姓名。</p></div>
    </div>
    <section class="card">
      <h2>下载当前测试详情表格</h2>
      <div class="muted">内容包括：每道题的作答、选项、单题用时和系统质量提示。不会自动上传到别处。</div>
      <div class="row" style="margin-top:18px">
        <button class="btn gold grow" id="dlYes">下载表格</button>
        <button class="btn ghost grow" id="dlNo">暂不下载</button>
      </div>
      <div class="hint">下载后本次流程就结束了；你随时可以关闭页面。</div>
      ${aiHintHTML(true)}
    </section>`;
  root.querySelector('.card').appendChild(copyLinkBlock('detail', journey));
  let busy = false;
  async function finish(value) {
    if (busy) return; busy = true;
    try {
      if (value) { await downloadTestDetail(journey); await markDownload('detail', true); }
      else await markDownload('detail', false);
      onDone();
    } catch (e) { busy = false; toast(e.message); }
  }
  root.querySelector('#dlYes').addEventListener('click', () => finish(true));
  root.querySelector('#dlNo').addEventListener('click', () => finish(false));
}

export function renderAnalysisDownload(root, journey, onDone) {
  root.innerHTML = `
    <div class="flow-head">
      <div><div class="step-kicker">FINAL / 数据去向</div><h1>要把这次测试数据和分析结果带走吗？</h1>
      <p>下载文件只包含测试代号、作答、节点线索、质量提示和本次反馈；不包含姓名、学校或联系方式。</p></div>
    </div>
    <section class="card">
      <h2>下载测试数据及分析结果</h2>
      <div class="muted">JSON 文件适合留档或给老师做进一步讨论；它不是一个诊断报告。文件里的测试代号与识别码是伪匿名编号，不是个人信息。</div>
      <div class="row" style="margin-top:18px">
        <button class="btn gold grow" id="dlYes">下载分析文件</button>
        <button class="btn ghost grow" id="dlNo">暂不下载</button>
      </div>
      <div class="hint">无论是否下载，都只记录你的选择，不会自动发送给任何人。</div>
      ${aiHintHTML(false)}
    </section>`;
  const card = root.querySelector('.card');
  card.appendChild(copyLinkBlock('analysis', journey));
  card.appendChild(shareBlock());
  let busy = false;
  async function finish(value) {
    if (busy) return; busy = true;
    try {
      if (value) { await downloadAnalysis(journey); await markDownload('analysis', true); }
      else await markDownload('analysis', false);
      onDone();
    } catch (e) { busy = false; toast(e.message); }
  }
  root.querySelector('#dlYes').addEventListener('click', () => finish(true));
  root.querySelector('#dlNo').addEventListener('click', () => finish(false));
}

export function endHTML(kind = 'done') {
  const copy = kind === 'declined'
    ? { k: 'THANK YOU', h: '这次先到这里。', p: '你没有进入测试，也没有关系。愿意看见自己，本来就是一件可以慢慢来的事。' }
    : { k: 'THANK YOU', h: '谢谢你走到这里。', p: '这份结果只是一次学习状态的线索整理，不是诊断，也不是对你的定义。需要的时候，把它当作一次和自己对话的入口。' };
  return `<section class="card end-card"><div class="end-mark">✦</div><div class="step-kicker">${copy.k}</div><h1>${copy.h}</h1><p>${copy.p}</p><div class="row" style="justify-content:center;margin-top:22px"><a class="btn" href="/">回到入口</a></div></section>`;
}
