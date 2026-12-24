import { Engine } from './engine.js?v=20261204';
import { parking5Markup, parking5Game } from './games/parking5.js?v=20261204';
import { huarongGame } from '../m1v2/games/huarong.js';
import { shelf5Markup, shelf5Game } from './games/shelf5.js?v=20261204';

const stage = document.getElementById('stage');
const e = new Engine(stage);
window.__m1 = e;

/* ---------- shared paper boy ---------- */
function boySVG() {
  return `<svg viewBox="0 0 200 260" style="width:100%;height:100%;display:block">
    <path d="M26 260c3-52 31-73 74-73s71 21 74 73" fill="#7d674e"/>
    <ellipse cx="100" cy="111" rx="52" ry="62" fill="#d2aa85"/>
    <path d="M47 106c-3-39 20-62 52-62 33 0 53 23 52 59-10-15-28-24-52-24-21 0-39 9-52 27Z" fill="#3b2c26"/>
    <path d="M70 111c5-3 10-3 15 0M118 111c5-3 10-3 15 0" stroke="#4c3329" stroke-width="2.4" fill="none" stroke-linecap="round"/>
    <ellipse cx="78" cy="121" rx="3.3" ry="4.2" fill="#3a2a23"/><ellipse cx="124" cy="121" rx="3.3" ry="4.2" fill="#3a2a23"/>
    <path d="M92 139c5 4 12 4 17 0" stroke="#976554" stroke-width="2.2" fill="none" stroke-linecap="round"/>
  </svg>`;
}

/* ---------- opening ---------- */
async function opening() {
  e.showScene(`<div class="v5-open">
    <div class="k">PROLOGUE / 领航员</div>
    <h1>有些学习，<br>不是从翻开书开始。</h1>
    <p>从一条断掉的光流开始。</p>
    <div class="portrait" id="openPortrait">
      <div class="classroom" id="openClass"><div class="board"></div><div class="teacher"></div><div class="student"></div></div>
      <div id="openBoy" style="position:absolute;inset:0">${boySVG()}</div>
    </div>
    <div class="choices" id="openChoices" style="opacity:0;pointer-events:none">
      <button class="primary" data-go="start">准备好了，出发<small>进入团团的认知通道</small></button>
      <button data-go="skip">先跳过场景，直接进入测试<small>略过模块1与反馈1</small></button>
    </div>
  </div>`);
  e.showTape();
  await e.say('你好，领航员。', { auto: 2800 });
  await e.say('嘿，看见了吗？这是团团。', { auto: 3600 });
  document.getElementById('openBoy').style.display = 'none';
  document.getElementById('openClass')?.classList.add('on');
  await e.say('他在学习上遇到了困难，大脑里的知识脉络被一些看不见的关卡挡住了，连他意识深处的“认知光流”都失去了活力，没法把知识顺利变成自己的答案。', { auto: 5200 });
  document.getElementById('openClass')?.classList.remove('on');
  document.getElementById('openBoy').style.display = 'block';
  await e.say('作为朋友，我们现在要做的，就是化身意识领航员，深入他的思维通道，帮他修复这条光流，让它重新变得明亮、稳固、畅通。', { auto: 4600 });
  await e.say('准备好了吗？我们出发！', { auto: 2600 });
  const choices = document.getElementById('openChoices');
  choices.style.opacity = '1';
  choices.style.pointerEvents = 'auto';
  const go = await new Promise(resolve => {
    choices.querySelectorAll('button').forEach(btn => btn.addEventListener('click', () => resolve(btn.dataset.go), { once: true }));
  });
  if (go === 'skip') { e.postDone('skip_to_test'); return false; }
  await e.travelTo(0, { label: 'N01–N02 · 身心健康', name: 'N01 生理健康 · N02 心理健康', hold: 2200 });
  return true;
}

/* ---------- N01/N02 ---------- */
function n12Markup() {
  return `<div class="n12">
    <div class="source">
      <div class="board"></div><div class="teacher"></div><div class="monster"></div><div class="void"></div>
    </div>
    <div class="orbs">
      <div class="orb" style="left:22%;top:10%">定义</div>
      <div class="orb dark" style="left:48%;top:23%">噪音</div>
      <div class="orb gray" style="left:70%;top:8%">环境音</div>
    </div>
    <div class="twins" id="twins">
      <div class="wall" id="wallR"><span class="label">N01 生理健康</span><span class="hole"></span></div>
      <div class="wall blue" id="wallB"><span class="label">N02 心理健康</span><span class="hole"></span></div>
    </div>
    <div class="boy" id="n12Boy"><div class="body"></div><div class="head"><div class="hair"></div><div class="eye l"></div><div class="eye r"></div><div class="mouth"></div></div></div>
  </div>`;
}

function eyeGame() {
  const scene = e.scene;
  const old = scene.querySelector('.eye-game');
  old?.remove();
  const wrap = document.createElement('div');
  wrap.className = 'eye-game';
  wrap.innerHTML = `
    <div class="eg-title">点击「停」</div>
    <div class="eg-track"><div class="eg-green"></div><div class="eg-ball"></div></div>
    <div class="eg-row"><span>余 <b id="egLeft">6</b> 次</span><span id="egMarks"></span><span>得分 <b id="egScore">0</b></span></div>
    <button id="egBtn">停</button>`;
  scene.appendChild(wrap);
  const green = wrap.querySelector('.eg-green'), ball = wrap.querySelector('.eg-ball');
  const btn = wrap.querySelector('#egBtn'), left = wrap.querySelector('#egLeft'), scoreEl = wrap.querySelector('#egScore');
  let attempts = 6, score = 0, start = 8, moving = true, t0 = performance.now(), ended = false, raf = 0;
  const marks = wrap.querySelector('#egMarks');
  const draw = () => { start = 8 + Math.random() * 52; green.style.left = start + '%'; green.style.width = '30%'; left.textContent = attempts; scoreEl.textContent = score; marks.innerHTML = Array.from({ length: 6 }, (_, i) => `<i class="${i < attempts ? '' : 'used'}"></i>`).join(''); };
  const loop = now => { if (moving) ball.style.left = (8 + ((now - t0) * .018) % 84) + '%'; if (!ended) raf = requestAnimationFrame(loop); };
  draw(); raf = requestAnimationFrame(loop);
  return new Promise(resolve => {
    btn.addEventListener('click', () => {
      if (!moving || ended) return;
      moving = false;
      const x = parseFloat(ball.style.left || '8');
      const hit = x >= start && x <= start + 30;
      if (hit) { score = Math.min(8, score + 2); e.clickSound(); }
      attempts--;
      draw();
      if (attempts <= 0) {
        ended = true; cancelAnimationFrame(raf);
        setTimeout(() => { wrap.remove(); resolve({ score, attempts: 0 }); }, 500);
        return;
      }
      setTimeout(() => { draw(); t0 = performance.now(); moving = true; }, 650);
    });
  });
}

async function n0102() {
  e.setPair();
  e.showScene(n12Markup(), 'n12');
  e.showTape();
  await e.say('老师开始讲课了，白色的是对团团有用的东西，黑色及灰色对团团没用，我们要帮助团团获取白球。', { auto: 4400 });
  await e.say('警告！警告！团团睡眠不足，精神状态不佳，我们需要帮助他放松，提振精神。', { auto: 3800 });
  e.hideTape();
  const { score } = await eyeGame();
  e.showTape();
  const tier = score >= 8 ? 'full' : score > 0 ? 'part' : 'zero';
  const title = tier === 'full' ? '身心闸门 · 打开' : tier === 'part' ? '身心闸门 · 半开' : '身心闸门 · 休养';
  if (tier === 'full') {
    await e.popup({ kind: 'good', title, text: '团团终于在你的努力下恢复了精神，这墙再也挡不了了，我们继续帮助团团来吸收光球吧。' });
  } else if (tier === 'part') {
    await e.popup({ kind: 'partial', title, text: '团团在你的努力下恢复了些许精神，这墙不再能完全挡住这些光球了' });
  } else {
    await e.popup({ kind: 'bad', title, text: '看来团团太累了，光球完全被挡在外面了，需要好好休养一下。', dim: true, rested: true });
  }
  const wallR = document.getElementById('wallR'), wallB = document.getElementById('wallB');
  wallR.className = 'wall ' + (tier === 'part' ? 'small' : 'big');
  wallB.className = 'wall blue ' + (tier === 'part' ? 'small' : 'big');
  const orbs = [...e.scene.querySelectorAll('.orbs .orb')];
  orbs.forEach((o, i) => setTimeout(() => { o.style.transition = 'top 1.2s ease, left 1.2s ease, transform 1.2s'; o.style.top = (52 + i * 7) + '%'; o.style.left = (46 + i * 3) + '%'; o.style.transform = tier === 'part' ? 'scale(.78)' : 'scale(.9)'; }, 100 + i * 80));
  await e.say(tier === 'full' ? '光球完整地穿过双墙，朝团团飞去。' : tier === 'part' ? '光球穿过小洞时被碰散了一些，变小了一点，但仍然朝团团飞去。' : '团团休养后恢复了精神，双墙也被光球冲开了。', { auto: 2800 });
  await e.travelTo(2, { label: 'N03 · 认知思维', name: 'N03 认知思维', hold: 2400 });
}

/* ---------- N03 ---------- */
function n03Markup() {
  return `<div class="n03">
    <div class="head" id="n03Head"><div class="hair"></div></div>
    <div class="doors"><div class="k">认知思维</div><div class="door left">形象</div><div class="door right">抽象</div></div>
    <div class="hookfield" id="n03Field">
      <div class="plane"></div><div class="pivot"></div>
      <div class="chain" id="n03Chain"></div><div class="hook" id="n03Hook"></div>
      <div class="orb" data-good="1" style="left:20%;top:66%">变化</div>
      <div class="orb bad" data-good="0" style="left:40%;top:78%">乱码</div>
      <div class="orb" data-good="1" style="left:57%;top:62%">变化</div>
      <div class="orb bad" data-good="0" style="left:75%;top:80%">乱码</div>
      <div class="orb" data-good="1" style="left:86%;top:60%">变化</div>
    </div>
    <div class="hud"><span>剩余 <b id="n03Left">5</b></span><span class="marks" id="n03Marks"></span><span>得分 <b id="n03Score">0</b></span></div>
    <button class="shoot" id="n03Shoot">出爪</button>
  </div>`;
}

function swingGame() {
  const field = e.scene.querySelector('#n03Field');
  const chain = e.scene.querySelector('#n03Chain');
  const hook = e.scene.querySelector('#n03Hook');
  const shoot = e.scene.querySelector('#n03Shoot');
  const left = e.scene.querySelector('#n03Left');
  const scoreEl = e.scene.querySelector('#n03Score');
  const marks = e.scene.querySelector('#n03Marks');
  let attempts = 5, score = 0, angle = 90, dir = 1, busy = false, ended = false, raf = 0;
  const updateMarks = () => { left.textContent = attempts; scoreEl.textContent = score; marks.innerHTML = Array.from({ length: 5 }, (_, i) => `<i class="${i < attempts ? '' : 'hit'}"></i>`).join(''); };
  const setChain = h => {
    const r = field.getBoundingClientRect(), rad = angle * Math.PI / 180;
    const dx = -Math.cos(rad) * h, dy = Math.sin(rad) * h;
    chain.style.height = h + 'px';
    chain.style.transform = `translateX(-50%) rotate(${angle - 90}deg)`;
    hook.style.left = `${50 + (dx / r.width) * 100}%`;
    hook.style.top = `calc(14% + ${h}px)`;
    hook.style.transform = `translate(-50%,-100%) rotate(${angle - 90}deg)`;
  };
  const loop = () => {
    if (ended) return;
    if (!busy) {
      angle += dir * .55;
      if (angle > 142) dir = -1;
      if (angle < 38) dir = 1;
      setChain(70);
    }
    raf = requestAnimationFrame(loop);
  };
  raf = requestAnimationFrame(loop);
  updateMarks();
  return new Promise(resolve => {
    shoot.addEventListener('click', () => {
      if (busy || ended) return;
      busy = true; shoot.disabled = true;
      setChain(125);
      setTimeout(() => {
        const r = field.getBoundingClientRect();
        const px = r.left + r.width / 2, py = r.top + r.height * .14;
        let best = null, diff = 18;
        field.querySelectorAll('.orb').forEach(el => {
          if (el.dataset.caught === '1') return;
          const er = el.getBoundingClientRect();
          const a = Math.atan2(er.top + er.height / 2 - py, er.left + er.width / 2 - px) * 180 / Math.PI;
          let d = Math.abs(a - angle); if (d > 180) d = 360 - d;
          if (d < diff) { diff = d; best = el; }
        });
        const hit = best && best.dataset.good === '1';
        if (best && hit) { best.dataset.caught = '1'; best.style.opacity = '0'; score += 2; }
        if (best && !hit) best.animate([{ transform: 'translateX(0)' }, { transform: 'translateX(-4px)' }, { transform: 'translateX(4px)' }, { transform: 'translateX(0)' }], { duration: 260 });
        attempts--; updateMarks(); e.clickSound();
        setTimeout(() => {
          setChain(70); busy = false; shoot.disabled = false;
          if (attempts <= 0) { ended = true; cancelAnimationFrame(raf); setTimeout(() => resolve({ score }), 450); }
        }, 360);
      }, 240);
    });
  });
}

async function n03() {
  e.setNode(2);
  e.showScene(n03Markup(), 'n03');
  e.showTape();
  await e.say('快看，团团大脑的守城将士开始接收了，不过有些内容理解不了，不让进，我们需要帮助他拉回有用的光球。', { auto: 4200 });
  e.hideTape();
  await swingGame();
  e.showTape();
  await e.say('我们先帮团团存着，等他能理解的时候再给他。', { auto: 3000 });
  await e.travelTo(3, { label: 'N04 · 意识留痕', name: 'N04 意识留痕', hold: 2400 });
}

/* ---------- N04 ---------- */
function n04Markup() {
  return `<div class="n04">
    <div class="field" id="n04Field">
      <div class="brain" id="n04Brain"><div class="eye"></div></div>
      <div class="hookline" id="n04Hook"></div>
      <div class="orb" style="left:23%;top:30%"></div>
      <div class="orb" style="left:53%;top:22%"></div>
      <div class="orb" style="left:76%;top:38%"></div>
      <div class="orb" style="left:34%;top:52%"></div>
      <div class="orb" style="left:67%;top:55%"></div>
    </div>
    <div class="hud"><span>剩余 <b id="n04Left">6</b></span><span id="n04Score">得分 0</span></div>
    <button class="attention" id="n04Btn">注意</button>
  </div>`;
}

function brainGame() {
  const field = e.scene.querySelector('#n04Field');
  const brain = e.scene.querySelector('#n04Brain');
  const hook = e.scene.querySelector('#n04Hook');
  const btn = e.scene.querySelector('#n04Btn');
  const left = e.scene.querySelector('#n04Left');
  const scoreEl = e.scene.querySelector('#n04Score');
  let attempts = 6, score = 0, x = 50, dir = 1, busy = false, ended = false, raf = 0;
  const loop = () => {
    if (ended) return;
    if (!busy) {
      x += dir * .32;
      if (x > 74) dir = -1; if (x < 26) dir = 1;
      brain.style.left = x + '%';
    }
    raf = requestAnimationFrame(loop);
  };
  raf = requestAnimationFrame(loop);
  const hud = () => { left.textContent = attempts; scoreEl.textContent = `得分 ${score}`; };
  hud();
  return new Promise(resolve => {
    btn.addEventListener('click', () => {
      if (busy || ended) return;
      busy = true; btn.disabled = true;
      hook.style.height = '45%';
      setTimeout(() => {
        const r = field.getBoundingClientRect();
        const bx = r.left + r.width * x / 100;
        let hit = false;
        field.querySelectorAll('.orb').forEach(o => {
          const or = o.getBoundingClientRect();
          const ox = or.left + or.width / 2;
          if (!o.dataset.hit && Math.abs(ox - bx) < 32) { o.dataset.hit = '1'; o.style.opacity = '.2'; hit = true; }
        });
        if (hit) score = Math.min(8, score + 2);
        attempts--; hud(); e.clickSound();
        setTimeout(() => {
          hook.style.height = '0'; busy = false; btn.disabled = false;
          if (attempts <= 0) { ended = true; cancelAnimationFrame(raf); setTimeout(() => resolve({ score }), 500); }
        }, 420);
      }, 220);
    });
  });
}

async function n04() {
  e.setNode(3);
  e.showScene(n04Markup(), 'n04');
  e.showTape();
  await e.say('团团的大脑还没有注意到这些新进来的光球，我们需要让大脑的目光投射过来，要不然他们就跑出去了。', { auto: 4200 });
  e.hideTape();
  const { score } = await brainGame();
  e.showTape();
  if (score >= 8) {
    await e.popup({ kind: 'good', title: '意识留痕 · 锚定', text: '团团终于终于注意到这些光球了，他们再也不会跑出去了，我们继续帮助团团来吸收光球吧。' });
  } else if (score > 0) {
    await e.popup({ kind: 'partial', title: '意识留痕 · 部分', text: '团团在你的努力下注意到这些光球，这些光球不会跑光了' });
  } else {
    await e.popup({ kind: 'bad', title: '意识留痕 · 休养', text: '看来团团太累了，没有注意到这些光球，需要好好休养一下。', dim: true, rested: true });
  }
  await e.travelTo(4, { label: 'N05 · 关键字词分析', name: 'N05 关键字词分析', hold: 2400 });
}

/* ---------- N05 ---------- */
const N05_ITEMS = [
  { t: '虽然但是', a: '逻辑关系词' }, { t: '无机物', a: '专业术语' },
  { t: '至少', a: '限制词' }, { t: '注意事项', a: '标记词' },
  { t: '价值', a: '专业术语' }, { t: '抽象函数', a: '专业术语' }
];

function n05Markup() {
  return `<div class="n05">
    <div class="hud"><span>剩余 <b id="n05Left">6</b></span><span>得分 <b id="n05Score">0</b></span></div>
    <div class="belt" id="n05Belt"><div class="filter"><span>筛选区</span></div><div class="fall" id="n05Card">虽然但是</div></div>
    <div class="bins" id="n05Bins">
      <button data-bin="限制词">限制词</button><button data-bin="专业术语">专业术语</button>
      <button data-bin="逻辑关系词">逻辑关系词</button><button data-bin="标记词">标记词</button>
    </div>
  </div>`;
}

function fallingGame() {
  const belt = e.scene.querySelector('#n05Belt'), card = e.scene.querySelector('#n05Card');
  const bins = [...e.scene.querySelectorAll('#n05Bins button')];
  const left = e.scene.querySelector('#n05Left'), scoreEl = e.scene.querySelector('#n05Score');
  let attempts = 6, score = 0, index = 0, active = null, ended = false, raf = 0, t0 = 0, y = 2;
  const queue = N05_ITEMS.slice().sort(() => Math.random() - .5);
  const hud = () => { left.textContent = attempts; scoreEl.textContent = score; };
  const next = () => {
    if (index >= queue.length || attempts <= 0) { ended = true; cancelAnimationFrame(raf); setTimeout(() => resolveDone({ score }), 350); return; }
    active = queue[index++];
    card.textContent = active.t;
    card.style.display = 'flex';
    y = 2; t0 = performance.now();
    card.style.top = y + '%';
  };
  let resolveDone;
  const done = new Promise(r => { resolveDone = r; });
  const loop = now => {
    if (ended) return;
    y += .0035 * (now - t0 || 16) / 16;
    if (y > 60) { attempts--; hud(); next(); }
    else card.style.top = y + '%';
    raf = requestAnimationFrame(loop);
  };
  bins.forEach(b => b.addEventListener('click', () => {
    if (!active || ended) return;
    if (b.dataset.bin === active.a) score = Math.min(8, score + 2);
    attempts--; hud(); active = null;
    card.style.display = 'none';
    setTimeout(next, 220);
  }));
  next(); raf = requestAnimationFrame(loop); hud();
  return done;
}

async function n05() {
  e.setNode(4);
  e.showScene(n05Markup(), 'n05');
  e.showTape();
  await e.say('团团的大脑注意到这些新进来的光球了，我们需要让大脑将这些光球快速分拣出来，要不然堵在传送带上，后面的光球进不来，团团的线也不够继续连着了。', { auto: 4600 });
  e.hideTape();
  const { score } = await fallingGame();
  e.showTape();
  if (score >= 8) {
    await e.popup({ kind: 'good', title: '分拣 · 有序', text: '团团分清这些光球了，可以知道送这些球去哪里了。' });
  } else if (score > 0) {
    await e.popup({ kind: 'partial', title: '分拣 · 部分', text: '团团大致分清这些光球了，可以知道部分光球该送去哪里了' });
  } else {
    await e.popup({ kind: 'bad', title: '分拣 · 休养', text: '看来团团太累了，来不及处理这些光球，需要好好休养一下。', dim: true, rested: true });
  }
  await e.travelTo(5, { label: 'N06 · 复述', name: 'N06 复述', hold: 2400 });
}

/* ---------- N06 ---------- */
async function n06() {
  e.setNode(5);
  e.showScene(`<div class="node-board"><div class="node-title">N06 复述 · 入场验收</div><div class="node-sub">车辆正在进入大脑中部的停车场</div></div>`);
  e.showTape();
  await e.say('光球终于被带进团团的大脑了，我们需要好好指挥一下这些车辆，要不然车子乱停，后面的车子进不来，光球也到不了卸货点。', { auto: 4200 });
  e.showScene(parking5Markup());
  e.hideTape();
  const park = await parking5Game(e.scene);
  e.showTape();
  await e.say('太好了，车子都停到位了，团团可以直接对着清单来找到对应光球了。接下来我们帮团团把光球卸下来吧', { auto: 3600 });
  e.hideTape();
  const hu = await huarongGame(e);
  e.showTape();
  await e.say('看来我们之前收留的光球能派上用场了，让我们把这个光球缺失的地方补上并完整呈现出来吧。这样团团就能理解并看清这份光球了，下次碰到相似的拼图部分也方便找到这个光球', { auto: 4800 });
  await e.travelTo(6, { label: 'N07 · 思维导图', name: 'N07 思维导图', hold: 2300 });
}

/* ---------- N07 ---------- */
async function n07() {
  e.setNode(6);
  e.showScene(`<div class="node-board"><div class="node-title">N07 思维导图 · 结构入库</div><div class="node-sub">分类、暂存、压缩、合并、排序</div></div>`);
  e.showTape();
  await e.say('光球终于卸下来并被重新拼装好了，入库前的记录也还记录着它的原有样子，现在要把它放进仓库里面好好存起来，现在你帮团团把光球放到对应的位置并做好记录，要不然乱乱的，浪费仓库空间还不好查看翻找。', { auto: 4800 });
  e.showScene(shelf5Markup());
  e.hideTape();
  await shelf5Game(e.scene);
  e.showTape();
  await e.say('光球终于全部有序存放到对应的位置了，货架分类清单也列好了，团团找起来更方便了。', { auto: 3400 });
  await e.say('团团开始考试了，但他还没来得及逐个清点这些光球。待他完成这次考试后，我们再来帮助他吧。', { auto: 3600 });
  e.hideTape();
  e.stage.classList.add('exam-mode');
  e.chapterKicker.textContent = 'EXAM / 考试层';
  e.chapterName.textContent = '考试层';
  e.chapterCount.textContent = 'EXAM';
  e.rail.style.opacity = '0';
  const chapterEl = e.chapter || document.querySelector('.chapter');
  if (chapterEl) chapterEl.style.opacity = '0';
  e.showScene(`<div class="exam5"><div class="eye"></div><div class="paper"></div><div class="dim"></div></div>`);
  await new Promise(r => setTimeout(r, 800));
  e.scene.querySelector('.exam5')?.classList.add('on');
  await new Promise(r => setTimeout(r, 1900));
  e.postDone('completed');
}

window.__m1test = { n0102, n03, n04, n05, n06, n07 };

/* ---------- boot ---------- */
(async () => {
  const test = new URLSearchParams(location.search).get('test');
  if (test) {
    e.mode = 'auto';
    e.modeBtn.textContent = '自动';
    if (test === 'n0102') { await n0102(); return; }
    if (test === 'tail') { await n06(); await n07(); return; }
    if (test === 'n06') { await n06(); return; }
    if (test === 'n07') { await n07(); return; }
    if (test === 'n03') { await n03(); return; }
    if (test === 'n04') { await n04(); return; }
    if (test === 'n05') { await n05(); return; }
  }
  const started = await opening();
  if (!started) return;
  await n0102();
  await n03();
  await n04();
  await n05();
  await n06();
  await n07();
})().catch(err => {
  console.error('[m1v5]', err);
  e.overlay.className = 'overlay on';
  e.overlay.innerHTML = `<div class="paper-pop"><div class="pop-k">ERROR</div><div class="pop-title">光流暂时断了</div><p>刷新页面，或点击右上角“跳过”进入测评。</p></div>`;
});
