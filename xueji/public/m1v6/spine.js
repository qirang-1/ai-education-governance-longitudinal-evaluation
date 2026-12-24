// spine.js · 贯穿 N03 进门后到考试的「连续大脑内部空间」
// 外框＝用户确认版侧脸轮廓（参考图像素提取，无脖子/无耳/无拼图/无五官/无脑窗）。
// 轮廓内部直接是连续脑内世界（轮廓作裁剪边界）。
// 头部整体随窗口情况自动上下移动/缩放适配（resize 时重算）。
import { el, sleep, clamp, onCleanup, setNode, stampNode, stage, tweenAsync } from './engine.js';
import { HEAD_PATH } from './headpath.js';

const SVGNS = 'http://www.w3.org/2000/svg';

export const REGIONS = {
  top:     { y: 0,    h: 620,  label: '大脑内部 · 顶部', sub: '新进来的光球在这里飘荡', node: 2 },
  belt:    { y: 560,  h: 640,  label: '斜向下 · 分拣传送带', sub: '把光球分拣送往中部', node: 3 },
  parking: { y: 1140, h: 660,  label: '大脑中部 · 复述区', sub: '把光球卸下来、重新拼好', node: 4 },
  shelf:   { y: 1740, h: 660,  label: '下方 · 货架仓库', sub: '把知识有序存放起来', node: 5 },
  vision:  { y: 2340, h: 560,  label: '团团视野 · 试卷', sub: '镜头拉远，回到团团看见的世界', node: 6 },
};
export const WORLD_H = 2900;
export const PATH = [[195, 120], [195, 420], [240, 700], [280, 900], [195, 1250], [195, 1500], [195, 1900], [195, 2200], [195, 2500]];

// 确认版轮廓包围盒（屏幕坐标）：x10–380, y184–660，中心 y422
const HEAD = { x: 10, y: 184, w: 370, h: 476, cx: 195, cy: 422 };

export function createSpine() {
  const root = el('div', 'spine-root');
  root.style.cssText = 'position:absolute;inset:0;overflow:hidden;background:#f6efe1;';
  root.innerHTML = `
  <svg class="spine-svg" viewBox="0 0 390 844" preserveAspectRatio="xMidYMid slice" style="position:absolute;inset:0;width:100%;height:100%;">
    <defs>
      <clipPath id="brainWin"><path d="${HEAD_PATH}"/></clipPath>
      <radialGradient id="spBg" cx="50%" cy="30%" r="85%">
        <stop offset="0%" stop-color="#fdf7ea"/><stop offset="100%" stop-color="#f3e6cf"/>
      </radialGradient>
      <radialGradient id="spOrb" cx="35%" cy="35%">
        <stop offset="0%" stop-color="#fffdf4"/><stop offset="100%" stop-color="#efe3c8"/>
      </radialGradient>
    </defs>
    <rect width="390" height="844" fill="#f6efe1"/>
    <g class="head-shift">
      <g clip-path="url(#brainWin)">
        <rect x="${HEAD.x}" y="${HEAD.y}" width="${HEAD.w}" height="${HEAD.h}" fill="url(#spBg)"/>
        <g class="spine-world">
          ${worldArt()}
          <path class="spine-path" d="M${PATH.map(p => p.join(' ')).join(' L ')}" fill="none" stroke="#d8c4a4" stroke-width="2" stroke-dasharray="3 7" opacity=".6"/>
          <g class="spine-orbs"></g>
          <circle class="spine-guide" r="7" fill="#fff6d8" stroke="#b8963e" stroke-width="1.5" opacity="0"/>
        </g>
      </g>
      <path d="${HEAD_PATH}" fill="none" stroke="#b3906a" stroke-width="3" stroke-linejoin="round"/>
      <text class="loc-main" x="195" y="692" text-anchor="middle" font-size="14" font-weight="bold" fill="#8a6d3b" font-family="'Noto Serif SC','SimSun',serif"></text>
      <text class="loc-sub" x="195" y="710" text-anchor="middle" font-size="11" fill="#6b5f4d"></text>
    </g>
  </svg>`;

  const svg = root.querySelector('.spine-svg');
  const world = root.querySelector('.spine-world');
  const orbLayer = root.querySelector('.spine-orbs');
  const guide = root.querySelector('.spine-guide');
  const headShift = root.querySelector('.head-shift');
  const locMain = root.querySelector('.loc-main');
  const locSub = root.querySelector('.loc-sub');

  let camY = 0;
  const applyCam = () => { world.setAttribute('transform', `translate(0,${HEAD.y - camY})`); };

  // 随窗口自动适配：头部整体上下移动/缩放，保证完整落在可视区内
  const resize = () => {
    const r = root.getBoundingClientRect();
    const w = r.width, h = r.height;
    if (!w || !h) return;
    const scale = Math.max(w / 390, h / 844);
    const visH = h / scale, visW = w / scale;
    // 双向校验：头部（含下方区域标注，最低点约 y714）必须整体落进可视区。
    // 可视区中心恒为 (195,422)（slice+xMidYMid），头部中心对齐它；矮屏时按可视高再收缩。
    const halfVisH = visH / 2 - 8;
    const needBelow = Math.max(HEAD.cy - HEAD.y, 714 - HEAD.cy); // 头部下沿+标注
    const needAbove = HEAD.cy - HEAD.y;
    const fit = Math.min(1, (visW - 12) / HEAD.w, halfVisH / needBelow, halfVisH / needAbove);
    headShift.setAttribute('transform', `translate(${HEAD.cx} ${HEAD.cy}) scale(${fit}) translate(${-HEAD.cx} ${-HEAD.cy})`);
  };
  window.addEventListener('resize', resize);
  onCleanup(() => window.removeEventListener('resize', resize));
  requestAnimationFrame(resize);

  const setLoc = (key) => {
    const reg = REGIONS[key];
    locMain.textContent = reg.label;
    locSub.textContent = reg.sub;
  };
  // 表情联动保留接口（确认版轮廓不画五官，故此处置空实现）
  const setMood = () => {};

  async function focus(regionKey, { ms = 1400, instant = false } = {}) {
    const reg = REGIONS[regionKey];
    if (!reg) return;
    setLoc(regionKey);
    const target = reg.y;
    if (instant) { camY = target; applyCam(); return; }
    const from = camY;
    await tweenAsync(ms, (k) => {
      const e = k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
      camY = from + (target - from) * e;
      applyCam();
    });
    camY = target; applyCam();
  }

  async function journey(regionKey, nodeIdx, { ms = 2000 } = {}) {
    const reg = REGIONS[regionKey];
    setLoc(regionKey);
    const fromCam = camY, toCam = reg.y;
    const y0 = fromCam + 300, y1 = toCam + 300;
    const pathAt = (y) => {
      for (let i = 0; i < PATH.length - 1; i++) {
        const [x1, yy1] = PATH[i], [x2, yy2] = PATH[i + 1];
        if (y >= yy1 && y <= yy2) { const k = (y - yy1) / (yy2 - yy1 || 1); return [x1 + (x2 - x1) * k, y]; }
      }
      return [195, y];
    };
    guide.setAttribute('opacity', '1');
    const rail = stage.rail;
    const rings = rail ? [...rail.querySelectorAll('.ring')] : [];
    const spark = rail ? rail.querySelector('.spark') : null;
    const pr = rail ? rail.getBoundingClientRect() : null;
    const fromRing = rings[Math.max(nodeIdx - 1, 0)], toRing = rings[nodeIdx];
    let ry0 = 0, ry1 = 0;
    if (pr && fromRing && toRing) {
      ry0 = fromRing.getBoundingClientRect().top - pr.top + 4;
      ry1 = toRing.getBoundingClientRect().top - pr.top + 4;
      if (spark) { spark.style.top = ry0 + 'px'; spark.classList.add('on'); }
    }
    await tweenAsync(ms, (k) => {
      const e = k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
      camY = fromCam + (toCam - fromCam) * e;
      applyCam();
      const gy = y0 + (y1 - y0) * e;
      const [gx] = pathAt(gy);
      guide.setAttribute('cx', gx); guide.setAttribute('cy', gy);
      if (spark && pr) spark.style.top = (ry0 + (ry1 - ry0) * e) + 'px';
    });
    camY = toCam; applyCam();
    guide.setAttribute('opacity', '0');
    if (spark) spark.classList.remove('on');
    setNode(nodeIdx);
    if (nodeIdx > 0) stampNode(nodeIdx - 1);
  }

  function panel(cls) {
    const p = el('div', cls);
    p.style.cssText += 'position:absolute;z-index:10;';
    root.appendChild(p);
    onCleanup(() => p.remove());
    return p;
  }
  function makeOrbs(specs) {
    return specs.map((sp) => {
      const g = document.createElementNS(SVGNS, 'g');
      g.innerHTML = orbArt(sp.kind, sp.garbled, sp.r || 11);
      g.setAttribute('transform', `translate(${sp.x},${sp.y})`);
      orbLayer.appendChild(g);
      return { g, x: sp.x, y: sp.y, kind: sp.kind, r: sp.r || 11, data: sp };
    });
  }
  async function moveOrb(orb, tx, ty, ms = 1200, scaleTo = 1) {
    const sx = orb.x, sy = orb.y;
    await tweenAsync(ms, (k) => {
      const e = k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
      orb.x = sx + (tx - sx) * e; orb.y = sy + (ty - sy) * e;
      const sc = 1 + (scaleTo - 1) * e;
      orb.g.setAttribute('transform', `translate(${orb.x},${orb.y}) scale(${sc})`);
    });
    orb.x = tx; orb.y = ty;
  }
  function removeOrb(orb) { orb.g.remove(); }
  function clearOrbs() { orbLayer.innerHTML = ''; }

  applyCam();
  return { root, svg, world, orbLayer, guide, focus, journey, panel, makeOrbs, moveOrb, removeOrb, clearOrbs, setMood, resize, getCamY: () => camY, REGIONS };
}

function orbArt(kind, garbled, r) {
  const label = kind === 'image' ? (garbled ? '乱' : '△') : kind === 'abstract' ? (garbled ? '乱' : '术语') : (garbled ? '乱' : '✓');
  const fill = garbled ? '#5a4f42' : 'url(#spOrb)';
  const lc = garbled ? '#f4eddd' : '#6b5f4d';
  return `<circle r="${r}" fill="${fill}" stroke="#3b3226" stroke-width="1.2"/>
    <circle cx="${-r * 0.3}" cy="${-r * 0.3}" r="${r * 0.22}" fill="#fff" opacity=".5"/>
    <text y="${r * 0.32}" text-anchor="middle" font-size="${r * 0.62}" fill="${lc}">${label}</text>`;
}

// 内部世界：柔和暖色台地，各节点在脑内不同位置
function worldArt() {
  const bay = (y0, h, tint) => `
    <rect x="70" y="${y0 + 20}" width="250" height="${h - 40}" rx="26" fill="${tint}" opacity=".5"/>
    <path d="M90 ${y0 + 60} q40 -10 80 0 q40 10 80 0" fill="none" stroke="#e0cdb0" stroke-width="1.4" opacity=".6"/>`;
  return `
  ${bay(0, 620, '#f7ecd8')}
  ${bay(560, 640, '#f2e7d2')}
  ${bay(1140, 660, '#f7ecd8')}
  ${bay(1740, 660, '#f2e7d2')}
  ${bay(2340, 560, '#f7ecd8')}

  <path d="M140 40 q55 -26 110 0" fill="none" stroke="#8a6d3b" stroke-width="2.4"/>
  <text x="195" y="86" text-anchor="middle" font-size="12" fill="#8a6d3b">↑ 光球从门进来</text>
  <g><rect x="280" y="120" width="46" height="34" rx="4" fill="#f4eddd" stroke="#8a6d3b" stroke-width="1.4"/>
    <path d="M288 154 v-22 q15 -10 30 0 v22" fill="none" stroke="#8a6d3b" stroke-width="1.1"/>
    <text x="303" y="172" text-anchor="middle" font-size="9.5" fill="#8a6d3b">逸散口</text></g>

  <path d="M80 640 L310 760" stroke="#b3a892" stroke-width="14" opacity=".5" stroke-linecap="round"/>
  <path d="M80 640 L310 760" stroke="#8a6d3b" stroke-width="2" stroke-dasharray="9 7"/>

  <rect x="70" y="1180" width="250" height="120" rx="8" fill="rgba(231,235,233,.5)" stroke="#8fa3a0" stroke-width="1.6"/>
  <rect x="100" y="1320" width="190" height="180" rx="8" fill="rgba(250,245,233,.7)" stroke="#8a6d3b" stroke-width="1.6"/>
  <text x="195" y="1310" text-anchor="middle" font-size="11" fill="#8a6d3b">车厢 · 重整光球</text>

  <rect x="70" y="1800" width="250" height="300" rx="8" fill="rgba(250,245,233,.6)" stroke="#8a6d3b" stroke-width="1.6"/>
  ${[0, 1, 2].map(i => `<path d="M82 ${1860 + i * 80} h226" stroke="#c9a87c" stroke-width="1.6"/>`).join('')}

  <path d="M80 2480 Q195 2400 310 2480 Q195 2560 80 2480 Z" fill="#faf5e9" stroke="#3b3226" stroke-width="2"/>
  <circle cx="195" cy="2480" r="24" fill="#e8d5b5" stroke="#3b3226" stroke-width="1.5"/>
  <circle cx="195" cy="2480" r="9" fill="#3b3226"/>
  <rect x="120" y="2580" width="150" height="190" rx="4" fill="#fdfaf2" stroke="#8a6d3b" stroke-width="1.5"/>
  <text x="195" y="2608" text-anchor="middle" font-size="12" fill="#3b3226" font-weight="bold">期末测验</text>
  <path d="M136 2630 h118 M136 2652 h118 M136 2674 h90 M136 2696 h118 M136 2718 h70" stroke="#c9bda2" stroke-width="1.5"/>`;
}