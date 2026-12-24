// 镜头8 · N07 思维导图（简单版类蜘蛛纸牌 2026-12-06）
// 节点作用（V3口径）＝把处理后的内容压缩、按规律有序存放。
// 玩法＝知识卡归位：3个章节堆（底卡标章节名），9张知识卡散在下方，
// 每章3张按"1→2→3"顺序拖到对应堆上叠放（类蜘蛛纸牌同花顺叠）；
// 叠错轻闪退回；全部归位→三堆压缩成包→清单出现→镜头拉远。一个动作、无失败、可跳过。
import {
  el, say, sleep, onCleanup,
  echoCard, S, blip, hideTape, addSkip,
} from '../engine.js';

const L_BEFORE = '光球都处理好了，现在帮团团把它们放进仓库：每个章节一个堆，把下面的知识卡按 1→2→3 的顺序拖到对应的堆上叠好，像理扑克牌一样。叠好了，知识就压缩成包、有序存放了。';
const HOWTO = '按住知识卡拖到对应章节的堆上松手；要按 1→2→3 的顺序叠，叠错会轻轻闪一下退回。';
const L_AFTER = '光球终于全部有序存放到对应的位置了，货架分类清单也列好了，团团找起来更方便了。';

const NS = 'http://www.w3.org/2000/svg';
const mk = (tag, attrs) => { const n = document.createElementNS(NS, tag); for (const k in attrs) n.setAttribute(k, attrs[k]); return n; };
const CHAPTERS = ['第一章', '第二章', '第三章'];
const COLX = [70, 160, 250];

export async function n07(spine) {
  const root = spine.root;
  if (S.spineRoundOrb) await spine.moveOrb(S.spineRoundOrb, 195, 1860, 700);
  await say(L_BEFORE, { key: true, title: 'TAPE 07' });
  const how = el('div', 'center-note fade-in');
  how.style.maxWidth = '320px'; how.textContent = HOWTO;
  root.appendChild(how);
  await new Promise((r) => { how.addEventListener('pointerdown', r, { once: true }); setTimeout(r, 6500); });
  how.remove();
  hideTape();
  const ok = await solitaireGame(root);
  S.shelfOk = ok;
  if (ok) {
    await say(L_AFTER, { key: true });
    spine.setMood('happy');
    await echoCard('知识压缩成包、有序存好了',
      '散着的知识卡按章节、按顺序叠成了三堆，压缩成包放进了仓库，清单也列好了，团团用的时候顺着章节就能翻到；要是不整理，它们就乱堆着，考试时想调也调不出来。');
    S.shelfList = ['第一章包', '第二章包', '第三章包', '清单'];
  } else {
    spine.setMood('tired');
    await echoCard('先跳过了整理',
      '知识卡还散着、没叠成堆，清单没列全，团团考试时翻找会费劲一些；缺了整理这一环，散点知识难调用，影响会带到考试。');
    S.shelfList = ['残缺清单'];
  }
  await sleep(400);
}

function solitaireGame(root) {
  return new Promise((resolve) => {
    const zone = el('div', 'shelf-zone fade-in');
    zone.innerHTML = `
      <div class="panel" style="position:absolute;left:0;right:0;top:0;bottom:0;padding:8px;display:flex;flex-direction:column;">
        <div class="p-title"><span>知识卡归位 · 按序叠堆</span><span class="scr" id="solScr">0/9</span></div>
        <svg id="solSvg" viewBox="0 0 320 300" style="width:100%;flex:1;min-height:clamp(96px, 20.2dvh, 170px);touch-action:none;"></svg>
      </div>`;
    root.appendChild(zone);
    onCleanup(() => zone.remove());
    let done = false;
    addSkip(zone, () => { if (!done) { done = true; zone.remove(); resolve(false); } });

    const svg = zone.querySelector('#solSvg');
    const scr = zone.querySelector('#solScr');
    const PILE_Y = 40, CARD_W = 56, CARD_H = 34;
    const piles = [0, 0, 0];   // 每堆已叠到第几张
    let placed = 0;

    // 堆底（章节名）
    CHAPTERS.forEach((ch, i) => {
      svg.appendChild(mk('rect', { x: COLX[i] - CARD_W / 2, y: PILE_Y, width: CARD_W, height: CARD_H, rx: 5, fill: 'rgba(201,189,162,.25)', stroke: '#8a6d3b', 'stroke-width': 1.4, 'stroke-dasharray': '4 3' }));
      const t = mk('text', { x: COLX[i], y: PILE_Y + 21, 'text-anchor': 'middle', 'font-size': 11, fill: '#8a6d3b' });
      t.textContent = ch; svg.appendChild(t);
    });

    // 9张卡散在下方两行，顺序打乱
    const cards = [];
    const deck = [];
    for (let ch = 0; ch < 3; ch++) for (let n = 1; n <= 3; n++) deck.push({ ch, n });
    deck.sort(() => Math.random() - 0.5);
    const dragLayer = mk('g', {}); svg.appendChild(dragLayer);
    deck.forEach((d, i) => {
      const row = Math.floor(i / 5), col = i % 5;
      const x = 34 + col * 62, y = 150 + row * 62;
      const g = mk('g', { 'data-i': i }); g.style.cursor = 'grab';
      g.appendChild(mk('rect', { x: -CARD_W / 2, y: -CARD_H / 2, width: CARD_W, height: CARD_H, rx: 5, fill: '#faf5e9', stroke: '#3b3226', 'stroke-width': 1.4 }));
      const t = mk('text', { x: 0, y: -2, 'text-anchor': 'middle', 'font-size': 10, fill: '#3b3226' });
      t.textContent = CHAPTERS[d.ch]; g.appendChild(t);
      const n = mk('text', { x: 0, y: 12, 'text-anchor': 'middle', 'font-size': 11, fill: '#b5453a', 'font-weight': 'bold' });
      n.textContent = String(d.n); g.appendChild(n);
      g.setAttribute('transform', `translate(${x},${y})`);
      svg.appendChild(g);
      cards.push({ g, d, homeX: x, homeY: y, placed: false });
    });

    let drag = null, offX = 0, offY = 0;
    const pt = (ev) => { const p = svg.createSVGPoint(); p.x = ev.clientX; p.y = ev.clientY; return p.matrixTransform(svg.getScreenCTM().inverse()); };
    svg.addEventListener('pointerdown', (ev) => {
      if (done) return;
      const g = ev.target.closest('g[data-i]');
      if (!g) return;
      const c = cards[Number(g.dataset.i)];
      if (c.placed) return;
      drag = c;
      const p = pt(ev);
      offX = p.x - c.homeX; offY = p.y - c.homeY;
      dragLayer.appendChild(g);
      svg.setPointerCapture(ev.pointerId);
    });
    svg.addEventListener('pointermove', (ev) => {
      if (!drag || done) return;
      const p = pt(ev);
      drag.g.setAttribute('transform', `translate(${p.x - offX},${p.y - offY})`);
    });
    const end = (ev) => {
      if (!drag || done) return;
      const p = pt(ev);
      const c = drag; drag = null;
      // 判定落在哪个堆
      let hit = -1;
      COLX.forEach((x, i) => { if (Math.abs(p.x - x) < CARD_W / 2 + 8 && p.y < PILE_Y + CARD_H + 30) hit = i; });
      const expectN = piles[c.d.ch] + 1;
      if (hit === c.d.ch && c.d.n === expectN) {
        c.placed = true;
        piles[c.d.ch]++;
        placed++;
        const stackY = PILE_Y + piles[c.d.ch] * 8;
        c.g.setAttribute('transform', `translate(${COLX[hit]},${stackY})`);
        c.g.querySelector('rect').setAttribute('fill', '#fff6d8');
        c.g.style.cursor = 'default';
        blip(880, 80);
        scr.textContent = `${placed}/9`;
        if (placed >= 9) {
          done = true;
          // 压缩成包：三堆各缩成一个包图标
          setTimeout(() => {
            CHAPTERS.forEach((ch, i) => {
              const pkg = mk('g', {});
              pkg.appendChild(mk('rect', { x: COLX[i] - 20, y: PILE_Y + 10, width: 40, height: 30, rx: 6, fill: 'rgba(74,124,89,.2)', stroke: '#4a7c59', 'stroke-width': 1.6 }));
              const t = mk('text', { x: COLX[i], y: PILE_Y + 29, 'text-anchor': 'middle', 'font-size': 10, fill: '#4a7c59' });
              t.textContent = ch + '包'; pkg.appendChild(t);
              svg.appendChild(pkg);
            });
            blip(988, 160, 0.05);
          }, 400);
          setTimeout(() => { zone.remove(); resolve(true); }, 1400);
        }
      } else {
        // 退回原位
        c.g.setAttribute('transform', `translate(${c.homeX},${c.homeY})`);
        svg.appendChild(c.g);
        c.g.classList.add('flash-red');
        setTimeout(() => c.g.classList.remove('flash-red'), 350);
        blip(200, 90);
      }
    };
    svg.addEventListener('pointerup', end);
    svg.addEventListener('pointercancel', () => { if (drag) { drag.g.setAttribute('transform', `translate(${drag.homeX},${drag.homeY})`); svg.appendChild(drag.g); drag = null; } });
  });
}