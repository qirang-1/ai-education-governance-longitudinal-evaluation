// 镜头4 · N03 认知思维（守门员）
// 信息流连续性：承接 N01/N02 移到头顶的「同一团纠缠球」→ 在门前才拆分为形象/抽象 →
// 难理解部分（乱码↔非乱码转换）被弹开/暂存 → 进门后切到「大脑内部透视图」，光球连续飘入。
// 设计意图：认知较低的测评者会下意识排挤难懂部分，这里代他们存下，N06 再自己取用。
import {
  el, say, mountScene, dimWorld, sleep, rand, clamp, loop, onCleanup,
  marksRow, S, blip, hideTape, stage, addSkip, tweenAsync,
} from '../engine.js';
import { createSpine } from '../spine.js';
import { HEAD_PATH } from '../headpath.js';

const INTRO = '快看，团团大脑的守城将士开始接收了，不过有些内容理解不了，不让进，我们需要帮助他拉回有用的光球。';
const HOWTO = '像黄金矿工那样：吊臂会左右摆动，看准时机点「出爪」放出钩子。勾住还清晰、能理解的光球就得分；已经糊成乱码的，勾回来也不算。一共 5 次。';
const STORE = '我们先帮团团存着，等他能理解的时候再给他。';
const SVGNS = 'http://www.w3.org/2000/svg';

// ---------- 外部世界：头顶 + 双门（筛分发生在这里） ----------
function worldSVG() {
  const w = el('div', 'world');
  w.style.cssText = 'position:absolute;inset:0;';
  w.innerHTML = `
  <svg viewBox="0 0 390 844" preserveAspectRatio="xMidYMid slice">
    <defs>
      <radialGradient id="orbG3" cx="35%" cy="35%"><stop offset="0%" stop-color="#fffdf4"/><stop offset="100%" stop-color="#efe3c8"/></radialGradient>
    </defs>
    <rect width="390" height="844" fill="#f6efe1"/>
    <!-- 确认版侧脸轮廓（与spine同源，无五官/无耳/无拼图），内部即脑内世界 -->
    <path d="${HEAD_PATH}" fill="#f3e3cd" stroke="#b3906a" stroke-width="3" stroke-linejoin="round"/>
    <!-- 头顶双门（骑在轮廓顶端，光球从头外进入） -->
    <path d="M120 190 Q195 160 270 190" fill="none" stroke="#8a6d3b" stroke-width="2.4"/>
    <g id="gateL">
      <rect x="128" y="170" width="44" height="34" rx="4" fill="#e7ebe9" stroke="#3b3226" stroke-width="1.6"/>
      <path d="M136 204 v-22 q14 -10 28 0 v22" fill="#f4eddd" stroke="#5d7370" stroke-width="1.2"/>
      <text x="150" y="164" text-anchor="middle" font-size="11" fill="#3b3226" font-weight="bold">形象门</text>
    </g>
    <g id="gateR">
      <rect x="182" y="170" width="44" height="34" rx="4" fill="#e7ebe9" stroke="#3b3226" stroke-width="1.6"/>
      <path d="M190 204 v-22 q14 -10 28 0 v22" fill="#f4eddd" stroke="#5d7370" stroke-width="1.2"/>
      <text x="204" y="164" text-anchor="middle" font-size="11" fill="#3b3226" font-weight="bold">抽象门</text>
    </g>
    <text x="195" y="240" text-anchor="middle" font-size="14" fill="#8a6d3b" font-weight="bold">认知思维 · 守门员</text>
    <!-- 承接的纠缠球 + 拆分后的子球 -->
    <g id="carryOrbs"></g>
    <!-- 存球罐 -->
    <g id="jar" transform="translate(320,668)">
      <path d="M0 14 q0 -10 10 -10 h26 q10 0 10 10 v40 q0 10 -10 10 h-26 q-10 0 -10 -10 Z" fill="rgba(231,235,233,.9)" stroke="#5d7370" stroke-width="1.6"/>
      <rect x="8" y="0" width="30" height="7" rx="2" fill="#8a6d3b"/>
      <text x="23" y="80" text-anchor="middle" font-size="10.5" fill="#5d7370">存球罐</text>
      <g id="jarOrbs"></g>
    </g>
    <text x="195" y="824" text-anchor="middle" font-size="12" fill="#6b5f4d">在门前才分清形象与抽象 · 难理解的先存着</text>
  </svg>`;
  return w;
}

// ---------- 大脑内部透视图（进门后的位置感） ----------
function brainInteriorSVG() {
  const w = el('div', 'world');
  w.style.cssText = 'position:absolute;inset:0;';
  w.innerHTML = `
  <svg viewBox="0 0 390 844" preserveAspectRatio="xMidYMid slice">
    <defs>
      <radialGradient id="orbG3b" cx="35%" cy="35%"><stop offset="0%" stop-color="#fffdf4"/><stop offset="100%" stop-color="#efe3c8"/></radialGradient>
      <radialGradient id="brainBg" cx="50%" cy="40%"><stop offset="0%" stop-color="#f6ece0"/><stop offset="100%" stop-color="#e7d9c8"/></radialGradient>
    </defs>
    <rect width="390" height="844" fill="url(#brainBg)"/>
    <!-- 大脑剖面轮廓（让用户明确"现在在大脑内部"） -->
    <path d="M70 300 Q60 180 160 150 Q200 120 250 150 Q340 170 330 300 Q345 420 300 520 Q260 600 195 600 Q130 600 90 520 Q45 420 70 300 Z"
      fill="rgba(240,217,192,.5)" stroke="#8a6d3b" stroke-width="2.4"/>
    <!-- 脑回纹理 -->
    <path d="M120 250 q40 -20 80 0 q40 20 80 0 M110 330 q45 -18 90 0 q45 18 90 0 M120 410 q40 -16 80 0 q40 16 80 0 M140 490 q30 -14 60 0 q30 14 60 0"
      fill="none" stroke="#c9a87c" stroke-width="1.6" opacity=".6"/>
    <path d="M195 160 L195 590" stroke="#c9a87c" stroke-width="1.4" opacity=".4" stroke-dasharray="6 5"/>
    <!-- 顶部入口（光球从这里飘入，对应门） -->
    <path d="M150 165 q45 -22 90 0" fill="none" stroke="#5d7370" stroke-width="2"/>
    <text x="195" y="140" text-anchor="middle" font-size="13" fill="#5d7370" font-weight="bold">大脑内部 · 顶部</text>
    <text x="195" y="628" text-anchor="middle" font-size="12" fill="#8a6d3b">形象球与抽象球已进门，在脑内飘荡</text>
    <!-- 飘入的光球层 -->
    <g id="brainOrbs"></g>
    <!-- 团团剪影提示（微观留存） -->
    <text x="195" y="700" text-anchor="middle" font-size="11.5" fill="#6b5f4d">你现在看到的是团团大脑里面</text>
  </svg>`;
  return w;
}

const mkG = (html) => { const g = document.createElementNS(SVGNS, 'g'); g.innerHTML = html; return g; };

// 一个光球（带类型：形象/抽象；可理解度：clear=可理解, garbled=乱码）
function orbSVG(kind, garbled, r = 12) {
  const label = kind === 'image' ? (garbled ? '乱' : '△') : (garbled ? '乱' : '术语');
  const fill = garbled ? '#4a4038' : 'url(#orbG3)';
  const lc = garbled ? '#f4eddd' : '#6b5f4d';
  return `<circle r="${r}" fill="${fill}" stroke="#3b3226" stroke-width="1.3"/><text y="4" text-anchor="middle" font-size="${r > 10 ? 8 : 6.5}" fill="${lc}">${label}</text>`;
}

export async function n03() {
  const root = el('div');
  root.style.cssText = 'position:absolute;inset:0;';
  const world = worldSVG();
  root.appendChild(world);
  mountScene(root);

  const carry = world.querySelector('#carryOrbs');
  const small = S.dimmed > 0;

  // ① 承接：穿过墙的「白+黑+灰纠缠体」从屏幕上端落到头顶门前。
  // 合理性：N01/N02 只管接收量、不筛选，意识尚未上线，噪音与有用信息一起进脑（模因污染前提）。
  const cluster = mkG(`
    <path d="M0 -10 L-11 7 L11 7 Z" fill="none" stroke="#8a6d3b" stroke-width="1" opacity=".5"/>
    <circle cx="0" cy="-10" r="12" fill="url(#orbG3)" stroke="#3b3226" stroke-width="1.2"/><text x="0" y="-6" text-anchor="middle" font-size="7" fill="#6b5f4d">定义</text>
    <circle cx="-11" cy="7" r="9" fill="#3b3226"/><text x="-11" y="10" text-anchor="middle" font-size="6" fill="#f4eddd">噪音</text>
    <circle cx="11" cy="7" r="8" fill="#b3a892"/><text x="11" y="10" text-anchor="middle" font-size="5.5" fill="#3b3226">环境音</text>`);
  const sc0 = small ? 0.58 : 1;
  cluster.setAttribute('transform', `translate(195,100) scale(${sc0})`);
  carry.appendChild(cluster);
  await sleep(300);
  // 从头顶外落到门前（y≈210）
  await tweenAsync(1300, (k) => {
    const e = k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
    cluster.setAttribute('transform', `translate(195,${100 + (210 - 100) * e}) scale(${sc0})`);
  });

  await say(INTRO, { key: true, title: 'TAPE 03' });

  // ② 门前筛分：纠缠体拆成子球。门识别的是「形象/抽象」（理解形式），不是「有用/没用」。
  // 白/黑/灰都含形象与抽象；能理解的都进门（噪音也跟着进＝模因污染），难理解的才转换弹开。
  cluster.remove();
  const children = [
    { kind: 'image', from: 'white', understand: true },
    { kind: 'abstract', from: 'white', understand: true },
    { kind: 'image', from: 'white', understand: false },   // 暂时难理解→转换弹开
    { kind: 'abstract', from: 'black', understand: true }, // 噪音但能理解→也进门
    { kind: 'image', from: 'black', understand: true },
    { kind: 'abstract', from: 'gray', understand: true },  // 环境音但能理解→也进门
    { kind: 'image', from: 'gray', understand: false },    // 暂时难理解→转换弹开
  ];
  const ringColor = { white: '#c9bda2', black: '#4a4038', gray: '#9a8f7c' };
  const childEls = children.map((c, i) => {
    const g = mkG(orbSVG(c.kind, !c.understand, 11));
    // 来源环：白浅 / 黑深 / 灰中，保留"它从哪来"的可追溯性
    const ring = document.createElementNS(SVGNS, 'circle');
    ring.setAttribute('r', '15'); ring.setAttribute('fill', 'none');
    ring.setAttribute('stroke', ringColor[c.from]);
    ring.setAttribute('stroke-width', '1.4'); ring.setAttribute('stroke-dasharray', '3 2');
    g.insertBefore(ring, g.firstChild);
    const ang = (i / children.length) * Math.PI * 2;
    g.setAttribute('transform', `translate(${195 + Math.cos(ang) * 30},${210 + Math.sin(ang) * 22})`);
    carry.appendChild(g);
    return { g, c, ang };
  });
  // 展开动画
  await tweenAsync(900, (k) => {
    childEls.forEach((ce) => {
      const rr = 30 + k * 55;
      ce.g.setAttribute('transform', `translate(${195 + Math.cos(ce.ang) * rr},${210 + Math.sin(ce.ang) * rr * 0.6})`);
    });
  });
  await sleep(400);

  // ③ 可理解的自动进门（形象→形象门，抽象→抽象门）；难理解的转换后被弹开/暂存
  for (const ce of childEls) {
    const gateX = ce.c.kind === 'image' ? 150 : 204;
    if (ce.c.understand) {
      const sx = 195 + Math.cos(ce.ang) * 85, sy = 210 + Math.sin(ce.ang) * 51;
      await tweenAsync(800, (k) => {
        ce.g.setAttribute('transform', `translate(${sx + (gateX - sx) * k},${sy + (190 - sy) * k}) scale(${1 - k * 0.5})`);
        ce.g.setAttribute('opacity', String(1 - k * 0.8));
      });
      ce.g.remove();
      blip(660, 60, 0.03);
    } else {
      // 难理解：乱码↔非乱码转换几次，然后被弹开（暂存）
      for (let f = 0; f < 3; f++) {
        ce.g.querySelector('circle:nth-of-type(2)').setAttribute('fill', f % 2 ? '#4a4038' : 'url(#orbG3)');
        await sleep(220);
      }
      const sx = 195 + Math.cos(ce.ang) * 85, sy = 210 + Math.sin(ce.ang) * 51;
      const dir = sx < 195 ? -1 : 1;
      await tweenAsync(700, (k) => {
        ce.g.setAttribute('transform', `translate(${sx + dir * 70 * k},${sy - 30 * k}) rotate(${dir * 160 * k})`);
        ce.g.setAttribute('opacity', String(1 - k));
      });
      ce.g.remove();
      blip(180, 90, 0.04);
    }
    await sleep(120);
  }

  // ④ 玩法说明 + 黄金矿工（勾回难理解/变化的球）
  const how = el('div', 'center-note fade-in');
  how.style.maxWidth = '320px';
  how.textContent = HOWTO;
  root.appendChild(how);
  await new Promise((r) => { how.addEventListener('pointerdown', r, { once: true }); setTimeout(r, 7000); });
  how.remove();

  dimWorld(true); hideTape();
  const hits = await clawGame(root);
  dimWorld(false);
  S.clawHits = hits;
  S.stored = Math.max(1, 5 - hits);
  S.orbsN04 = 4 + hits;

  // 存球入罐
  const jarOrbs = world.querySelector('#jarOrbs');
  for (let i = 0; i < Math.min(S.stored, 4); i++) {
    const c = document.createElementNS(SVGNS, 'circle');
    c.setAttribute('cx', String(12 + (i % 2) * 16)); c.setAttribute('cy', String(46 - Math.floor(i / 2) * 14));
    c.setAttribute('r', '6'); c.setAttribute('fill', '#fffdf4'); c.setAttribute('stroke', '#5d7370');
    jarOrbs.appendChild(c);
  }
  await say(STORE, { key: true });

  // ⑤ 进门后：创建贯穿后续全程的「共享大脑内部空间」，光球放入顶部区域。
  // 不再自建孤立背景——N04/N05/N06/N07/考试都在这同一个世界里，镜头平移。
  const spine = createSpine();
  spine.root.style.opacity = '0';
  spine.root.style.transition = 'opacity .9s ease';
  stage.scene.appendChild(spine.root);
  world.style.transition = 'opacity .9s ease';
  world.style.opacity = '0';
  await sleep(60);
  spine.root.style.opacity = '1';
  await spine.focus('top', { instant: true });
  await sleep(900);
  world.remove();

  // 把进门的光球放入顶部区域（世界坐标 y≈120–420），供 N04 直接承接
  const n = S.orbsN04;
  const specs = [];
  for (let i = 0; i < n; i++) {
    specs.push({ kind: i % 2 ? 'abstract' : 'image', x: rand(100, 290), y: rand(140, 420), r: 11 });
  }
  const orbs = spine.makeOrbs(specs);
  // 从入口逐个飘入
  for (const o of orbs) {
    const tx = o.x, ty = o.y;
    o.x = 195; o.y = 50;
    o.g.setAttribute('transform', 'translate(195,50) scale(0.4)');
    o.g.setAttribute('opacity', '0');
    await spine.moveOrb(o, tx, ty, 800, 1);
    o.g.setAttribute('opacity', '1');
    await sleep(120);
  }
  S.spineOrbs = orbs;   // 移交光球载体给 N04
  await sleep(800);
  return spine;          // 返回共享空间，后续各关共用
}

// ---------- 黄金矿工（参照成熟游戏重做） ----------
// 成熟手感要点：①摆锤匀速摆动（三角波，非正弦变速）；②点击后钩爪沿当前绳方向直线射出，
// 绳子可见延伸；③命中后球挂在钩尖「下方」随绳收回（不挡在钩前）；④清晰/乱码慢速转换可预判；
// ⑤命中瞬间锁定状态计分；⑥收回重量感（带球略慢）。
function clawGame(root) {
  return new Promise((resolve) => {
    const zone = el('div', 'claw-zone fade-in');
    zone.innerHTML = `
      <div class="panel" style="position:absolute;left:0;right:0;top:0;bottom:0;padding:8px;display:flex;flex-direction:column;">
        <div class="p-title"><span>飞机吊臂 · 勾能理解的光球</span><span class="scr" id="clawScr"></span></div>
        <svg id="clawSvg" viewBox="0 0 320 340" style="width:100%;flex:1;min-height:0;">
          <line x1="20" y1="30" x2="300" y2="30" stroke="#8a6d3b" stroke-width="2"/>
          <g id="orbField"></g>
          <g id="pendulum">
            <line id="rope" x1="0" y1="0" x2="0" y2="40" stroke="#6b5f4d" stroke-width="2.2"/>
            <g id="claw" transform="translate(0,40)">
              <path d="M0 0 L0 6 M-7 6 Q0 16 7 6 M-7 6 L-9 13 M7 6 L9 13" fill="none" stroke="#3b3226" stroke-width="2.4" stroke-linecap="round"/>
            </g>
            <g id="caught"></g>
          </g>
          <g id="plane"><path d="M-18 0 L18 0 L10 11 L-10 11 Z" fill="#8a6d3b"/><rect x="-5" y="-9" width="10" height="9" rx="2" fill="#6b5f4d"/><circle cx="0" cy="0" r="3" fill="#3b3226"/></g>
        </svg>
        <div class="gbtn-row">
          <button class="gbtn primary" id="clawFire" type="button">出爪</button>
        </div>
        <div id="clawMarks" style="margin-top:6px"></div>
      </div>`;
    root.appendChild(zone);
    onCleanup(() => zone.remove());
    addSkip(zone, () => { if (!done) { done = true; stop(); zone.remove(); resolve(hits); } });

    const plane = zone.querySelector('#plane');
    const pend = zone.querySelector('#pendulum');
    const rope = zone.querySelector('#rope');
    const claw = zone.querySelector('#claw');
    const caughtG = zone.querySelector('#caught');
    const field = zone.querySelector('#orbField');
    const fireBtn = zone.querySelector('#clawFire');
    const scr = zone.querySelector('#clawScr');
    const marks = marksRow(5, '次数');
    zone.querySelector('#clawMarks').appendChild(marks.wrap);

    // 球阵：清晰(形象/抽象)↔乱码 慢速转换，周期约5秒，可预判
    const orbs = [];
    const mkOrb = (x, y, kind, phase) => {
      const g = document.createElementNS(SVGNS, 'g');
      g.innerHTML = `<circle r="14" fill="url(#orbG3)" stroke="#3b3226" stroke-width="1.3"/><text y="4" text-anchor="middle" font-size="8.5" fill="#6b5f4d">${kind === 'image' ? '△' : '术语'}</text>`;
      g.setAttribute('transform', `translate(${x},${y})`);
      field.appendChild(g);
      const o = { x, y, kind, g, alive: true, phase, clear: true, caught: false };
      orbs.push(o); return o;
    };
    mkOrb(58, 195, 'image', 0); mkOrb(160, 175, 'abstract', 0.2); mkOrb(262, 200, 'image', 0.45);
    mkOrb(100, 262, 'abstract', 0.65); mkOrb(220, 265, 'image', 0.85); mkOrb(160, 305, 'abstract', 0.1);

    const PERIOD = 5000;
    const PIVOT = { x: 160, y: 30 };
    const REST = 40, MAXLEN = 300;
    const SWING_SPEED = 0.00072;   // 匀速摆（三角波），原速80%
    const AMP = 0.92;             // 摆幅约±53°
    let swingT = 0, angle = 0, t = 0, used = 0, hits = 0;
    let state = 'swing';          // swing | shoot | retract
    let ropeLen = REST, target = null, done = false;
    const updScr = () => { scr.textContent = `得分 ${hits * 2} · 余 ${5 - used} 次`; };
    updScr();

    // 三角波匀速摆：-AMP→AMP→-AMP 线性
    const triWave = (x) => { const p = ((x % 1) + 1) % 1; return p < 0.5 ? (p * 4 - 1) : (3 - p * 4); };

    const stop = loop((dt) => {
      t += dt;
      if (state === 'swing') {
        swingT += dt * SWING_SPEED;
        angle = triWave(swingT) * AMP;
      }
      const ax = PIVOT.x + Math.sin(angle) * ropeLen;
      const ay = PIVOT.y + Math.cos(angle) * ropeLen;
      plane.setAttribute('transform', `translate(${PIVOT.x},${PIVOT.y})`);
      pend.setAttribute('transform', `translate(${PIVOT.x},${PIVOT.y}) rotate(${angle * 180 / Math.PI})`);
      rope.setAttribute('y2', String(ropeLen));
      claw.setAttribute('transform', `translate(0,${ropeLen})`);

      // 清晰/乱码慢速转换（被勾住的锁定状态）
      orbs.forEach((o) => {
        if (!o.alive || o.caught) return;
        const ph = ((t / PERIOD) + o.phase) % 1;
        const clear = ph < 0.6;
        o.clear = clear;
        const txt = o.g.querySelector('text');
        const cir = o.g.querySelector('circle');
        if (clear) {
          cir.setAttribute('fill', 'url(#orbG3)');
          txt.textContent = o.kind === 'image' ? '△' : '术语';
          txt.setAttribute('fill', '#6b5f4d');
        } else {
          cir.setAttribute('fill', '#5a4f42');
          txt.textContent = '乱';
          txt.setAttribute('fill', '#f4eddd');
        }
        o.g.setAttribute('transform', `translate(${o.x},${o.y})`);
      });

      if (state === 'shoot') {
        ropeLen += dt * 0.272;   // 原速80%
        for (const o of orbs) {
          if (!o.alive || o.caught) continue;
          const dx = ax - o.x, dy = ay - o.y;
          if (dx * dx + dy * dy < 20 * 20) {
            target = o; o.caught = true;
            // 把球移到钩尖下方（caught 组，随摆锤旋转），不挡钩前
            field.removeChild(o.g);
            caughtG.appendChild(o.g);
            o.g.setAttribute('transform', `translate(0,${ropeLen + 20})`);
            state = 'retract';
            blip(660, 70);
            break;
          }
        }
        if (ropeLen > MAXLEN) state = 'retract';
      }
      if (state === 'retract') {
        const speed = target ? 0.24 : 0.368;   // 原速80%，带球略慢有重量感
        ropeLen -= dt * speed;
        if (target) target.g.setAttribute('transform', `translate(0,${ropeLen + 20})`);
        if (ropeLen <= REST) {
          ropeLen = REST;
          if (target) {
            const o = target;
            if (o.clear) {
              hits++; blip(880, 100);
              o.g.remove(); o.alive = false;
              marks.set(used, true);
            } else {
              blip(200, 120);
              // 乱码球放回原位
              caughtG.removeChild(o.g);
              field.appendChild(o.g);
              o.caught = false;
              o.g.setAttribute('transform', `translate(${o.x},${o.y})`);
              o.g.classList.add('flash-red');
              setTimeout(() => o.g && o.g.classList.remove('flash-red'), 450);
              marks.set(used, false);
            }
            target = null;
          } else {
            marks.set(used, false);
          }
          used++; updScr();
          if (used >= 5) { done = true; stop(); setTimeout(() => { zone.remove(); resolve(hits); }, 650); }
          else state = 'swing';
        }
      }
    });

    fireBtn.addEventListener('click', () => {
      if (state !== 'swing' || done) return;
      state = 'shoot'; blip(520, 60);
    });
  });
}