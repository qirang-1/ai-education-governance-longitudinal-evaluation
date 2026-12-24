// 镜头5 · N04 意识留痕（观测，不做处理）
// 位置：大脑内部·顶部（共享空间 spine 的 top 区域）。
// 承接 N03 进门的同一批光球，失重飘荡、部分向逸散口飘去。
// 简化大脑左右移动+竖眼出钩，钩线跟随大脑位置；6次+2满分8；三档丝线结果。
import {
  el, say, sleep, rand, clamp, loop, onCleanup,
  marksRow, modal, echoCard, restScene, S, blip, hideTape, stage, addSkip, tweenAsync,
} from '../engine.js';

const INTRO = '团团的大脑还没有注意到这些新进来的光球，我们需要让大脑的目光投射过来，要不然他们就跑出去了。';
const HOWTO = '让大脑注意到这些光球：下面的大脑会左右走动，看准光球在它正上方时点「注意」，竖直向上出钩。勾中光球就得分，一共 6 次。';
const POP = {
  full: '团团终于终于注意到这些光球了，他们再也不会跑出去了，我们继续帮助团团来吸收光球吧。',
  normal: '团团在你的努力下注意到这些光球，这些光球不会跑光了',
  fail: '看来团团太累了，没有注意到这些光球，需要好好休养一下。',
};
const SVGNS = 'http://www.w3.org/2000/svg';

export async function n04(spine) {
  // 镜头已由 spine.journey 同步到位（顶部·顶叶接收区）
  const orbs = S.spineOrbs || [];

  // 失重飘荡（世界坐标，顶部区域 y≈120–460），部分向逸散口(323,137)飘
  const drift = loop((dt) => {
    orbs.forEach((o, i) => {
      if (o.anchored || o.gone) return;
      o.vx = o.vx ?? rand(-0.018, 0.018);
      o.vy = o.vy ?? rand(-0.014, 0.014);
      o.x += o.vx * dt; o.y += o.vy * dt;
      if (o.x < 70 || o.x > 320) o.vx *= -1;
      if (o.y < 120 || o.y > 460) o.vy *= -1;
      if (i % 3 === 0) { o.vx += (323 - o.x) * 0.0000003 * dt; o.vy += (137 - o.y) * 0.0000003 * dt; }
      o.g.setAttribute('transform', `translate(${o.x},${o.y})`);
    });
  });

  await say(INTRO, { key: true, title: 'TAPE 04' });
  const how = el('div', 'center-note fade-in');
  how.textContent = HOWTO;
  spine.root.appendChild(how);
  await new Promise((r) => { how.addEventListener('pointerdown', r, { once: true }); setTimeout(r, 6500); });
  how.remove();

  hideTape();
  const hits = await hookGame(spine, orbs);
  drift();

  const tier = hits >= 4 ? 'full' : hits > 0 ? 'normal' : 'fail';
  S.tier04 = tier;
  await modal(tier === 'full' ? '满分 · 都注意到了' : tier === 'normal' ? '一般 · 注意到一部分' : '失败 · 团团太累了', POP[tier]);
  spine.setMood(tier === 'fail' ? 'tired' : tier === 'full' ? 'happy' : 'calm');
  await echoCard(
    tier === 'full' ? '光球都被团团看见了' : tier === 'normal' ? '团团看见了一部分光球' : '光球还没被团团看见',
    tier === 'full'
      ? '团团把进来的光球都牵住、聚到了一起，这些被看见的内容会送到后面的环节继续加工；要是没人注意，它们早就从逸散口溜走、读过的也等于没读了。'
      : tier === 'normal'
        ? '团团注意到一部分光球了，这些会被后面的环节接着处理；没被注意到的那些正慢慢消散，之后想再找回就难了。'
        : '光球还在四处飘、随时会溜走，团团太累了还没把目光投过来——先让他休养一下，不然再多内容也留不下痕迹。'
  );
  if (tier === 'fail') await restScene('团团需要好好休养一下……');

  // 丝线结果（世界坐标，画在 spine 光球层）
  const anchorCount = tier === 'normal' ? Math.max(hits, 1) : orbs.length;
  S.anchored = anchorCount;
  const threadLayer = document.createElementNS(SVGNS, 'g');
  spine.orbLayer.appendChild(threadLayer);
  onCleanup(() => threadLayer.remove());
  for (let i = 0; i < orbs.length; i++) {
    const o = orbs[i];
    if (i < anchorCount) {
      const ln = document.createElementNS(SVGNS, 'line');
      ln.setAttribute('x1', '195'); ln.setAttribute('y1', '500');
      ln.setAttribute('x2', o.x); ln.setAttribute('y2', o.y);
      ln.setAttribute('stroke', '#8a6d3b'); ln.setAttribute('stroke-width', '1.4');
      threadLayer.appendChild(ln);
      o.anchored = true;
      // 向下聚拢到顶部偏下（y≈500），为传送带衔接
      await spine.moveOrb(o, 195 + (o.x - 195) * 0.3, 500, 1100);
      ln.setAttribute('x2', o.x); ln.setAttribute('y2', o.y);
    } else {
      // 未连接：向逸散口飞、变淡、消散
      const sx = o.x, sy = o.y;
      await tweenAsync(1100, (k) => {
        o.x = sx + (323 - sx) * k; o.y = sy + (137 - sy) * k;
        o.g.setAttribute('transform', `translate(${o.x},${o.y})`);
        o.g.setAttribute('opacity', String(1 - k));
      });
      spine.removeOrb(o); o.gone = true;
    }
    await sleep(90);
  }
  blip(784, 160, 0.05);
  S.spineOrbs = orbs.filter(o => !o.gone);
  await sleep(1000);
}

// 简化大脑左右移动 + 竖眼 + 红色"注意"按钮，沿当前位置向上直线出钩
// 面板叠在共享空间上（底部），光球仍用 spine 里的同一批（世界坐标→面板坐标映射）
function hookGame(spine, orbs) {
  return new Promise((resolve) => {
    const zone = el('div', 'brain-zone fade-in');
    zone.style.cssText = 'position:absolute;left:38px;right:10px;top:20%;max-height:calc(80dvh - 20% - 118px - env(safe-area-inset-bottom));overflow-y:auto;z-index:20;';
    zone.innerHTML = `
      <div class="panel" style="position:relative;padding:8px;">
        <div class="p-title"><span>让大脑注意到光球</span><span class="scr" id="hookScr"></span></div>
        <svg id="hookSvg" viewBox="0 0 320 210" style="width:100%;height:clamp(96px, 20.2dvh, 170px);">
          <line id="hookLine" x1="160" y1="172" x2="160" y2="172" stroke="#b5453a" stroke-width="2.4"/>
          <g id="hookTip" transform="translate(160,172)"><path d="M-6 0 Q0 9 6 0 M-6 0 L-8 6 M6 0 L8 6" fill="none" stroke="#b5453a" stroke-width="2.2" stroke-linecap="round"/></g>
          <g id="brainG" transform="translate(160,182)">
            <path d="M-30 8 Q-34 -12 -16 -16 Q-8 -26 4 -22 Q18 -26 24 -14 Q36 -10 32 6 Q34 16 20 18 Q6 24 -6 18 Q-24 22 -30 8 Z" fill="#f0d9c0" stroke="#8a6d3b" stroke-width="1.8"/>
            <ellipse cx="0" cy="-6" rx="5" ry="10" fill="#faf5e9" stroke="#3b3226" stroke-width="1.4"/>
            <circle cx="0" cy="-6" r="2.6" fill="#3b3226"/>
          </g>
        </svg>
        <div class="gbtn-row">
          <button class="gbtn primary" id="hookFire" type="button" style="background:#b5453a;border-color:#b5453a;">注意</button>
        </div>
        <div id="hookMarks" style="margin-top:6px"></div>
      </div>`;
    spine.root.appendChild(zone);
    onCleanup(() => zone.remove());
    addSkip(zone, () => { if (!done) { done = true; stop(); zone.remove(); resolve(hits); } });

    const brain = zone.querySelector('#brainG');
    const line = zone.querySelector('#hookLine');
    const tip = zone.querySelector('#hookTip');
    const fireBtn = zone.querySelector('#hookFire');
    const scr = zone.querySelector('#hookScr');
    const marks = marksRow(6, '次数');
    zone.querySelector('#hookMarks').appendChild(marks.wrap);

    // 面板坐标↔世界坐标映射：面板 SVG 宽320对应世界 x[40,350]，高210对应世界 y[120,520]
    const toPanel = (o) => ({ px: (o.x - 40) / 310 * 320, py: (o.y - 120) / 400 * 210 });
    // 在面板里画光球镜像（与 spine 光球同步），便于瞄准
    const svg = zone.querySelector('#hookSvg');
    const mirrorLayer = document.createElementNS(SVGNS, 'g');
    svg.insertBefore(mirrorLayer, line);
    const mirrors = orbs.filter(o => !o.gone).map(o => {
      const c = document.createElementNS(SVGNS, 'circle');
      c.setAttribute('r', '9'); c.setAttribute('fill', '#fffdf4'); c.setAttribute('stroke', '#3b3226'); c.setAttribute('stroke-width', '1.1');
      mirrorLayer.appendChild(c);
      return { o, c };
    });

    let bx = 160, bdir = 1, used = 0, hits = 0, firing = false, hookY = 172, done = false;
    const updScr = () => { scr.textContent = `得分 ${hits * 2} / 8 · 余 ${6 - used} 次`; };
    updScr();

    const stop = loop((dt) => {
      if (!firing) {
        bx += bdir * 0.075 * dt;
        if (bx > 285) { bx = 285; bdir = -1; }
        if (bx < 35) { bx = 35; bdir = 1; }
      }
      brain.setAttribute('transform', `translate(${bx},182)`);
      line.setAttribute('x1', bx); line.setAttribute('x2', bx);
      line.setAttribute('y1', '172'); line.setAttribute('y2', hookY);
      tip.setAttribute('transform', `translate(${bx},${hookY})`);
      // 同步光球镜像
      mirrors.forEach(m => {
        if (m.o.gone || m.o.anchored) { m.c.setAttribute('opacity', '0'); return; }
        const p = toPanel(m.o);
        m.c.setAttribute('cx', p.px); m.c.setAttribute('cy', p.py); m.c.setAttribute('opacity', '1');
      });
      if (firing) {
        hookY -= dt * 0.42;
        // 命中检测（面板坐标）
        let hit = null;
        for (const m of mirrors) {
          if (m.o.gone || m.o.anchored) continue;
          const p = toPanel(m.o);
          if (Math.abs(p.px - bx) < 14 && Math.abs(p.py - hookY) < 14) { hit = m; break; }
        }
        if (hit) {
          hit.o.anchored = true; hit.c.setAttribute('opacity', '0');
          hits++; blip(880, 90);
          marks.set(used, true); used++;
          firing = false; hookY = 172;
          updScr();
          if (used >= 6) { done = true; stop(); setTimeout(() => { zone.remove(); resolve(hits); }, 600); }
        } else if (hookY < 6) {
          blip(220, 100);
          marks.set(used, false); used++;
          firing = false; hookY = 172;
          updScr();
          if (used >= 6) { done = true; stop(); setTimeout(() => { zone.remove(); resolve(hits); }, 600); }
        }
      }
    });

    fireBtn.addEventListener('click', () => {
      if (firing || done) return;
      firing = true; hookY = 172; blip(520, 60);
    });
  });
}