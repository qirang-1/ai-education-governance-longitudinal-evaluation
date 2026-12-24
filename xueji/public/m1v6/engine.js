// m1v6 engine · 共享舞台 / 无线电 / 帧节奏 / 节点流转 / 状态账本
export const $ = (sel, root = document) => root.querySelector(sel);
export const el = (tag, cls, html) => {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  if (html != null) n.innerHTML = html;
  return n;
};
export const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
export const rand = (a, b) => a + Math.random() * (b - a);
export const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

// ---------- 状态账本（跨节点因果） ----------
export const S = {
  tier0102: null,      // full | normal | fail
  ballsIn: 6,          // 穿墙白球数
  dimmed: 0,           // 一般档黯淡球数
  clawHits: 0,         // N03 勾中数
  stored: 0,           // 存球罐
  orbsN04: 0,          // 脑内漂球 = 4 + clawHits
  anchored: 0,         // N04 丝线连接数
  tier04: null,
  cars: 4,             // N05 装配车
  tier05: null,
  jammed: false,       // 一般档堵带
  shelfOk: false,      // N07 通关
  shelfList: [],       // 清单
  mode: 'tap',         // tap | auto
};

// ---------- 音频（电流声/提示音，手势后初始化） ----------
let AC = null;
export function audioInit() {
  if (!AC) { try { AC = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { /* 无音频环境 */ } }
  if (AC && AC.state === 'suspended') AC.resume();
}
export function buzz(ms = 420) {
  if (!AC) return;
  const t = AC.currentTime;
  const buf = AC.createBuffer(1, AC.sampleRate * ms / 1000, AC.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.exp(-i / (d.length * 0.35));
  const src = AC.createBufferSource(); src.buffer = buf;
  const g = AC.createGain(); g.gain.value = 0.05;
  const f = AC.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 2400; f.Q.value = 0.8;
  src.connect(f); f.connect(g); g.connect(AC.destination); src.start(t);
}
export function blip(freq = 660, ms = 90, vol = 0.05) {
  if (!AC) return;
  const t = AC.currentTime;
  const o = AC.createOscillator(); o.type = 'sine'; o.frequency.value = freq;
  const g = AC.createGain();
  g.gain.setValueAtTime(vol, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + ms / 1000);
  o.connect(g); g.connect(AC.destination); o.start(t); o.stop(t + ms / 1000 + 0.02);
}

// ---------- 舞台引用 ----------
export const stage = {
  scene: null, tape: null, caption: null, tapHint: null, overlay: null,
  travel: null, travelDot: null, travelLabel: null, rail: null,
  kicker: null, name: null, blackout: null, endcard: null,
};
export function bindStage() {
  stage.scene = $('#scene'); stage.tape = $('#tape'); stage.caption = $('#caption');
  stage.tapHint = $('#tapHint'); stage.overlay = $('#overlay'); stage.travel = $('#travel');
  stage.travelDot = $('#travelDot'); stage.travelLabel = $('#travelLabel'); stage.rail = $('#rail');
  stage.kicker = $('#chapterKicker'); stage.name = $('#chapterName');
  stage.blackout = $('#blackout'); stage.endcard = $('#endcard');
}

// ---------- 节点轨道 ----------
export const NODES = [
  { id: 'n0102', kicker: '关卡 / 01–02', name: 'N01 生理健康 · N02 心理健康' },
  { id: 'n03', kicker: '关卡 / 03', name: 'N03 认知思维' },
  { id: 'n04', kicker: '关卡 / 04', name: 'N04 意识留痕' },
  { id: 'n05', kicker: '关卡 / 05', name: 'N05 关键字词分析' },
  { id: 'n06', kicker: '关卡 / 06', name: 'N06 复述' },
  { id: 'n07', kicker: '关卡 / 07', name: 'N07 思维导图' },
  { id: 'tail', kicker: '终章 / 考试', name: '考试层' },
];
let railRings = [], railSpark = null, curNode = -1;
export function buildRail() {
  stage.rail.innerHTML = '';
  railRings = NODES.map((n) => {
    const r = el('span', 'ring'); r.title = n.name; stage.rail.appendChild(r); return r;
  });
  railSpark = el('span', 'spark'); stage.rail.appendChild(railSpark);
}
export function setNode(idx, { silent = false } = {}) {
  curNode = idx;
  railRings.forEach((r, i) => {
    r.classList.toggle('cur', i === idx);
    r.classList.toggle('done', i < idx);
  });
  if (!silent && idx >= 0 && idx < NODES.length) {
    stage.kicker.textContent = NODES[idx].kicker;
    stage.name.textContent = NODES[idx].name;
  }
  if (idx >= 0 && railRings[idx]) {
    const rr = railRings[idx].getBoundingClientRect();
    const pr = stage.rail.getBoundingClientRect();
    railSpark.style.top = (rr.top - pr.top + rr.height / 2 - 4.5) + 'px';
    railSpark.classList.add('on');
  }
}
export function stampNode(idx) {
  if (railRings[idx]) { railRings[idx].classList.add('done'); railRings[idx].classList.remove('cur'); }
}

// ---------- 无线电（观察者声音，底部磁带机） ----------
let sayToken = 0;
export function tapeShow(on = true) { stage.tape.classList.toggle('hidden', !on); }
export function hideTape() { tapeShow(false); }

// 逐字打字 + 点触推进。返回 Promise。
// 关键修复：点击在「打字中 / 最短阅读 / 等待点触」任一阶段都有效，绝不吞点击。
//  - 打字中点击 → 立即补全整句并推进；
//  - 关键帧(key)：补全后仍需一次确认点击才推进（防止误触跳过剧情）；
//  - 非关键帧：补全后停留约0.5秒自动推进；
//  - 自动模式：按每帧时长自动推进，点击可提前。
export async function say(text, { autoMs = null, key = false, title = null } = {}) {
  const token = ++sayToken;
  tapeShow(true);
  if (title) $('#tapeTitle').textContent = title;
  stage.tape.classList.add('speaking');
  stage.tapHint.classList.remove('on');
  stage.caption.textContent = '';
  const chars = [...text];
  const speed = 55;
  let tapped = false;
  const onDown = (ev) => {
    const tgt = ev.target;
    // 忽略真正的功能按钮（模式/跳过/游戏按钮），但磁带机区域与空白处的点击都算推进
    if (tgt && typeof tgt.closest === 'function' && tgt.closest('button') && !tgt.closest('.tape')) return;
    tapped = true;
  };
  document.addEventListener('pointerdown', onDown, true);

  // 打字循环：点击则立即补全
  for (let i = 0; i < chars.length; i++) {
    if (token !== sayToken) { document.removeEventListener('pointerdown', onDown, true); return; }
    if (tapped) { stage.caption.textContent = text; break; }
    stage.caption.textContent += chars[i];
    await sleep(speed);
  }
  stage.tape.classList.remove('speaking');
  if (token !== sayToken) { document.removeEventListener('pointerdown', onDown, true); return; }
  stage.caption.textContent = text;

  if (S.mode === 'auto' && !key) {
    const wait = autoMs != null ? autoMs : clamp(chars.length * 90, 3000, 6000) - chars.length * speed;
    const t0 = performance.now();
    while (performance.now() - t0 < wait) {
      if (token !== sayToken || tapped) break;
      await sleep(60);
    }
    document.removeEventListener('pointerdown', onDown, true);
    return;
  }

  // 点触模式：补全后进入阅读停留，期间点击有效
  tapped = false;
  stage.tapHint.classList.add('on');
  const minRead = key ? 900 : 450;
  const t1 = performance.now();
  while (performance.now() - t1 < minRead) {
    if (token !== sayToken) break;
    if (tapped) break;
    await sleep(50);
  }
  if (token !== sayToken) { document.removeEventListener('pointerdown', onDown, true); stage.tapHint.classList.remove('on'); return; }

  if (key && !tapped) {
    // 关键帧：阅读停留内没点过 → 等待一次确认点击（读完再点）
    await new Promise((resolve) => {
      const h = (ev) => {
        const tgt = ev.target;
        if (tgt && typeof tgt.closest === 'function' && tgt.closest('button') && !tgt.closest('.tape')) return;
        document.removeEventListener('pointerdown', h, true);
        resolve();
      };
      document.addEventListener('pointerdown', h, true);
    });
  }
  stage.tapHint.classList.remove('on');
  document.removeEventListener('pointerdown', onDown, true);
}
export function cancelSay() { sayToken++; stage.tape.classList.remove('speaking'); stage.tapHint.classList.remove('on'); }

// ---------- 弹窗（结果卡） ----------
export function modal(title, text, btnText = '继续') {
  return new Promise((resolve) => {
    stage.overlay.innerHTML = '';
    const m = el('div', 'modal fade-in');
    const h = el('h3'); h.textContent = title;
    const p = el('div', 'mtext'); p.textContent = text;
    const b = el('button'); b.type = 'button'; b.textContent = btnText;
    const hint = el('div', 'mhint'); hint.textContent = '读完再点，画面会随之变化';
    m.append(h, p, hint, b);
    stage.overlay.appendChild(m);
    stage.overlay.classList.add('on');
    b.addEventListener('click', () => {
      blip(520, 70);
      stage.overlay.classList.remove('on');
      stage.overlay.innerHTML = '';
      resolve();
    }, { once: true });
  });
}

// ---------- 每关跳过按钮（保证任何一关都能跳过继续） ----------
export function addSkip(zone, onSkip) {
  const b = el('button', 'gbtn warn');
  b.type = 'button'; b.textContent = '跳过本关';
  b.style.cssText = 'position:absolute;right:8px;top:8px;z-index:30;font-size:12px;padding:4px 10px;min-height:32px;';
  b.addEventListener('click', onSkip, { once: true });
  zone.classList.add('has-skip');
  zone.appendChild(b);
  return b;
}

// ---------- 三者呼应结果卡：一句连贯润色叙事 ----------
// 把"信息现在怎样 + 团团怎样 + 缺了这一环会怎样"织成一句自然的话，不三行隔离。
export function echoCard(title, narrative, btnText = '继续') {
  return new Promise((resolve) => {
    stage.overlay.innerHTML = '';
    const m = el('div', 'modal fade-in');
    const h = el('h3'); h.textContent = title;
    const p = el('div', 'mtext');
    p.style.cssText = 'font-size:14px;line-height:1.8;';
    p.textContent = narrative;
    const b = el('button'); b.type = 'button'; b.textContent = btnText;
    m.append(h, p, b);
    stage.overlay.appendChild(m);
    stage.overlay.classList.add('on');
    b.addEventListener('click', () => {
      blip(520, 70);
      stage.overlay.classList.remove('on');
      stage.overlay.innerHTML = '';
      resolve();
    }, { once: true });
  });
}

// ---------- 转场：离站 → 穿门 → 下一空间展开 ----------
export async function travel(toIdx, label, { ms = 3200 } = {}) {
  cancelSay(); hideTape();
  const t = stage.travel;
  t.classList.add('on');
  stage.travelLabel.textContent = label || (NODES[toIdx] ? NODES[toIdx].name : '');
  // 光点沿轨道从当前环滑向下一环
  const pr = stage.rail.getBoundingClientRect();
  const from = railRings[Math.max(curNode, 0)] ? railRings[Math.max(curNode, 0)].getBoundingClientRect() : null;
  const to = railRings[toIdx] ? railRings[toIdx].getBoundingClientRect() : null;
  if (from && to) {
    const y0 = from.top - pr.top + from.height / 2 - 7;
    const y1 = to.top - pr.top + to.height / 2 - 7;
    railSpark.style.top = y0 + 'px'; railSpark.classList.add('on');
    const dur = ms * 0.55;
    await tweenAsync(dur, (k) => {
      const e = k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
      railSpark.style.top = (y0 + (y1 - y0) * e) + 'px';
    });
  } else { await sleep(ms * 0.5); }
  // 穿门
  t.classList.add('mid');
  stage.travelLabel.classList.add('on');
  blip(392, 160, 0.04);
  await sleep(ms * 0.25);
  // 到达后才切节点名
  setNode(toIdx);
  stampNode(toIdx - 1 >= 0 ? toIdx - 1 : 0);
  await sleep(ms * 0.2);
  stage.travelLabel.classList.remove('on');
  t.classList.remove('mid', 'on');
  railSpark.classList.remove('on');
}

// ---------- 场景管理 ----------
let cleanupFns = [];
export function onCleanup(fn) { cleanupFns.push(fn); }
export function clearScene() {
  cleanupFns.forEach((f) => { try { f(); } catch (e) { /* noop */ } });
  cleanupFns = [];
  cancelSay();
  stage.scene.innerHTML = '';
  stage.scene.classList.remove('dim-world');
  stage.overlay.classList.remove('on');
  stage.overlay.innerHTML = '';
}
export function mountScene(node) { clearScene(); stage.scene.appendChild(node); }
export function dimWorld(on = true) { stage.scene.classList.toggle('dim-world', on); }

// ---------- rAF 循环 / 补间工具（统一限帧 + 后台暂停） ----------
// 默认 30fps 上限；调试可用 window.__XJ_FPS 覆盖。
// 所有 loop 与 tween 共用一个 rAF 驱动器：document.hidden 时整体停摆，
// visibilitychange 恢复时重置时间戳，避免恢复瞬间 dt 巨大导致物体瞬移。
export const FPS_CAP = 30;
const frameInterval = () => {
  const f = Number(window.__XJ_FPS);
  return 1000 / (Number.isFinite(f) && f > 0 ? f : FPS_CAP);
};
const rafJobs = new Set();
let rafId = null, lastFrame = performance.now(), acc = 0;
function ensureRaf() {
  if (rafId == null && rafJobs.size > 0 && !document.hidden) rafId = requestAnimationFrame(rafTick);
}
function rafTick(now) {
  rafId = null;
  if (document.hidden) return; // 后台：不再续帧
  acc += Math.min(100, now - lastFrame);
  lastFrame = now;
  const interval = frameInterval();
  if (acc >= interval) {
    const raw = acc; // 真实经过时间（补间用，保证时长）
    const dt = Math.min(50, raw); // 保持原 loop 的 dt=min(50,经过时间) 语义
    acc = Math.min(raw - interval, interval); // 丢弃积压，不做追帧
    for (const job of [...rafJobs]) job(dt, now, raw);
  }
  ensureRaf();
}
document.addEventListener('visibilitychange', () => {
  const root = document.documentElement;
  if (document.hidden) {
    root.classList.add('xj-paused'); // CSS 无限动画一并暂停
    if (rafId != null) { cancelAnimationFrame(rafId); rafId = null; }
  } else {
    root.classList.remove('xj-paused');
    lastFrame = performance.now(); acc = 0; // 重置时间戳
    ensureRaf();
  }
});

export function loop(fn) {
  let alive = true;
  const job = (dt, now) => { if (alive) fn(dt, now); };
  rafJobs.add(job); ensureRaf();
  const stop = () => { alive = false; rafJobs.delete(job); };
  onCleanup(stop);
  return stop;
}

// 补间：duration 毫秒，onStep(k) 收到 0→1 线性进度（缓动由调用方计算，保持原视觉）。
// 与 loop 共用限帧/后台暂停；后台时间不计入进度，恢复后从暂停处继续。
export function tween(duration, onStep, onDone) {
  let elapsed = 0, alive = true;
  const job = (dt, now, raw) => {
    if (!alive) return;
    elapsed += raw; // 用真实时间累计，卡帧时补间时长仍与原动画一致
    const k = clamp(elapsed / duration, 0, 1);
    onStep(k);
    if (k >= 1) { alive = false; rafJobs.delete(job); if (onDone) onDone(); }
  };
  rafJobs.add(job); ensureRaf();
  return () => { alive = false; rafJobs.delete(job); };
}
export const tweenAsync = (duration, onStep) => new Promise((res) => tween(duration, onStep, res));

// ---------- 运行错误记录（QA） ----------
export const ERRORS = [];
window.addEventListener('error', (e) => {
  ERRORS.push({ msg: String(e.message), src: e.filename, line: e.lineno, col: e.colno, stack: e.error && e.error.stack ? String(e.error.stack).slice(0, 600) : '' });
});
window.addEventListener('unhandledrejection', (e) => {
  ERRORS.push({ msg: 'unhandledrejection: ' + String(e.reason && e.reason.message || e.reason), stack: e.reason && e.reason.stack ? String(e.reason.stack).slice(0, 600) : '' });
});

// ---------- 完成 / 跳过 ----------
export function postDone(reason) {
  try { window.parent.postMessage({ type: 'tuantuan:module1-done', reason }, '*'); } catch (e) { /* noop */ }
}
export function showEndcard(onClick) {
  stage.endcard.classList.add('on');
  $('#toTest').addEventListener('click', onClick, { once: true });
}

// ---------- 游戏通用：纸面刻痕计分 ----------
export function marksRow(total, label = '剩余') {
  const w = el('div', 'marks');
  const lab = el('span', 'scr'); lab.textContent = label;
  w.appendChild(lab);
  const dots = [];
  for (let i = 0; i < total; i++) { const d = el('span', 'mark left'); w.appendChild(d); dots.push(d); }
  return { wrap: w, dots, set(i, hit) { dots[i].classList.remove('left'); dots[i].classList.add(hit ? 'hit' : 'miss'); } };
}

// ---------- 团团 SVG（纸雕简图，可复用） ----------
export function tuantuanSVG({ mood = 'calm', id = '' } = {}) {
  const mouth = mood === 'happy' ? 'M186 464 Q195 472 204 464' : mood === 'tired' ? 'M187 466 Q195 460 203 466' : 'M188 464 Q195 467 202 464';
  const eyes = mood === 'tired'
    ? '<path d="M180 448 q5 4 10 0 M200 448 q5 4 10 0" stroke="#3b3226" stroke-width="1.6" fill="none"/>'
    : '<circle cx="184" cy="448" r="3" fill="#3b3226"/><circle cx="206" cy="448" r="3" fill="#3b3226"/>';
  return `<g ${id ? `id="${id}"` : ''} class="tt">
    <circle cx="195" cy="452" r="34" fill="#e8d5b5" stroke="#3b3226" stroke-width="1.6"/>
    ${eyes}
    <path d="${mouth}" fill="none" stroke="#3b3226" stroke-width="1.4"/>
    <path d="M163 560 Q160 496 195 490 Q230 496 227 560 Q212 574 195 574 Q178 574 163 560 Z" fill="#e8d5b5" stroke="#3b3226" stroke-width="1.6"/>
    <path d="M170 520 Q195 530 220 520" fill="none" stroke="#c9bda2" stroke-width="1.2"/>
  </g>`;
}

// ---------- 休养暗场（失败档共用，自动继续不黑屏锁死） ----------
export async function restScene(text = '团团需要好好休养一下……') {
  const v = el('div', 'rest-veil fade-in');
  v.innerHTML = `<svg class="rest-tt" viewBox="140 400 110 110">${tuantuanSVG({ mood: 'happy' })}</svg><p></p>`;
  v.querySelector('p').textContent = text;
  stage.scene.appendChild(v);
  onCleanup(() => v.remove());
  await sleep(2500);
  v.remove();
}