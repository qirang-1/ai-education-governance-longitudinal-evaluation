// 镜头2–3 · N01生理健康 / N02心理健康
// 空间模型（用户修正 2026-12-04）：
//  - 双墙紧贴团团头部上方（大脑正上方），不贴身体、不悬空远处；
//  - 光球从源头（老师/怪物/虚空）发出 → 汇聚纠缠 → 下落撞墙 → 裂洞 → 进入大脑；
//  - 阻隔可见：撞墙弹回 + 火花 + 墙影投在头上。
import {
  el, say, mountScene, dimWorld, sleep, rand, clamp, loop, onCleanup,
  marksRow, modal, restScene, S, blip, hideTape, addSkip, tweenAsync,
} from '../engine.js';

const WARN = '警告！警告！团团睡眠不足，精神状态不佳，我们需要帮助他放松，提振精神。';
const HOWTO = '先帮团团放松下来：小球会左右移动，看准它走到绿色区域时点「暂停球」。停在绿区就得分，停偏了不得分。一共 6 次机会，慢慢来。';
const INTRO = '老师开始讲课了，白色的是对团团有用的东西，黑色及灰色对团团没用，我们要帮助团团获取白球。';
const POP = {
  full: '团团终于在你的努力下恢复了精神，这墙再也挡不了了，我们继续帮助团团来吸收光球吧。',
  normal: '团团在你的努力下恢复了些许精神，这墙不再能完全挡住这些光球了',
  fail: '看来团团太累了，光球完全被挡在外面了，需要好好休养一下。',
};

// 世界层几何（390×844）：
//  老师(195,150) 怪物(335,105) 虚空(58,105)
//  三球汇聚纠缠区 y≈300–360
//  双墙 y446–506（红446–476 / 蓝476–506），紧贴头顶
//  团团头 center(195,575) r52 → 头顶 y523，墙底506 与头顶仅隔17px
//  大脑在头内上方 y545–585；身体 y640–770
function worldSVG() {
  const w = el('div', 'world');
  w.style.cssText = 'position:absolute;inset:0;';
  w.innerHTML = `
  <svg viewBox="0 0 390 844" preserveAspectRatio="xMidYMid slice">
    <defs>
      <marker id="a0102" markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto"><path d="M0,0 L6,3 L0,6 Z" fill="#8a6d3b"/></marker>
      <radialGradient id="orbG" cx="35%" cy="35%"><stop offset="0%" stop-color="#fffdf4"/><stop offset="100%" stop-color="#efe3c8"/></radialGradient>
    </defs>
    <rect width="390" height="844" fill="#f4eddd"/>
    <!-- 宏观：老师（信息源） -->
    <rect x="55" y="48" width="280" height="66" rx="4" fill="#e5d6b4" stroke="#3b3226" stroke-width="1.6"/>
    <path d="M80 72 h110 M80 92 h160" stroke="#8a6d3b" stroke-width="1.6" opacity=".5"/>
    <circle cx="195" cy="146" r="14" fill="#e8d5b5" stroke="#3b3226" stroke-width="1.6"/>
    <path d="M176 184 Q195 158 214 184 Z" fill="#e8d5b5" stroke="#3b3226" stroke-width="1.6"/>
    <text x="226" y="150" font-size="12" fill="#6b5f4d">老师 · 白球(有用)</text>
    <!-- 怪物 / 虚空 -->
    <path d="M322 92 q13 -9 22 2 q9 11 -2 18 q-15 7 -22 -4 q-5 -9 2 -16 Z" fill="#4a4038" opacity=".85"/>
    <text x="300" y="128" font-size="10.5" fill="#6b5f4d">怪物 · 黑球(噪音)</text>
    <circle cx="58" cy="100" r="13" fill="none" stroke="#9a8f7c" stroke-dasharray="3 3"/>
    <text x="30" y="128" font-size="10.5" fill="#6b5f4d">虚空 · 灰球(环境音)</text>
    <!-- 光球发射动画层（动态填充） -->
    <g id="emitOrbs"></g>
    <!-- 三球纠缠下落体（动画生成后留在此组） -->
    <g id="fallOrbs"></g>
    <!-- 信息流路径：墙 → 大脑 -->
    <g id="brainPath" opacity="0" style="transition:opacity .6s">
      <path d="M195 508 L195 545" stroke="#8a6d3b" stroke-width="2" stroke-dasharray="5 4" marker-end="url(#a0102)"/>
      <text x="205" y="530" font-size="11" fill="#8a6d3b">进入大脑</text>
    </g>
    <!-- 双墙：紧贴团团头部上方 -->
    <g id="walls">
      <rect id="wallR" x="70" y="446" width="250" height="30" rx="2" fill="#b5453a" stroke="#3b3226" stroke-width="1.6"/>
      <rect id="wallB" x="70" y="476" width="250" height="30" rx="2" fill="#3f6d9e" stroke="#3b3226" stroke-width="1.6"/>
      <text x="82" y="466" font-size="12.5" fill="#f4eddd" font-weight="bold">N01 生理健康</text>
      <text x="82" y="496" font-size="12.5" fill="#f4eddd" font-weight="bold">N02 心理健康</text>
      <path id="crackBig" opacity="0" d="M150 446 L163 462 L154 476 L166 490 L158 506 L232 506 L224 490 L236 476 L227 462 L240 446 Z" fill="#f4eddd" stroke="#3b3226" stroke-width="1.5"/>
      <path id="crackSmall" opacity="0" d="M178 446 L184 462 L179 476 L185 490 L181 506 L209 506 L205 490 L211 476 L206 462 L212 446 Z" fill="#f4eddd" stroke="#3b3226" stroke-width="1.5"/>
    </g>
    <!-- 撞击火花 -->
    <g id="impact" opacity="0">
      <path d="M178 442 l-8 -11 M195 440 l0 -14 M212 442 l8 -11" stroke="#b5453a" stroke-width="2.4" stroke-linecap="round"/>
      <text x="238" y="432" font-size="12" fill="#b5453a" font-weight="bold">被挡住了！</text>
    </g>
    <!-- 团团人体简图 -->
    <g id="ttBody">
      <circle cx="195" cy="575" r="52" fill="#e8d5b5" stroke="#3b3226" stroke-width="1.8"/>
      <g id="brain">
        <path d="M168 566 Q166 548 182 546 Q188 538 198 542 Q210 538 216 548 Q228 550 226 564 Q228 576 216 578 Q206 584 196 580 Q182 584 174 578 Q166 576 168 566 Z"
          fill="#f0d9c0" stroke="#8a6d3b" stroke-width="1.6"/>
        <path d="M182 556 q8 6 16 0 M186 568 q8 5 16 0" fill="none" stroke="#8a6d3b" stroke-width="1.1" opacity=".7"/>
        <text x="250" y="560" font-size="11.5" fill="#8a6d3b">大脑 · 理解入口</text>
        <path d="M246 556 L228 560" stroke="#8a6d3b" stroke-width="1"/>
      </g>
      <g id="brainGlow" opacity="0" style="transition:opacity .8s">
        <circle cx="186" cy="560" r="5" fill="#f6e7b0"/><circle cx="200" cy="566" r="5" fill="#f6e7b0"/><circle cx="210" cy="556" r="4" fill="#f6e7b0"/>
      </g>
      <circle cx="180" cy="600" r="3" fill="#3b3226"/><circle cx="210" cy="600" r="3" fill="#3b3226"/>
      <path id="ttMouth" d="M186 612 Q195 617 204 612" fill="none" stroke="#3b3226" stroke-width="1.5"/>
      <path d="M158 770 Q154 660 195 648 Q236 660 232 770 Q216 786 195 786 Q174 786 158 770 Z" fill="#e8d5b5" stroke="#3b3226" stroke-width="1.8"/>
      <path d="M166 700 Q195 712 224 700" fill="none" stroke="#c9bda2" stroke-width="1.2"/>
      <!-- 墙影投在头顶（绑定关系） -->
      <path d="M150 524 L240 524 L246 542 L144 542 Z" fill="#3b3226" opacity=".14"/>
    </g>
    <!-- 三球整体撞墙被阻（不筛选：白黑灰一起被挡，一起进） -->
    <g id="bounceOrbs" opacity="0">
      <path d="M160 444 Q140 416 120 424" fill="none" stroke="#8a6d3b" stroke-width="1.3"/>
      <path d="M230 444 Q250 416 270 424" fill="none" stroke="#8a6d3b" stroke-width="1.3"/>
      <text x="195" y="408" text-anchor="middle" font-size="10.5" fill="#6b5f4d">三球一起被挡在墙外</text>
    </g>
    <g id="throughOrbs"></g>
    <text x="195" y="812" text-anchor="middle" font-size="12" fill="#6b5f4d">墙只管接收量 · 不做筛选，有用没用这时一起进脑</text>
  </svg>`;
  return w;
}

const SVGNS = 'http://www.w3.org/2000/svg';
const mkC = (attrs) => { const c = document.createElementNS(SVGNS, 'circle'); for (const k in attrs) c.setAttribute(k, attrs[k]); return c; };
const mkT = (x, y, txt, size, fill) => { const t = document.createElementNS(SVGNS, 'text'); t.setAttribute('x', x); t.setAttribute('y', y); t.setAttribute('text-anchor', 'middle'); t.setAttribute('font-size', size); t.setAttribute('fill', fill); t.textContent = txt; return t; };

// 光球发射动画：三球从各自源头飞出 → 汇聚纠缠 → 整体下落到墙前
async function emitAnimation(world) {
  const emit = world.querySelector('#emitOrbs');
  const fall = world.querySelector('#fallOrbs');
  const sources = [
    { sx: 195, sy: 165, kind: 'white' },   // 老师
    { sx: 333, sy: 112, kind: 'black' },   // 怪物
    { sx: 60, sy: 108, kind: 'gray' },     // 虚空
  ];
  const meet = { x: 195, y: 320 };
  const orbs = sources.map((s) => {
    const g = document.createElementNS(SVGNS, 'g');
    if (s.kind === 'white') {
      g.appendChild(mkC({ cx: 0, cy: 0, r: 13, fill: 'url(#orbG)', stroke: '#3b3226', 'stroke-width': 1.4 }));
      g.appendChild(mkC({ cx: -5, cy: -5, r: 2.6, fill: '#9a8f7c' }));
      g.appendChild(mkC({ cx: 5, cy: 4, r: 2.2, fill: '#9a8f7c' }));
      g.appendChild(mkT(0, 4, '定义', 7.5, '#6b5f4d'));
    } else if (s.kind === 'black') {
      g.appendChild(mkC({ cx: 0, cy: 0, r: 10, fill: '#3b3226' }));
      g.appendChild(mkT(0, 3, '噪音', 7, '#f4eddd'));
    } else {
      g.appendChild(mkC({ cx: 0, cy: 0, r: 9, fill: '#b3a892' }));
      g.appendChild(mkT(0, 3, '环境音', 6.5, '#3b3226'));
    }
    g.setAttribute('transform', `translate(${s.sx},${s.sy})`);
    emit.appendChild(g);
    return { g, s };
  });

  // 阶段1：从源头飞向汇聚点（各自弧线）
  await tweenAsync(1500, (k) => {
    const e = k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
    orbs.forEach((o, i) => {
      const off = (i - 1) * 16;
      const x = o.s.sx + (meet.x + off - o.s.sx) * e;
      const y = o.s.sy + (meet.y - o.s.sy) * e - Math.sin(k * Math.PI) * 30;
      o.g.setAttribute('transform', `translate(${x},${y})`);
    });
  });

  // 阶段2：纠缠旋转（三球绕共同中心转）
  await tweenAsync(1400, (k) => {
    const ang = k * Math.PI * 2.2;
    orbs.forEach((o, i) => {
      const base = (i / 3) * Math.PI * 2;
      const rr = 18 * (1 - k * 0.45);
      const x = meet.x + Math.cos(base + ang) * rr;
      const y = meet.y + Math.sin(base + ang) * rr * 0.7;
      o.g.setAttribute('transform', `translate(${x},${y})`);
    });
  });
  // 纠缠标签
  const tag = mkT(245, 318, '三球纠缠', 11, '#6b5f4d');
  emit.appendChild(tag);

  // 阶段3：整体下落到墙前（y≈410），随后由阻隔演示接管
  const startY = meet.y, endY = 408;
  await tweenAsync(1200, (k) => {
    const dy = (endY - startY) * k;
    orbs.forEach((o, i) => {
      const off = (i - 1) * 14;
      o.g.setAttribute('transform', `translate(${meet.x + off},${startY + dy + (i === 1 ? 8 : i === 2 ? -8 : 0)})`);
    });
    tag.setAttribute('y', String(318 + dy));
  });
  // 把纠缠体移入 fallOrbs 组，便于后续撞击位移
  orbs.forEach((o) => fall.appendChild(o.g));
  fall.appendChild(tag);
  emit.innerHTML = '';
}

// 眼动计时游戏
function eyeGame() {
  return new Promise((resolve) => {
    const box = el('div', 'eye-frame fade-in');
    box.innerHTML = `
      <div class="p-title"><span>给双眼按摩 · 停对绿区得分</span><span class="scr" id="eyeScr"></span></div>
      <div class="eyes"><span class="eyeicon"></span><span class="eyeicon"></span></div>
      <div class="eye-bar" id="eyeBar">
        <div class="zone" style="left:0;width:100%"></div>
        <div class="green" id="eyeGreen"></div>
        <div class="eye-ball" id="eyeBall"></div>
      </div>
      <div class="gbtn-row">
        <button class="gbtn primary" id="eyeStop" type="button">暂停球</button>
      </div>
      <div style="margin-top:8px" id="eyeMarks"></div>`;
    const scene = document.getElementById('scene');
    scene.appendChild(box);
    onCleanup(() => box.remove());
    addSkip(box, () => { if (!done) { done = true; stop(); box.remove(); resolve(score); } });

    const green = box.querySelector('#eyeGreen');
    const ball = box.querySelector('#eyeBall');
    const stopBtn = box.querySelector('#eyeStop');
    const scr = box.querySelector('#eyeScr');
    const marks = marksRow(6, '次数');
    box.querySelector('#eyeMarks').appendChild(marks.wrap);

    let score = 0, used = 0, pos = 0.1, dir = 1, running = true, done = false;
    const SPEED = 0.00042;
    let greenStart = rand(0.05, 0.65);
    const placeGreen = () => { greenStart = rand(0.02, 0.68); green.style.left = (greenStart * 100) + '%'; green.style.width = '30%'; };
    placeGreen();
    const updScr = () => { scr.textContent = `得分 ${score} / 8 · 余 ${6 - used} 次`; };
    updScr();

    const stop = loop((dt) => {
      if (!running || done) return;
      pos += dir * SPEED * dt;
      if (pos > 0.96) { pos = 0.96; dir = -1; }
      if (pos < 0.04) { pos = 0.04; dir = 1; }
      ball.style.left = (pos * 100) + '%';
    });

    stopBtn.addEventListener('click', () => {
      if (!running || done) return;
      running = false;
      const hit = pos >= greenStart && pos <= greenStart + 0.30;
      if (hit) { score += 2; blip(880, 90); } else { blip(220, 110); }
      marks.set(used, hit); used++;
      updScr();
      if (used >= 6) {
        done = true; stop();
        setTimeout(() => { box.remove(); resolve(score); }, 650);
      } else {
        setTimeout(() => { placeGreen(); running = true; }, 550);
      }
    });
  });
}

// 结果动画：裂洞 → 三纠缠球「整体」穿墙入脑 → 脑内光斑 → 触碰团团
// N01/N02 只影响基础接收量，不做筛选：满分=3球完整通过；一般=3球整体逸散变小通过。
async function resultAnim(world, tier) {
  const crackBig = world.querySelector('#crackBig');
  const crackSmall = world.querySelector('#crackSmall');
  const impact = world.querySelector('#impact');
  const bounce = world.querySelector('#bounceOrbs');
  const through = world.querySelector('#throughOrbs');
  const glow = world.querySelector('#brainGlow');
  const path = world.querySelector('#brainPath');
  const mouth = world.querySelector('#ttMouth');
  const fall = world.querySelector('#fallOrbs');

  impact.setAttribute('opacity', '0');
  bounce.setAttribute('opacity', '1');
  if (tier === 'normal') crackSmall.setAttribute('opacity', '1');
  else crackBig.setAttribute('opacity', '1');
  path.setAttribute('opacity', '1');
  blip(300, 200, 0.05);
  await sleep(600);

  const small = tier === 'normal';
  // 三纠缠球作为一个整体（白+黑+灰互相缠绕），不是一颗颗白球
  const cluster = document.createElementNS(SVGNS, 'g');
  const baseR = small ? 8 : 12;
  const members = [
    { dx: 0, dy: -10, r: baseR, fill: 'url(#orbG)', label: '定义', lc: '#6b5f4d' },
    { dx: -11, dy: 7, r: baseR * 0.8, fill: '#3b3226', label: '噪音', lc: '#f4eddd' },
    { dx: 11, dy: 7, r: baseR * 0.72, fill: '#b3a892', label: '环境音', lc: '#3b3226' },
  ];
  members.forEach((m) => {
    cluster.appendChild(mkC({ cx: m.dx, cy: m.dy, r: m.r, fill: m.fill, stroke: '#3b3226', 'stroke-width': 1.2 }));
    cluster.appendChild(mkT(m.dx, m.dy + 3, m.label, m.r > 9 ? 7 : 5.5, m.lc));
  });
  // 纠缠连线
  const tie = document.createElementNS(SVGNS, 'path');
  tie.setAttribute('d', 'M0 -10 L-11 7 L11 7 Z');
  tie.setAttribute('fill', 'none'); tie.setAttribute('stroke', '#8a6d3b'); tie.setAttribute('stroke-width', '1'); tie.setAttribute('opacity', '.5');
  cluster.insertBefore(tie, cluster.firstChild);
  cluster.setAttribute('transform', 'translate(195,410)');
  through.appendChild(cluster);

  // 一般档：整体逸散——缩小 + 散出光点
  if (small) {
    for (let k = 0; k < 7; k++) {
      const sp = mkC({ cx: 195 + rand(-22, 22), cy: 470 + rand(-8, 8), r: rand(1.4, 2.6), fill: '#c9bda2' });
      through.appendChild(sp);
      const sx = Number(sp.getAttribute('cx')), sy = Number(sp.getAttribute('cy'));
      await tweenAsync(1200, (k2) => {
        sp.setAttribute('cx', String(sx + (sx - 195) * k2 * 1.6));
        sp.setAttribute('cy', String(sy - 26 * k2));
        sp.setAttribute('opacity', String(1 - k2));
      });
      sp.remove();
    }
  }

  // 整体穿墙入脑（y410 → 560），一般档同步缩小
  await tweenAsync(1700, (k) => {
    const y = 410 + (560 - 410) * k;
    const sc = small ? (1 - 0.42 * k) : 1;
    const wob = Math.sin(k * Math.PI * 3) * 4;
    cluster.setAttribute('transform', `translate(${195 + wob},${y}) scale(${sc})`);
  });
  // 入脑后留在脑内（不删除），作为连续信息流的载体
  cluster.setAttribute('transform', `translate(195,560) scale(${small ? 0.58 : 1})`);
  cluster.id = 'brainCluster';
  glow.setAttribute('opacity', '1');
  mouth.setAttribute('d', 'M184 610 Q195 620 206 610');
  blip(784, 160, 0.05);
  await sleep(900);

  // 转场：整组等比放大（头+五官一起大，不"大头贴小脸"），头顶抵屏幕上端，光球随头顶
  const headGroup = world.querySelector('#ttBody');
  const HCX = 195, HCY = 575, HR = 52;
  await tweenAsync(1400, (k) => {
    const e = k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
    const s = 1 + (3.0 - 1) * e;                 // 等比放大到3倍
    const topY = 523 + (24 - 523) * e;           // 头顶抵屏幕上端
    const cy = topY + HR * s;
    headGroup.setAttribute('transform', `translate(${HCX},${cy}) scale(${s}) translate(${-HCX},${-HCY})`);
    const y = 560 + (topY - 30 - 560) * e;       // 光球随头顶到屏幕上端
    cluster.setAttribute('transform', `translate(195,${y}) scale(${small ? 0.58 : 1})`);
  });
  await sleep(500);

  S.ballsIn = 3;            // 三纠缠球（基础接收量）
  S.dimmed = small ? 1 : 0; // 一般档整体逸散变小
  S.tier0102 = tier;
}

export async function n0102() {
  const root = el('div');
  root.style.cssText = 'position:absolute;inset:0;';
  const world = worldSVG();
  root.appendChild(world);
  mountScene(root);

  // 镜头2：三球从源头发出 → 纠缠（动画），旁白同步
  await say(INTRO, { key: true, title: 'TAPE 02' });
  await emitAnimation(world);

  // 镜头3：警告
  await say(WARN, { key: true });

  // 阻隔演示：纠缠体撞墙弹回
  const impact = world.querySelector('#impact');
  const fall = world.querySelector('#fallOrbs');
  fall.style.transition = 'transform .5s ease';
  fall.style.transform = 'translateY(34px)';   // 撞到墙顶 y446
  await sleep(520);
  impact.setAttribute('opacity', '1');
  blip(180, 140, 0.06);
  const walls = world.querySelector('#walls');
  walls.classList.add('shake');
  await sleep(700);
  walls.classList.remove('shake');
  fall.style.transform = 'translateY(-6px)';   // 弹回
  await sleep(450);

  // 玩法说明（触屏关闭）
  const how = el('div', 'center-note fade-in');
  how.textContent = HOWTO;
  root.appendChild(how);
  await new Promise((r) => { how.addEventListener('pointerdown', r, { once: true }); setTimeout(r, 6000); });
  how.remove();

  // 眼动游戏
  dimWorld(true);
  hideTape();
  const score = await eyeGame();
  dimWorld(false);

  const tier = score >= 8 ? 'full' : score > 0 ? 'normal' : 'fail';
  await modal(tier === 'full' ? '满分 · 墙挡不住了' : tier === 'normal' ? '一般 · 墙松动了' : '失败 · 团团太累了', POP[tier]);
  if (tier === 'fail') await restScene('团团需要好好休养一下……');
  await resultAnim(world, tier);   // 含转场：触碰团团→头变大→光球到头顶
}