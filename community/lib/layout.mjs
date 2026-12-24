import { content, SUBJECTS, currentStage } from './data.mjs';

export function e(v) {
  return String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}
export function attr(v) { return e(v); }
export function nl2br(v) { return e(v).replace(/\n/g, '<br>'); }
export function badge(text, cls = '') { return `<span class="badge ${cls}">${e(text)}</span>`; }
export function linkButton(href, label, cls = 'btn') { return `<a class="${cls}" href="${attr(href)}">${e(label)}</a>`; }

export function fileCard(file) {
  if (!file) return '';
  const ext = String(file.ext || '').toLowerCase();
  let media = '';
  if (['.png', '.jpg', '.jpeg', '.gif', '.webp', '.bmp'].includes(ext)) {
    media = `<img class="file-preview" src="${attr(file.url)}" alt="${attr(file.name)}" loading="lazy">`;
  } else if (['.mp4', '.webm', '.mov', '.m4v', '.ogv'].includes(ext)) {
    media = `<video class="file-preview" controls preload="metadata" src="${attr(file.url)}"></video>`;
  } else if (['.mp3', '.wav'].includes(ext)) {
    media = `<audio class="file-audio" controls preload="metadata" src="${attr(file.url)}"></audio>`;
  } else {
    media = `<span class="file-kind">${e(file.mime || '文件')}</span>`;
  }
  return `<div class="file-card">
    <div class="file-head"><strong>${e(file.name)}</strong><span>${sizeText(file.size)}</span></div>
    ${media}
    <div class="file-actions">
      <a href="${attr(file.url)}" target="_blank" rel="noopener">打开</a>
      <a href="${attr(file.url)}" download="${attr(file.name)}">下载</a>
    </div>
  </div>`;
}
export function sizeText(n) {
  n = Number(n) || 0;
  if (n < 1024) return n + ' B';
  if (n < 1024 * 1024) return (n / 1024).toFixed(1) + ' KB';
  return (n / 1024 / 1024).toFixed(1) + ' MB';
}

export function uploadItem(u) {
  const linkBody = /^https?:\/\/\S+$/i.test((u.content || '').trim())
    ? `<p class="upload-body"><a href="${attr((u.content || '').trim())}" target="_blank" rel="noopener">${e((u.content || '').trim())}</a></p>`
    : (u.content ? `<p class="upload-body">${nl2br(u.content)}</p>` : '');
  return `<article class="upload-item">
    <div class="upload-top">${badge(u.type || '文件', 'badge-green')}<strong>${e(u.title)}</strong>${badge(u.status || '待审核（演示）', 'badge-warm')}</div>
    <div class="meta">上传者：${e(u.contributor || '共建者')} · ${e(new Date(u.createdAt || Date.now()).toLocaleString('zh-CN'))}</div>
    ${u.need ? `<p class="need">对应学生需求：${e(u.need)}</p>` : ''}
    ${linkBody}
    ${fileCard(u.file)}
    <div class="rights">${e(u.rights || '上传者保留权益；平台仅在本机演示中展示。')}</div>
  </article>`;
}

function railGroup(section, num, title, active, badgeText, body, headHref = '') {
  const head = `<span class="rail-group-title"><span class="rail-num">${num}</span><span>${e(title)}</span></span>`;
  return `<section class="rail-group ${active ? 'is-active' : ''}">
    <div class="rail-group-head">${headHref ? `<a class="rail-group-link" href="${attr(headHref)}">${head}</a>` : head}${badgeText ? badge(badgeText, 'badge-ghost') : ''}</div>
    ${body}
  </section>`;
}

function renderRail({ section, page, subjectId, mode }) {
  const subjects = SUBJECTS.map(s => {
    const on = section === 'learn' && subjectId === s.id;
    return `<a class="rail-link ${on ? 'is-active' : ''}" href="/learn/${e(s.id)}/intro">${e(s.name)}</a>`;
  }).join('');
  const frameworkActive = section === 'framework';
  const overviewActive = section === 'overview';
  const overviewLinks = [
    ['/overview/profile', '节点画像', page === 'profile' || page === 'profile-sample'],
    ['/overview/flow', '框架结构总览', page === 'flow' || page === 'boundary'],
    ['/overview/intro', '节点通用介绍', page === 'intro' || page === 'intro-upload']
  ].map(([href, label, on]) => `<a class="rail-link rail-sub ${on ? 'is-active' : ''}" href="${href}">${e(label)}</a>`).join('');
  const subjectLinks = subjects;
  return `<aside class="rail" aria-label="智育自适应学习区导航">
    <a class="rail-back" href="/home">← 返回五育</a>
    ${railGroup('framework', '01', '框架与用途', frameworkActive, '仅说明', '', '/framework')}
    ${railGroup('overview', '02', '总览', overviewActive, '', overviewLinks)}
    ${railGroup('learn', '03', '具体自适应学习区域', section === 'learn', '待共建', `
      <form class="mode-form" method="get" action="/learn">
        <label for="mode-select">呈现方式</label>
        <div class="mode-line">
          <select id="mode-select" name="mode" data-autosubmit>
            <option value="subject-node" ${mode === 'node-subject' ? '' : 'selected'}>学科-节点呈现</option>
            <option value="node-subject" ${mode === 'node-subject' ? 'selected' : ''}>节点-学科呈现（暂未开放）</option>
          </select>
          <button class="mini-btn" type="submit">切换</button>
        </div>
      </form>
      <div class="subject-list">${subjectLinks}</div>
    `)}
    <div class="rail-foot">${e(content.stage?.current || currentStage())} · 学段切换暂未开放<br>内容由共建者按节点补充</div>
  </aside>`;
}

function workspaceShell({ section, page, subjectId, mode, crumb, title, kicker, description, main, extraHead = '', actions = '', notice = '', error = '' }) {
  const crumbs = (crumb || []).map((c, i) => i === (crumb || []).length - 1 ? `<span>${e(c)}</span>` : `<span>${e(c)}</span><span class="crumb-sep">/</span>`).join('');
  return `<!doctype html>
<html lang="zh-CN">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<link rel="icon" href="data:,">
<title>${e(title)}｜${e(content.site.name)}</title>
<link rel="stylesheet" href="/assets/style.css">
<script src="/assets/enhance.js" defer></script>
</head>
<body class="workspace-body">
<header class="topbar">
  <a class="brand" href="/home"><span class="brand-mark">五</span><span>${e(content.site.name)}</span></a>
  <span class="demo-tag">${e(content.site.tag)}</span>
  <nav class="crumbs" aria-label="面包屑">${crumbs}</nav>
</header>
<div class="workspace">
  ${renderRail({ section, page, subjectId, mode })}
  <main class="main" id="main">
    <header class="page-head">
      <div>
        ${kicker ? `<div class="kicker">${kicker}</div>` : ''}
        <h1>${e(title)}</h1>
        ${description ? `<p class="lede">${description}</p>` : ''}
      </div>
      ${actions ? `<div class="head-actions">${actions}</div>` : ''}
    </header>
    ${notice ? `<div class="flash flash-ok" role="status">${e(notice)}</div>` : ''}
    ${error ? `<div class="flash flash-bad" role="alert">${e(error)}</div>` : ''}
    ${extraHead}
    ${main}
  </main>
</div>
<footer class="site-foot">${e(content.site.footer)}</footer>
</body>
</html>`;
}

export function workspacePage(ctx) { return workspaceShell(ctx); }

export function homePage(ctx) {
  return `<!doctype html>
<html lang="zh-CN">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<link rel="icon" href="data:,">
<title>${e(content.site.title)}</title>
<link rel="stylesheet" href="/assets/style.css">
<script src="/assets/enhance.js" defer></script>
</head>
<body class="home-body">
<header class="topbar home-topbar">
  <a class="brand" href="/home"><span class="brand-mark">五</span><span>${e(content.site.name)}</span></a>
  <span class="demo-tag">${e(content.site.tag)}</span>
  <span class="top-note">五育大纲层</span>
</header>
<main class="home">
  <header class="home-head">
    <div class="kicker">五育大纲</div>
    <h1>五育</h1>
    <p>${e(content.home.lead)}</p>
  </header>
  <section class="five-grid" aria-label="五育入口">
    ${content.home.five.map(w => w.active
      ? `<a class="five-card is-active" href="/framework" aria-label="进入智育自适应学习区">
          <div class="five-char">${e(w.char)}</div>
          <div class="five-name">${e(w.name)}</div>
          <div class="five-flag">${badge('本期共建 · 点击进入', 'badge-green')}</div>
          <div class="five-quotes">${w.quotes.map(q => `<p>${e(q)}</p>`).join('')}</div>
          <div class="five-cta">进入自适应学习区 →</div>
        </a>`
      : `<article class="five-card is-off">
          <div class="five-char">${e(w.char)}</div>
          <div class="five-name">${e(w.name)}</div>
          <div class="five-flag">${badge('暂不展开', 'badge-ghost')}</div>
          <div class="five-quotes">${w.quotes.map(q => `<p>${e(q)}</p>`).join('')}</div>
        </article>`).join('')}
  </section>
  <p class="home-source">五育定义采用官方原文节选。出处：${e(content.home.source?.doc || '')}（${e(content.home.source?.publisher || '')}）。${content.home.source?.url ? `<a href="${attr(content.home.source.url)}" target="_blank" rel="noopener">查看原文</a>` : ''}</p>
</main>
<footer class="site-foot home-foot">${e(content.site.footer)}</footer>
</body>
</html>`;
}

export function entryPage() {
  const assess = content.site.assessmentUrl || '/';
  return `<!doctype html>
<html lang="zh-CN">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<link rel="icon" href="data:,">
<title>选择进入方式｜${e(content.site.name)}</title>
<link rel="stylesheet" href="/assets/style.css">
<style>.entry-grid{grid-template-columns:repeat(2,minmax(0,1fr))}@media(max-width:640px){.entry-grid{grid-template-columns:1fr}}</style>
</head>
<body class="home-body">
<header class="topbar home-topbar">
  <a class="brand" href="/"><span class="brand-mark">五</span><span>${e(content.site.name)}</span></a>
  <span class="demo-tag">${e(content.site.tag)}</span>
  <span class="top-note">入口选择</span>
</header>
<main class="home">
  <header class="home-head">
    <div class="kicker">入口选择</div>
    <h1>选择进入方式</h1>
    <p>两个入口相互独立：原测评工具样品继续在原端口运行，不受新界面影响；新界面为五育·智育共建演示。</p>
  </header>
  <section class="five-grid entry-grid" aria-label="入口选择">
    <a class="five-card is-active" href="${attr(assess)}" aria-label="进入原测评界面">
      <div class="five-char">原</div>
      <div class="five-name">原测评界面</div>
      <div class="five-flag">${badge('工具样品 · 原端口', 'badge-green')}</div>
      <div class="five-quotes"><p>通用学习过程卡点测评（69题）</p><p>作答、分析报告与家长分享均在原界面完成</p></div>
      <div class="five-cta">进入原测评界面 →</div>
    </a>
    <a class="five-card is-active" href="/home" aria-label="进入新界面">
      <div class="five-char">新</div>
      <div class="five-name">新界面</div>
      <div class="five-flag">${badge('本期共建演示', 'badge-green')}</div>
      <div class="five-quotes"><p>五育大纲 → 智育自适应学习区</p><p>节点画像、框架说明与学科共建演示</p></div>
      <div class="five-cta">进入五育·智育共建演示 →</div>
    </a>
  </section>
</main>
<footer class="site-foot home-foot">${e(content.site.footer)}</footer>
</body>
</html>`;
}
