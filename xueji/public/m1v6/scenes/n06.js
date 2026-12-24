// 镜头7 · N06 复述（单动作重设计 2026-12-05）
// 节点作用＝主动提取（合上书用自己的话讲出来）。
// 玩法＝"合书回忆"：碎片按顺序闪现一遍（开书看）→ 熄灭（合上书）→ 凭记忆按顺序点回。
// 点对的亮起连回光球；模糊那块用 N03 存球罐补（原提示词伏笔兑现）。无失败、可跳过。
import {
  el, say, sleep, clamp, loop, onCleanup,
  echoCard, S, blip, hideTape, addSkip,
} from '../engine.js';

const L_BEFORE = '光球终于被带进团团的大脑了。现在帮团团把它们"合上书讲一遍"：先看清每块碎片的样子和顺序，等它们熄灭，再凭记忆按顺序点回来。';
const HOWTO1 = '先记住碎片亮起的顺序；熄灭后，按你记的顺序依次点。点错的会轻轻闪一下，可以重试。';
const L_AFTER1 = '太好了，团团能凭记忆把光球一块块找回来了。剩下那块模糊的，我们用之前存的光球补上。';
const L_FILL = '看来我们之前收留的光球能派上用场了，让我们把这个光球缺失的地方补上并完整呈现出来吧。这样团团就能理解并看清这份光球了，下次碰到相似的拼图部分也方便找到这个光球';

const NS = 'http://www.w3.org/2000/svg';
const mk = (tag, attrs) => { const n = document.createElementNS(NS, tag); for (const k in attrs) n.setAttribute(k, attrs[k]); return n; };
// 5 块可回忆碎片 + 1 块模糊（用存球补）
const SYMS = ['△', '○', '□', '☆', '◇'];
const N_FRAG = SYMS.length;

export async function n06(spine) {
  const root = spine.root;
  spine.setMood('calm');
  await say(L_BEFORE, { key: true, title: 'TAPE 06' });
  const how = el('div', 'center-note fade-in');
  how.style.maxWidth = '320px'; how.textContent = HOWTO1;
  root.appendChild(how);
  await new Promise((r) => { how.addEventListener('pointerdown', r, { once: true }); setTimeout(r, 6500); });
  how.remove();
  hideTape();
  await recallGame(root);
  await say(L_AFTER1, { key: true });
  // 补全模糊块（存球）→ 圆球 → 驶向货架
  await say(L_FILL, { key: true });
  spine.setMood('happy');
  await echoCard('光球被团团凭记忆拼回来了',
    '团团合上书也能把光球一块块找回来、连成完整的一份，模糊那块也用存下的光球补齐了；这说明他是真的记住了，而不是照着书念。要是只能照书念，合上书就讲不出，知识还没变成他自己的。');
  const roundOrb = spine.makeOrbs([{ kind: 'round', x: 195, y: 1500, r: 16 }])[0];
  roundOrb.g.querySelector('text').textContent = '✓';
  await spine.moveOrb(roundOrb, 195, 1820, 1500);
  S.spineRoundOrb = roundOrb;
  S.stored = Math.max(0, S.stored - 1);
  await sleep(400);
}

function recallGame(root) {
  return new Promise((resolve) => {
    const zone = el('div', 'puz-zone fade-in');
    zone.innerHTML = `
      <div class="puz-board panel" style="position:relative;padding:8px;">
        <div class="p-title"><span>合书回忆 · 按顺序点回</span><span class="scr" id="rcScr">先看顺序</span></div>
        <svg id="rcSvg" viewBox="0 0 320 200" style="width:100%;height:auto;touch-action:none;"></svg>
        <div class="howto" style="font-size:11.5px;margin:4px 0 0;">熄灭后按记忆顺序点；点错轻闪可重试。</div>
      </div>`;
    root.appendChild(zone);
    onCleanup(() => zone.remove());
    let done = false;
    addSkip(zone, () => { if (!done) { done = true; zone.remove(); resolve(); } });

    const svg = zone.querySelector('#rcSvg');
    const scr = zone.querySelector('#rcScr');
    // 碎片横排 + 模糊块在右
    const cells = [];
    const XS = [40, 96, 152, 208, 264];
    SYMS.forEach((s, i) => {
      const g = mk('g', { 'data-i': i });
      g.style.cursor = 'pointer';
      g.appendChild(mk('circle', { cx: XS[i], cy: 90, r: 24, fill: '#f0e4c8', stroke: '#3b3226', 'stroke-width': 1.6 }));
      const t = mk('text', { x: XS[i], y: 97, 'text-anchor': 'middle', 'font-size': 18, fill: '#3b3226' });
      t.textContent = s; g.appendChild(t);
      const num = mk('text', { x: XS[i], y: 140, 'text-anchor': 'middle', 'font-size': 12, fill: '#8a6d3b', opacity: 0 });
      num.textContent = String(i + 1); g.appendChild(num);
      svg.appendChild(g);
      cells.push({ g, t, num, i, lit: false });
    });
    const blurG = mk('g', {});
    blurG.appendChild(mk('circle', { cx: 300, cy: 90, r: 20, fill: '#e9e2cf', stroke: '#9a8f7c', 'stroke-width': 1.4, 'stroke-dasharray': '4 3' }));
    const bt = mk('text', { x: 300, y: 96, 'text-anchor': 'middle', 'font-size': 14, fill: '#9a8f7c' }); bt.textContent = '？';
    blurG.appendChild(bt); svg.appendChild(blurG);

    let phase = 'show', expect = 0;
    const picked = [];
    // 闪现顺序（教学：按1→5顺序亮，记住"哪个符号排第几"）
    (async () => {
      for (let i = 0; i < N_FRAG; i++) {
        if (done) return;
        cells[i].g.querySelector('circle').setAttribute('fill', '#fff6d8');
        cells[i].num.setAttribute('opacity', '1');
        blip(600 + i * 60, 70, 0.04);
        await sleep(650);
        cells[i].g.querySelector('circle').setAttribute('fill', '#f0e4c8');
        cells[i].num.setAttribute('opacity', '0');
        await sleep(150);
      }
      if (done) return;
      // 洗牌：回忆时把各位置的符号打乱，不能照原位置顺序点，须凭记忆找符号
      const order = [0, 1, 2, 3, 4].sort(() => Math.random() - 0.5);
      cells.forEach((c, slot) => {
        const src = order[slot];
        c.i = src;
        c.g.dataset.i = String(src);
        c.t.textContent = SYMS[src];
        c.num.textContent = String(src + 1);
      });
      phase = 'recall';
      scr.textContent = '合上书 · 位置打乱了，凭记忆按顺序点';
      cells.forEach(c => { c.t.setAttribute('opacity', '0.25'); });
    })();

    svg.addEventListener('pointerdown', (ev) => {
      if (done || phase !== 'recall') return;
      const g = ev.target.closest('g[data-i]');
      if (!g) return;
      const i = Number(g.dataset.i);
      if (i === expect) {
        const cell = cells.find(c => c.i === i);
        cell.lit = true;
        cell.g.querySelector('circle').setAttribute('fill', '#fff6d8');
        cell.t.setAttribute('opacity', '1');
        cell.num.setAttribute('opacity', '1');
        cell.litX = XS[cells.indexOf(cell)];
        picked.push(cell);
        blip(880, 80);
        expect++;
        scr.textContent = `已找回 ${expect}/${N_FRAG}`;
        if (expect >= N_FRAG) {
          done = true;
          // 按找回顺序连线（洗牌后位置不同）
          for (let k = 0; k < picked.length - 1; k++) svg.appendChild(mk('line', { x1: picked[k].litX, y1: 90, x2: picked[k + 1].litX, y2: 90, stroke: '#8a6d3b', 'stroke-width': 2.4 }));
          blip(988, 160, 0.05);
          setTimeout(() => { zone.remove(); resolve(); }, 900);
        }
      } else {
        g.classList.add('flash-red');
        setTimeout(() => g.classList.remove('flash-red'), 350);
        blip(200, 90);
      }
    });
  });
}