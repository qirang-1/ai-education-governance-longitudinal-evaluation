export async function eyeGame(engine) {
  const scene = engine.sceneEl;
  scene.innerHTML = `
    <div class="v4-scene"><div class="v4-eye">
      <div class="walls"><div class="wall r"></div><div class="wall b"></div></div>
      <div class="title">疲惫正在把光球挡在体外</div>
      <div class="sub">点击「停住」，让光球停在连续 30% 的绿色缺口里。</div>
      <div class="frame"><div class="track" id="v4Track"><div class="zone" id="v4Zone"></div><div class="ball" id="v4Ball"></div></div></div>
      <div class="hud"><div>剩余 <b id="v4Left">6</b> 次</div><div class="score">得分 <b id="v4Score">0</b><span class="tr"><i id="v4Fill"></i></span><span style="font-size:7px;color:#789a91">/ 8</span></div></div>
      <div class="act"><button class="btn" id="v4Pause">停住</button></div>
      <div class="note">失败不会中断，只会让这次光流变弱。</div>
    </div></div>`;
  const sceneEl = scene.querySelector('.v4-eye');
  const ball = scene.querySelector('#v4Ball'), zone = scene.querySelector('#v4Zone'), track = scene.querySelector('#v4Track');
  const btn = scene.querySelector('#v4Pause'), leftEl = scene.querySelector('#v4Left'), scoreEl = scene.querySelector('#v4Score'), fill = scene.querySelector('#v4Fill');
  let attempts = 6, score = 0, start = 20, moving = true, cooldown = false, raf = 0, t0 = performance.now();
  const place = () => { start = 8 + Math.random() * 54; zone.style.left = start + '%'; zone.style.width = '30%'; };
  const hud = () => { leftEl.textContent = attempts; scoreEl.textContent = score; fill.style.width = Math.min(100, score / 8 * 100) + '%'; };
  const loop = now => {
    if (moving) ball.style.left = (8 + ((now - t0) * 0.020) % 84) + '%';
    raf = requestAnimationFrame(loop);
  };
  place(); hud(); raf = requestAnimationFrame(loop);
  return new Promise(resolve => {
    btn.addEventListener('click', () => {
      if (!moving || cooldown) return;
      moving = false; cooldown = true; btn.disabled = true;
      const x = parseFloat(ball.style.left || '8');
      const hit = x >= start && x <= start + 30;
      if (hit) { score = Math.min(8, score + 2); engine.audio.good(); } else { engine.audio.bad(); track.animate([{ transform: 'translateX(0)' }, { transform: 'translateX(-4px)' }, { transform: 'translateX(4px)' }, { transform: 'translateX(0)' }], { duration: 260 }); }
      attempts--; hud();
      if (attempts <= 0) { cancelAnimationFrame(raf); setTimeout(() => resolve({ score }), 500); return; }
      setTimeout(() => { place(); t0 = performance.now(); moving = true; cooldown = false; btn.disabled = false; }, 720);
    }, { passive: true });
  });
}
