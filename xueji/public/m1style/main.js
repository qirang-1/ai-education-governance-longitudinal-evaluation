/* 12-frame style film — paper / cassette / paper theatre.
   Tap mode is default; auto mode uses per-frame durations. */

const stage = document.getElementById('stage');
const frameEl = document.getElementById('frame');
const captionEl = document.getElementById('caption');
const tape = document.getElementById('tape');
const tapHint = document.getElementById('tapHint');
const chapterKicker = document.getElementById('chapterKicker');
const chapterName = document.getElementById('chapterName');
const chapterCount = document.getElementById('chapterCount');
const filmstrip = document.getElementById('filmstrip');
const endcard = document.getElementById('endcard');
const modeBtn = document.getElementById('modeBtn');
const modeBtn2 = document.getElementById('modeBtn2');

const FRAMES = [
  {
    id: 'F00', chapter: '序章 / 00', name: '领航员', dark: true, dur: 3.4,
    text: '你好，领航员。',
    scene: `<div class="scene f00">
      <div class="radio-window"><div class="radio-bars"><i></i><i></i><i></i><i></i></div><span>WIRELESS / 01</span></div>
      <div class="prologue">有些学习，<br>不是从翻开书开始。<small>从一条断掉的光流开始</small></div>
    </div>`
  },
  {
    id: 'F01', chapter: '序章 / 00', name: '团团', dur: 4.6,
    text: '嘿，看见了吗？这是团团。',
    scene: `<div class="scene f01" style="padding-bottom:300px">
      <div class="desk"></div>
      <div class="chair"></div>
      <div class="lamp"><span class="glow"></span><span class="shade"></span><span class="pole"></span><span class="base"></span></div>
      <div class="paper-note">今天也要<br>把这道题<br>看明白。</div>
      <div class="boy">${boySVG()}</div>
    </div>`
  },
  {
    id: 'F02', chapter: '序章 / 00', name: '课堂上', dur: 6.2,
    text: '他在学习上遇到了困难，大脑里的知识脉络被一些看不见的关卡挡住了，连意识深处的“认知光流”都失去了活力，没法把知识顺利变成自己的答案。',
    scene: `<div class="scene f02">
      <div class="room"></div>
      <div class="blackboard"></div>
      <div class="teacher"></div>
      <div class="desk"></div>
      <div class="student"></div>
      <div class="student-note"></div>
    </div>`
  },
  {
    id: 'F03', chapter: '序章 / 00', name: '一条光流', dur: 5.2,
    text: '作为朋友，我们现在要做的，就是化身意识领航员，深入他的思维通道，帮他修复这条光流，让它重新变得明亮、稳固、畅通。',
    scene: `<div class="scene f03" style="padding-bottom:260px">
      <div style="position:absolute;left:50%;top:37%;width:1px;height:42%;background:linear-gradient(180deg,transparent,#b9614a55,#c5974f88,transparent);transform:translateX(-50%)"></div>
      <div style="position:absolute;left:50%;top:38%;width:13px;height:13px;border-radius:50%;background:#c5974f;box-shadow:0 0 0 7px #c5974f1f,0 10px 24px #8f5f2b33;transform:translateX(-50%)"></div>
      <div class="k" style="position:absolute;top:59%">一条断流 / 需要领航</div>
      <div class="sub" style="position:absolute;top:64%;max-width:260px">不是把答案塞进去，<br>是把断开的路径重新接上。</div>
    </div>`
  },
  {
    id: 'F04', chapter: '序章 / 00', name: '怎么走', dur: 4.5,
    text: '准备好了吗？我们出发！',
    scene: `<div class="scene f04" style="padding-bottom:260px">
      <div class="k">MODE / 选择</div>
      <h2>你想怎样看这段旅程？</h2>
      <div class="sub">点触推进，或让画面自己走。之后随时可以切换。</div>
    </div>`,
    choice: true
  },
  {
    id: 'F05', chapter: '第一站 / N01–N02', name: '身体与情绪', dur: 4.8,
    text: '身体和情绪，是光流的第一道底座。两堵墙先挡住了光球。',
    scene: bodyScene(false)
  },
  {
    id: 'F06', chapter: '第一站 / N01–N02', name: '让光球停住', dur: 0,
    text: '点击「停」，让光球停在绿色缺口；三次机会。',
    scene: bodyScene(true),
    game: 'timing'
  },
  {
    id: 'F07', chapter: '第一站 / N01–N02', name: '墙裂开了', dur: 3.8,
    text: '墙裂开了。光球进入团团的身体。',
    scene: `<div class="scene f07" style="padding-bottom:260px">
      <div class="body-wrap">
        <div class="body-shape"><div class="brain"></div><div class="heart"></div><div class="gate red" style="top:35%"><span>生理健康</span></div><div class="gate blue" style="top:42%"><span>心理健康</span></div><div style="position:absolute;left:50%;top:58%;width:9px;height:9px;border-radius:50%;background:#c5974f;transform:translateX(-50%);box-shadow:0 0 20px #c5974f88"></div></div>
      </div>
    </div>`
  },
  {
    id: 'F08', chapter: '第二站 / N03', name: '颅骨门', dur: 4.2,
    text: '快看，团团大脑的守城将士开始接收了。不过有些内容理解不了，不让进。',
    scene: `<div class="scene f08" style="padding-bottom:260px">
      <div class="skull"><div class="door left">形象</div><div class="door right">抽象</div></div>
    </div>`
  },
  {
    id: 'F09', chapter: '第二站 / N03', name: '短链吊臂', dur: 4.4,
    text: '拖动吊臂瞄准；松手放钩。链子只有这么长。',
    scene: `<div class="scene f09" style="padding-bottom:260px">
      <div style="position:absolute;left:50%;top:31%;width:1px;height:31%;background:linear-gradient(180deg,#7a6040,#4f3b27);transform:translateX(-50%)"></div>
      <div style="position:absolute;left:50%;top:31%;width:23px;height:16px;background:#4d4335;transform:translate(-50%,-50%);border-radius:4px"></div>
      <div style="position:absolute;left:50%;top:62%;width:16px;height:12px;border:2px solid #4f3b27;border-top:0;border-radius:0 0 10px 10px;transform:translateX(-50%)"></div>
      <div class="k" style="position:absolute;top:70%">SHORT CHAIN / 30%</div>
      <div class="sub" style="position:absolute;top:74%">钩爪不横穿屏幕，<br>它从吊臂短促地落下去。</div>
    </div>`
  },
  {
    id: 'F10', chapter: '第二站 / N03', name: '勾住变化', dur: 0,
    text: '勾住变化的光球，避开乱码。三次机会。',
    scene: hookScene(),
    game: 'hook'
  },
  {
    id: 'F11', chapter: '第二站 / N03', name: '先存着', dur: 4.2,
    text: '被接住的光球进入形象门与抽象门。先帮团团存着，等他能理解时再给。',
    scene: `<div class="scene f11" style="padding-bottom:260px">
      <div class="skull" style="opacity:.7"><div class="door left" style="box-shadow:0 0 20px #c5974f33">形象</div><div class="door right" style="box-shadow:0 0 20px #6f8b7c33">抽象</div></div>
      <div style="position:absolute;left:50%;top:44%;width:9px;height:9px;border-radius:50%;background:#c5974f;box-shadow:0 0 26px #c5974faa;transform:translate(-50%,-50%)"></div>
    </div>`
  }
];

const chapters = [
  { kicker: '序章 / 00', name: '领航员' },
  { kicker: '第一站 / N01–N02', name: '身体与情绪' },
  { kicker: '第二站 / N03', name: '颅骨门' }
];

let index = 0;
let mode = 'tap';
let typing = 0;
let typeTimer = null;
let autoTimer = null;
let tapReady = false;
let busy = false;
let gameAttempts = 0;
let gameHits = 0;
let gameState = null;
let audioCtx = null;

function boySVG() {
  return `<svg viewBox="0 0 200 260" style="width:100%;height:100%;display:block;filter:drop-shadow(0 10px 12px rgba(85,52,24,.18))">
    <path d="M26 260c3-52 31-73 74-73s71 21 74 73" fill="#7d674e"/>
    <path d="M53 206c08-23 23-33 47-33s39 10 47 33c-18 10-31 14-47 14s-29-4-47-14Z" fill="#69553f" opacity=".5"/>
    <ellipse cx="100" cy="111" rx="52" ry="62" fill="#d2aa85"/>
    <path d="M47 106c-3-39 20-62 52-62 33 0 53 23 52 59-10-15-28-24-52-24-21 0-39 9-52 27Z" fill="#3b2c26"/>
    <path d="M52 82c14-24 34-34 58-33 19 1 32 10 41 27-17-6-33-8-47-6-20 3-35 10-52 29Z" fill="#4b3830"/>
    <path d="M70 111c5-3 10-3 15 0M118 111c5-3 10-3 15 0" stroke="#4c3329" stroke-width="2.4" fill="none" stroke-linecap="round"/>
    <ellipse cx="78" cy="121" rx="3.3" ry="4.2" fill="#3a2a23"/><ellipse cx="124" cy="121" rx="3.3" ry="4.2" fill="#3a2a23"/>
    <path d="M92 139c5 4 12 4 17 0" stroke="#976554" stroke-width="2.2" fill="none" stroke-linecap="round"/>
    <path d="M65 102c8-8 18-10 27-6" stroke="#5b4032" stroke-width="2" fill="none" opacity=".55"/>
    <path d="M42 195c10 6 24 9 45 9" stroke="#c5974f" stroke-width="1" fill="none" opacity=".5"/>
  </svg>`;
}

function bodyScene(game = false) {
  return `<div class="scene f05 ${game ? 'f06' : ''}" style="padding-bottom:260px">
    <div class="body-wrap"><div class="body-shape"><div class="brain"></div><div class="heart"></div>
      <div class="gate red" style="top:33%"><span>生理健康</span></div>
      <div class="gate blue" style="top:40%"><span>心理健康</span></div>
      <div class="lightline"></div>
    </div></div>
    ${game ? `<div class="timing">
      <div class="t-title">让光球停在绿色缺口</div>
      <div class="t-sub">点击「停」；每次位置随机</div>
      <div class="track" id="timingTrack"><div class="green" id="timingGreen"></div><div class="ball" id="timingBall"></div></div>
      <div class="attempts" id="timingAttempts"><i></i><i></i><i></i></div>
      <button class="t-btn" id="timingBtn">停</button>
    </div>` : ''}
  </div>`;
}

function hookScene() {
  return `<div class="scene f10" style="padding-bottom:260px">
    <div class="crane" id="hookField">
      <div class="crane-rail"></div><div class="crane-head"></div>
      <div class="chain" id="chain"></div><div class="hook" id="hook"></div>
      <div class="orb good" data-good="1" style="left:18%;top:62%">变化</div>
      <div class="orb bad" data-good="0" style="left:40%;top:74%">乱码</div>
      <div class="orb good" data-good="1" style="left:57%;top:58%">变化</div>
      <div class="orb bad" data-good="0" style="left:76%;top:76%">乱码</div>
      <div class="orb good" data-good="1" style="left:86%;top:54%">变化</div>
      <div class="attempts" id="hookAttempts"><i></i><i></i><i></i></div>
      <div class="hint">拖动吊臂 · 松手放钩</div>
    </div>
  </div>`;
}

function frameHTML(f) {
  return f.scene + (f.choice ? `<div class="choice" id="modeChoice">
    <button data-mode="tap">点触推进<small>读完一帧，轻触继续</small></button>
    <button data-mode="auto">自动播放<small>每帧按自己的长度前进</small></button>
  </div>` : '');
}

function buildStrip() {
  filmstrip.innerHTML = FRAMES.map((_, i) => `<i data-i="${i}"></i>`).join('');
}

function setChapter() {
  const f = FRAMES[index];
  chapterKicker.textContent = f.chapter;
  chapterName.textContent = f.name;
  chapterCount.textContent = `${String(index + 1).padStart(2, '0')} / 12`;
  [...filmstrip.children].forEach((el, i) => {
    el.classList.toggle('done', i < index);
    el.classList.toggle('now', i === index);
  });
}

function ensureAudio() {
  if (audioCtx) return;
  try {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    audioCtx = new Ctx();
    audioCtx.resume?.();
  } catch (_) {}
}

function hiss() {
  if (!audioCtx) return;
  const ctx = audioCtx, len = Math.floor(ctx.sampleRate * 0.9);
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len) * .18;
  const src = ctx.createBufferSource(); src.buffer = buf;
  const f = ctx.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 1200; f.Q.value = .7;
  const g = ctx.createGain(); g.gain.value = .05;
  src.connect(f); f.connect(g); g.connect(ctx.destination); src.start();
}

function click() {
  if (!audioCtx) return;
  const ctx = audioCtx, o = ctx.createOscillator(), g = ctx.createGain();
  o.type = 'sine'; o.frequency.value = 680; g.gain.value = .025;
  o.connect(g); g.connect(ctx.destination); o.start(); o.stop(ctx.currentTime + .04);
}

function paperWhoosh() {
  if (!audioCtx) return;
  const ctx = audioCtx, len = Math.floor(ctx.sampleRate * .5);
  const buf = ctx.createBuffer(1, len, ctx.sampleRate); const d = buf.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len) * .12;
  const src = ctx.createBufferSource(); src.buffer = buf;
  const f = ctx.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 900;
  const g = ctx.createGain(); g.gain.value = .035;
  src.connect(f); f.connect(g); g.connect(ctx.destination); src.start();
}

function typeCaption(text) {
  clearInterval(typeTimer);
  captionEl.innerHTML = '<p><span id="capText"></span><span class="cursor"></span></p>';
  const target = captionEl.querySelector('#capText');
  let i = 0;
  const chars = Array.from(text);
  tapReady = false;
  tapHint.classList.remove('on');
  typeTimer = setInterval(() => {
    i++;
    target.textContent = chars.slice(0, i).join('');
    if (i >= chars.length) {
      clearInterval(typeTimer);
      afterType();
    }
  }, 26);
}

function afterType() {
  const f = FRAMES[index];
  if (f.game) return;
  const min = index < 4 ? 1300 : 1600;
  if (f.choice) {
    setTimeout(() => {
      if (busy) return;
      tapReady = true;
      if (mode === 'tap') tapHint.classList.add('on');
    }, min);
    return;
  }
  setTimeout(() => {
    if (busy) return;
    tapReady = true;
    if (mode === 'tap') tapHint.classList.add('on');
    if (mode === 'auto') {
      tapHint.classList.remove('on');
      autoTimer = setTimeout(() => next(), Math.max(2800, f.dur * 1000));
    }
  }, min);
}

function clearTimers() {
  clearInterval(typeTimer);
  clearTimeout(autoTimer);
  tapReady = false;
  tapHint.classList.remove('on');
}

function paperWipe(done) {
  const el = document.createElement('div');
  el.className = 'paper-wipe';
  stage.appendChild(el);
  el.getBoundingClientRect();
  el.classList.add('on');
  paperWhoosh();
  setTimeout(() => done?.(), 430);
  setTimeout(() => el.remove(), 1100);
}

function showFrame(i, { wipe = true } = {}) {
  clearTimers();
  index = i;
  const f = FRAMES[i];
  const run = () => {
    stage.classList.toggle('dark-scene', !!f.dark);
    frameEl.className = 'frame' + (f.dark ? ' dark' : '');
    frameEl.innerHTML = frameHTML(f);
    tape.className = 'tape' + (f.dark ? ' dark' : '');
    tape.classList.toggle('hide', !!f.game);
    setChapter();
    typeCaption(f.text);
    if (i === 0) { hiss(); }
    if (i === 4) { setTimeout(() => { if (mode === 'auto') tapHint.classList.add('on'); }, 900); }
    if (i === 6) setupTiming();
    if (i === 10) setupHook();
  };
  if (wipe) {
    busy = true;
    paperWipe(run);
    setTimeout(() => { busy = false; }, 650);
  } else run();
}

function next() {
  if (busy) return;
  if (index >= FRAMES.length - 1) { endcard.classList.add('on'); return; }
  const f = FRAMES[index];
  if (f.game) return;
  busy = true;
  paperWipe(() => { busy = false; showFrame(index + 1, { wipe: false }); });
}

function nextAfterGame() {
  if (index >= 11) { endcard.classList.add('on'); return; }
  showFrame(index + 1);
}

function setupChoice() {
  const box = document.getElementById('modeChoice');
  if (!box) return;
  box.querySelectorAll('button').forEach(btn => {
    btn.addEventListener('click', e => {
      e.stopPropagation();
      mode = btn.dataset.mode;
      updateModeLabel();
      next();
    });
  });
}

/* timing */
function setupTiming() {
  const track = document.getElementById('timingTrack');
  const green = document.getElementById('timingGreen');
  const ball = document.getElementById('timingBall');
  const btn = document.getElementById('timingBtn');
  const marks = [...document.querySelectorAll('#timingAttempts i')];
  if (!track) return;
  gameAttempts = 0; gameHits = 0;
  let start = 8 + Math.random() * 50;
  let t0 = performance.now();
  let moving = true, ended = false;
  const drawZone = () => { start = 8 + Math.random() * 50; green.style.left = start + '%'; green.style.width = '30%'; };
  const loop = now => {
    if (moving) ball.style.left = (8 + ((now - t0) * 0.018) % 84) + '%';
    if (!ended) requestAnimationFrame(loop);
  };
  drawZone(); requestAnimationFrame(loop);
  btn.addEventListener('click', () => {
    if (!moving || ended) return;
    moving = false;
    const x = parseFloat(ball.style.left || '8');
    const hit = x >= start && x <= start + 30;
    marks[gameAttempts].classList.add(hit ? 'hit' : 'miss');
    if (hit) gameHits++;
    gameAttempts++;
    click();
    if (gameAttempts >= 3) {
      ended = true;
      setTimeout(() => { nextAfterGame(); }, 650);
      return;
    }
    setTimeout(() => { drawZone(); t0 = performance.now(); moving = true; }, 700);
  });
}

/* hook */
function setupHook() {
  const field = document.getElementById('hookField');
  const chain = document.getElementById('chain');
  const hook = document.getElementById('hook');
  const marks = [...document.querySelectorAll('#hookAttempts i')];
  if (!field) return;
  gameAttempts = 0; gameHits = 0;
  let angle = 90, aiming = false, busy = false, ended = false;
  const setChain = (h) => {
    const r = field.getBoundingClientRect();
    const rad = angle * Math.PI / 180;
    const dx = -Math.cos(rad) * h;
    const dy = Math.sin(rad) * h;
    chain.style.height = h + 'px';
    chain.style.transform = `translateX(-50%) rotate(${angle - 90}deg)`;
    hook.style.left = `${50 + (dx / r.width) * 100}%`;
    hook.style.top = `${13 + (dy / r.height) * 100}%`;
    hook.style.transform = 'translate(-50%,0) rotate(' + (angle - 90) + 'deg)';
  };
  const setAim = deg => {
    angle = Math.max(32, Math.min(148, deg));
    setChain(field.clientHeight * .26);
    hook.style.opacity = '.9';
  };
  const pointAngle = e => {
    const r = field.getBoundingClientRect();
    return Math.atan2(e.clientY - (r.top + r.height * .12), e.clientX - (r.left + r.width / 2)) * 180 / Math.PI;
  };
  field.addEventListener('pointerdown', e => {
    if (busy || ended) return;
    aiming = true;
    try { field.setPointerCapture?.(e.pointerId); } catch (_) {}
    setAim(pointAngle(e));
  });
  field.addEventListener('pointermove', e => { if (aiming && !busy && !ended) setAim(pointAngle(e)); });
  field.addEventListener('pointerup', e => {
    if (!aiming || busy || ended) return;
    aiming = false; setAim(pointAngle(e)); fire();
  });
  function fire() {
    if (busy || ended) return;
    busy = true;
    chain.style.transition = 'height .18s'; setChain(field.clientHeight * .38);
    hook.style.opacity = '1';
    setTimeout(() => {
      const r = field.getBoundingClientRect();
      const px = r.left + r.width / 2, py = r.top + r.height * .12;
      let best = null, diff = 16;
      field.querySelectorAll('.orb').forEach(el => {
        if (el.dataset.caught === '1') return;
        const er = el.getBoundingClientRect();
        const a = Math.atan2(er.top + er.height / 2 - py, er.left + er.width / 2 - px) * 180 / Math.PI;
        let d = Math.abs(a - angle); if (d > 180) d = 360 - d;
        if (d < diff) { diff = d; best = el; }
      });
      const hit = best && best.dataset.good === '1';
      if (best && hit) { best.dataset.caught = '1'; best.style.opacity = '0'; gameHits++; }
      if (best && !hit) { best.animate([{ transform: 'translateX(0)' }, { transform: 'translateX(-4px)' }, { transform: 'translateX(4px)' }, { transform: 'translateX(0)' }], { duration: 260 }); }
      marks[gameAttempts].classList.add(hit ? 'hit' : 'miss');
      gameAttempts++;
      click();
      setTimeout(() => {
        chain.style.transition = ''; setChain(field.clientHeight * .26); hook.style.opacity = '.9';
        if (gameAttempts >= 3) { ended = true; setTimeout(nextAfterGame, 600); return; }
        busy = false;
      }, 420);
    }, 210);
  }
  setAim(90);
}

/* mode */
function updateModeLabel() {
  modeBtn.textContent = mode === 'tap' ? '点触' : '自动';
  if (modeBtn2) modeBtn2.textContent = mode === 'tap' ? '切换为自动' : '切换为点触';
}
function toggleMode() {
  mode = mode === 'tap' ? 'auto' : 'tap';
  updateModeLabel();
  if (mode === 'auto' && tapReady && !FRAMES[index].game) {
    clearTimeout(autoTimer);
    autoTimer = setTimeout(next, 2200);
  }
  if (mode === 'tap') tapHint.classList.add('on');
}

/* events */
stage.addEventListener('click', e => {
  if (e.target.closest('button')) return;
  if (!tapReady || busy) return;
  if (FRAMES[index].choice) return;
  if (mode === 'tap') next();
});
modeBtn.addEventListener('click', e => { e.stopPropagation(); toggleMode(); });
modeBtn2?.addEventListener('click', e => { e.preventDefault(); toggleMode(); if (endcard.classList.contains('on')) { endcard.classList.remove('on'); showFrame(index); } });
document.getElementById('replay').addEventListener('click', () => { endcard.classList.remove('on'); showFrame(0); });
document.addEventListener('keydown', e => {
  if (e.key === ' ' || e.key === 'ArrowRight' || e.key === 'Enter') {
    e.preventDefault();
    if (endcard.classList.contains('on')) return;
    if (FRAMES[index].game) return;
    if (tapReady) next();
  }
  if (e.key === 'a' || e.key === 'A') toggleMode();
});

/* choice setup after frame render */
const originalShow = showFrame;
showFrame = function (i, opts) {
  originalShow(i, opts);
  setTimeout(() => {
    setupChoice();
  }, 60);
};

document.addEventListener('pointerdown', ensureAudio, { once: true });
document.addEventListener('keydown', ensureAudio, { once: true });
window.__m1style={showFrame:(i)=>showFrame(i,{wipe:false}),get index(){return index},setMode:(m)=>{mode=m;updateModeLabel();}};
buildStrip();
setChapter();
updateModeLabel();
showFrame(0, { wipe: false });
