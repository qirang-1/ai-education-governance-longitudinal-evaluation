// 镜头6 · N05 关键字词分析
// 位置：斜向下·分拣传送带（共享空间 spine 的 belt 区域）。
// 承接 N04 聚拢到顶部偏下的光球，沿传送带分拣；装配车驶向中部停车场（N06）。
// 6次+2满分8；三档装配车；无线电点出连接地位。
import {
  el, say, sleep, rand, clamp, loop, onCleanup,
  marksRow, modal, echoCard, restScene, S, blip, hideTape, addSkip, tweenAsync,
} from '../engine.js';

const INTRO = '团团的大脑注意到这些新进来的光球了，我们需要让大脑将这些光球快速分拣出来，要不然堵在传送带上，后面的光球进不来，团团的线也不够继续连着了。';
const HOWTO = '帮大脑把光球分拣清楚：光球或光条会掉进中间的筛选区，看清它的内容，点下方对应的类别按钮（限制词／专业术语／逻辑关系词／标记词）。选对得分，掉出去没选也算一次。一共 6 次。';
const POP = {
  full: '团团分清这些光球了，可以知道送这些球去哪里了。',
  normal: '团团大致分清这些光球了，可以知道部分光球该送去哪里了',
  fail: '看来团团太累了，来不及处理这些光球，需要好好休养一下。',
};
const ITEMS = [
  { text: '虽然但是', cat: 2 }, { text: '无机物', cat: 1 }, { text: '至少', cat: 0 },
  { text: '注意事项', cat: 3 }, { text: '价值', cat: 1 }, { text: '抽象函数', cat: 1 },
];
const CATS = ['限制词', '专业术语', '逻辑关系词', '标记词'];
const SVGNS = 'http://www.w3.org/2000/svg';

export async function n05(spine) {
  // 镜头已由 spine.journey 同步到位（颞叶·分拣带）
  // 承接：把 N04 聚拢的光球沿传送带方向移动（世界坐标 belt 区 y560–1200）
  const orbs = S.spineOrbs || [];
  for (let i = 0; i < orbs.length; i++) {
    const o = orbs[i];
    if (o.gone) continue;
    const tx = 90 + (i % 4) * 60, ty = 640 + Math.floor(i / 4) * 50;
    await spine.moveOrb(o, tx, ty, 700);
    await sleep(80);
  }

  await say(INTRO, { key: true, title: 'TAPE 05' });
  const how = el('div', 'center-note fade-in');
  how.textContent = HOWTO;
  spine.root.appendChild(how);
  await new Promise((r) => { how.addEventListener('pointerdown', r, { once: true }); setTimeout(r, 7000); });
  how.remove();

  hideTape();
  const score = await sortGame(spine);

  const tier = score >= 8 ? 'full' : score > 0 ? 'normal' : 'fail';
  S.tier05 = tier;
  await modal(tier === 'full' ? '满分 · 都分清了' : tier === 'normal' ? '一般 · 大致分清' : '失败 · 团团太累了', POP[tier]);
  spine.setMood(tier === 'fail' ? 'tired' : tier === 'full' ? 'happy' : 'calm');
  await echoCard(
    tier === 'full' ? '光球分好类、装上车了' : tier === 'normal' ? '大部分光球分好了' : '光球还堵在传送带上',
    tier === 'full'
      ? '每个光球都认出了自己的类别、有序装上装配车送往中部，团团往后读题就不容易被无关的词带偏；要是分不清，它们会堵在传送带上，后面的信息进不来、线也连不上。'
      : tier === 'normal'
        ? '多数光球已经装上车，团团大致分清了；可还有一个堵在传送带上，漏掉的那类词之后仍会让他读偏，加工链也就断了这一环。'
        : '光球都没分拣、堆在传送带上，团团太累了来不及处理——先休养一下，不然知识就是一团乱麻，存不进也用不出。'
  );
  if (tier === 'fail') await restScene('团团需要好好休养一下……');

  // 装配车结果（世界坐标，画在 spine 里，驶向中部停车场 y≈1180）
  S.cars = tier === 'normal' ? 3 : 4;
  S.jammed = tier === 'normal';
  const carLayer = document.createElementNS(SVGNS, 'g');
  spine.orbLayer.appendChild(carLayer);
  onCleanup(() => carLayer.remove());
  const colors = ['#b5453a', '#3f6d9e', '#4a7c59', '#b8963e'];
  for (let i = 0; i < S.cars; i++) {
    const g = document.createElementNS(SVGNS, 'g');
    g.innerHTML = `<rect x="-20" y="-12" width="40" height="20" rx="3" fill="${colors[i]}" stroke="#3b3226" stroke-width="1.3"/>
      <circle cx="-11" cy="10" r="4" fill="#3b3226"/><circle cx="11" cy="10" r="4" fill="#3b3226"/>
      <circle cx="0" cy="-16" r="6" fill="#fffdf4" stroke="#3b3226" stroke-width="1"/>`;
    carLayer.appendChild(g);
    const x0 = 100 + i * 40, y0 = 760;
    await tweenAsync(1400, (k) => {
      const e = k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
      const x = x0 + (195 - x0) * e, y = y0 + (1180 - y0) * e;
      g.setAttribute('transform', `translate(${x},${y})`);
    });
    await sleep(150);
  }
  if (S.jammed) {
    const jam = document.createElementNS(SVGNS, 'circle');
    jam.setAttribute('cx', '250'); jam.setAttribute('cy', '700'); jam.setAttribute('r', '9');
    jam.setAttribute('fill', '#e9e2cf'); jam.setAttribute('stroke', '#b5453a'); jam.setAttribute('stroke-width', '1.6');
    carLayer.appendChild(jam);
    const jt = document.createElementNS(SVGNS, 'text');
    jt.setAttribute('x', '262'); jt.setAttribute('y', '695'); jt.setAttribute('font-size', '11'); jt.setAttribute('fill', '#b5453a');
    jt.textContent = '堵住了';
    carLayer.appendChild(jt);
  }
  // 分拣后的光球淡出（已装车），保留装配车作为 N06 承接载体
  orbs.forEach(o => { if (!o.gone) { o.g.setAttribute('opacity', '0.25'); } });
  S.spineCars = carLayer;
  blip(784, 160, 0.05);
  await sleep(1200);
}

function sortGame(spine) {
  return new Promise((resolve) => {
    const zone = el('div', 'belt-zone fade-in');
    zone.style.cssText = 'position:absolute;left:38px;right:10px;top:16%;max-height:calc(84dvh - 16% - 216px - env(safe-area-inset-bottom));overflow-y:auto;z-index:20;';
    zone.innerHTML = `
      <div class="panel" style="position:relative;padding:8px;">
        <div class="p-title"><span>掉进筛选区就按对应按钮</span><span class="scr" id="sortScr"></span></div>
        <svg id="sortSvg" viewBox="0 0 320 250" style="width:100%;height:clamp(112px, 23.7dvh, 200px);">
          <rect x="60" y="150" width="200" height="56" rx="6" fill="rgba(74,124,89,.14)" stroke="#4a7c59" stroke-width="1.6" stroke-dasharray="5 4"/>
          <text x="160" y="146" text-anchor="middle" font-size="11" fill="#4a7c59">筛选区</text>
          <g id="dropG"></g>
        </svg>
        <div id="sortMarks" style="margin-top:4px"></div>
      </div>`;
    spine.root.appendChild(zone);
    const btns = el('div', 'sortbtns');
    btns.style.cssText = 'position:absolute;left:38px;right:10px;bottom:calc(env(safe-area-inset-bottom) + clamp(84px, 14dvh, 118px));z-index:22;display:grid;grid-template-columns:1fr 1fr;gap:7px;';
    CATS.forEach((c, i) => {
      const b = el('button', 'gbtn'); b.type = 'button'; b.textContent = c; b.dataset.cat = String(i);
      b.style.cssText = 'font-size:13.5px;padding:7px 6px;min-height:42px;';
      btns.appendChild(b);
    });
    spine.root.appendChild(btns);
    onCleanup(() => { zone.remove(); btns.remove(); });
    addSkip(zone, () => { if (!done) { done = true; stop(); zone.remove(); btns.remove(); resolve(score); } });

    const dropG = zone.querySelector('#dropG');
    const scr = zone.querySelector('#sortScr');
    const marks = marksRow(6, '次数');
    zone.querySelector('#sortMarks').appendChild(marks.wrap);
    const btnEls = [...btns.querySelectorAll('button')];

    const order = [...ITEMS].sort(() => Math.random() - 0.5);
    let idx = 0, used = 0, score = 0, cur = null, y = -20, active = false, done = false;
    const updScr = () => { scr.textContent = `得分 ${score} / 8 · 余 ${6 - used} 次`; };
    updScr();

    const spawn = () => {
      if (idx >= order.length) { done = true; stop(); setTimeout(() => { zone.remove(); btns.remove(); resolve(score); }, 500); return; }
      const item = order[idx++];
      dropG.innerHTML = '';
      const isBar = item.text.length >= 4;
      const g = document.createElementNS(SVGNS, 'g');
      if (isBar) {
        g.innerHTML = `<rect x="-46" y="-13" width="92" height="26" rx="13" fill="#fffdf4" stroke="#3b3226" stroke-width="1.4"/>
          <text y="5" text-anchor="middle" font-size="12" fill="#3b3226">${item.text}</text>`;
      } else {
        g.innerHTML = `<circle r="20" fill="#fffdf4" stroke="#3b3226" stroke-width="1.4"/>
          <text y="5" text-anchor="middle" font-size="11" fill="#3b3226">${item.text}</text>`;
      }
      dropG.appendChild(g);
      cur = { item, g }; y = -20; active = false;
      btnEls.forEach((b) => b.classList.remove('lit'));
    };

    const consume = (hit) => {
      if (hit) { score += 2; blip(880, 90); } else { blip(220, 110); }
      marks.set(used, hit); used++; updScr();
      cur.g.remove(); cur = null;
      btnEls.forEach((b) => b.classList.remove('lit'));
      if (used >= 6) { done = true; stop(); setTimeout(() => { zone.remove(); btns.remove(); resolve(score); }, 500); }
      else setTimeout(spawn, 350);
    };

    const stop = loop((dt) => {
      if (!cur || done) return;
      y += dt * 0.075;
      cur.g.setAttribute('transform', `translate(160,${y})`);
      const inZone = y >= 150 && y <= 206;
      if (inZone && !active) { active = true; btnEls.forEach((b) => b.classList.add('lit')); }
      if (y > 210 && active) { consume(false); }
      if (y > 260 && !active) { consume(false); }
    });

    btnEls.forEach((b) => {
      b.addEventListener('click', () => {
        if (!cur || !active || done) return;
        consume(Number(b.dataset.cat) === cur.item.cat);
      });
    });

    spawn();
  });
}