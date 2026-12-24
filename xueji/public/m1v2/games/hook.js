import { brainSVG } from '../characters.js';

export async function hookGame(engine) {
  const scene = engine.sceneEl;
  scene.innerHTML = `
    <div class="scene-layer lens5-scene">
      <div class="top-orbs" id="hookOrbs"></div>
      <div class="brain-stage moving" id="brainStage">${brainSVG()}</div>
      <div class="eye-line" id="eyeLine"></div>
      <div class="hook-head" id="hookHead"></div>
      <div class="hud">剩余 <b id="hookLeft">6</b> 次<div style="margin-top:7px">得分 <b id="hookScore">0</b><span class="score-track"><i id="hookFill"></i></span><span style="font-size:8px;color:#7f9e96"> / 8</span></div></div>
      <div style="position:absolute;left:16px;right:16px;top:calc(108px + env(safe-area-inset-top,0px));text-align:center;font-size:10px;color:#b8d5cc;z-index:6">点击出钩，勾中光球得分。</div>
      <button class="attention-btn" id="attentionBtn">注意</button>
    </div>`;

  const orbBox = scene.querySelector('#hookOrbs');
  const line = scene.querySelector('#eyeLine');
  const head = scene.querySelector('#hookHead');
  const btn = scene.querySelector('#attentionBtn');
  const leftEl = scene.querySelector('#hookLeft');
  const scoreEl = scene.querySelector('#hookScore');
  const fill = scene.querySelector('#hookFill');
  const orbs = [];
  for (let i = 0; i < 7; i++) {
    const o = document.createElement('div');
    o.className = 'orb white small';
    o.style.left = `${10 + Math.random() * 78}%`;
    o.style.top = `${12 + Math.random() * 54}%`;
    o.dataset.x = String(10 + Math.random() * 78);
    o.dataset.phase = String(Math.random() * Math.PI * 2);
    orbBox.appendChild(o);
    orbs.push(o);
  }

  let attempts = 6;
  let score = 0;
  let busy = false;
  let ended = false;
  let t0 = performance.now();
  let raf = 0;

  const loop = now => {
    if (ended) return;
    orbs.forEach(o => {
      if (!o.isConnected) return;
      const base = Number(o.dataset.x);
      const phase = Number(o.dataset.phase);
      const x = base + Math.sin((now - t0) / 1100 + phase) * 6;
      o.style.left = `${Math.max(7, Math.min(89, x))}%`;
    });
    raf = requestAnimationFrame(loop);
  };
  raf = requestAnimationFrame(loop);

  function hit() {
    let found = null;
    orbs.forEach(o => {
      if (!o.isConnected) return;
      const x = parseFloat(o.style.left || '50');
      if (Math.abs(x - 50) < 15) found = o;
    });
    return found;
  }

  function tickHud() {
    leftEl.textContent = String(attempts);
    scoreEl.textContent = String(score);
    fill.style.width = `${Math.min(100, score / 8 * 100)}%`;
  }

  return new Promise(resolve => {
    btn.addEventListener('click', async () => {
      if (busy || ended) return;
      busy = true;
      btn.disabled = true;
      line.style.height = '21%';
      head.style.opacity = '1';
      head.style.transform = 'translate(-50%,0)';
      await engine.delay(230);
      const target = hit();
      if (target) {
        score = Math.min(8, score + 2);
        engine.audio.good();
        target.style.transition = 'transform .55s,opacity .55s';
        target.style.transform = 'translate(-50%,120px) scale(.7)';
        target.style.opacity = '0';
        setTimeout(() => target.remove(), 600);
      } else {
        engine.audio.bad();
      }
      attempts -= 1;
      tickHud();
      await engine.delay(380);
      line.style.height = '0';
      head.style.opacity = '0';
      if (attempts <= 0) {
        ended = true;
        cancelAnimationFrame(raf);
        btn.disabled = true;
        await engine.delay(350);
        resolve({ score });
      } else {
        busy = false;
        btn.disabled = false;
      }
    }, { passive: true });
  });
}
