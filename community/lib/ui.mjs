import { e, attr, badge } from './layout.mjs';
import { subjectName } from './data.mjs';

export function scoreBand(score) {
  score = Number(score) || 0;
  if (score < 50) return { label: '偏弱', cls: 'badge-low' };
  if (score < 75) return { label: '中等', cls: 'badge-mid' };
  return { label: '较强', cls: 'badge-high' };
}
export function bandBadge(score) {
  const b = scoreBand(score);
  return badge(b.label, b.cls);
}
export function bar(value, cls = '') {
  const v = Math.max(0, Math.min(100, Number(value) || 0));
  return `<span class="bar ${cls}"><i style="width:${v}%"></i></span>`;
}
export function subjectTabs(subjectId, active) {
  const base = `/learn/${encodeURIComponent(subjectId)}`;
  const tabs = [
    ['intro', '学科介绍', `${base}/intro`],
    ['test', '专题检测', `${base}/test/library`],
    ['learn', '自适应学习区', `${base}/learn/resources`]
  ];
  return `<nav class="tab-row subject-tabs" aria-label="${attr(subjectName(subjectId))}板块">
    ${tabs.map(([key, label, href]) => `<a class="tab-link ${active === key ? 'is-active' : ''}" href="${attr(href)}">${e(label)}</a>`).join('')}
  </nav>`;
}
export function testNav(subjectId, active) {
  const base = `/learn/${encodeURIComponent(subjectId)}/test`;
  const items = [
    ['library', '题库共建', `${base}/library`],
    ['structures', '流程链与回路', `${base}/structures`],
    ['run', '自选检测', `${base}/run`],
    ['report', '结果与报告', `${base}/report`]
  ];
  return `<nav class="subnav" aria-label="专题检测子功能">
    ${items.map(([key, label, href]) => `<a class="${active === key ? 'is-active' : ''}" href="${attr(href)}">${e(label)}</a>`).join('')}
  </nav>`;
}
export function learnNav(subjectId, active) {
  const base = `/learn/${encodeURIComponent(subjectId)}/learn`;
  const items = [
    ['resources', '学习资源', `${base}/resources`],
    ['ai', 'AI建议', `${base}/ai`]
  ];
  return `<nav class="subnav" aria-label="自适应学习区子功能">
    ${items.map(([key, label, href]) => `<a class="${active === key ? 'is-active' : ''}" href="${attr(href)}">${e(label)}</a>`).join('')}
  </nav>`;
}
export function sectionHead(kicker, title, actions = '') {
  return `<div class="section-head">
    <div>${kicker ? `<div class="section-kicker">${e(kicker)}</div>` : ''}<h2>${e(title)}</h2></div>
    ${actions ? `<div class="section-actions">${actions}</div>` : ''}
  </div>`;
}
export function details(title, body, cls = '', open = false) {
  return `<details class="fold ${cls}" ${open ? 'open' : ''}><summary>${e(title)}</summary><div class="fold-body">${body}</div></details>`;
}
export function subjectStage(subjectId) {
  return `<div class="stage-line"><span>当前学习阶段</span><strong>${e(subjectName(subjectId))} · 初中</strong><span class="stage-note">学段切换暂未开放</span></div>`;
}
export function emptyState(text, action = '') {
  return `<div class="empty-state"><p>${e(text)}</p>${action}</div>`;
}
export function optionList(items, selected) {
  return items.map(it => `<option value="${attr(it.value)}" ${it.value === selected ? 'selected' : ''}>${e(it.label)}</option>`).join('');
}
