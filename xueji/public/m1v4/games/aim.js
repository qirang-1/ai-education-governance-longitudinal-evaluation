export async function aimGame(engine) {
  const scene = engine.sceneEl;
  scene.innerHTML = `
    <div class="v4-scene"><div class="v4-aim">
      <div class="head"><b>瞄准变化光球，避开乱码</b><span>拖动瞄准 · 松手出爪</span></div>
      <div class="field" id="v4AimField">
        <div class="grid"></div><div class="pivot"></div>
        <div class="hint" id="v4AimHint">拖动 / 点击场地，改变钩爪方向</div>
        <div class="line" id="v4AimLine"><div class="hook"></div></div>
        <div class="tip">变化光球会呼吸、变形；乱码光球保持静止。</div>
      </div>
      <div class="hud"><div>剩余 <b id="v4AimLeft">5</b> 次</div><div class="score">得分 <b id="v4AimScore">0</b><span class="tr"><i id="v4AimFill"></i></span><span style="font-size:7px;color:#789a91">/ 10</span></div></div>
    </div></div>`;
  const field = scene.querySelector('#v4AimField'), line = scene.querySelector('#v4AimLine'), hint = scene.querySelector('#v4AimHint');
  const leftEl = scene.querySelector('#v4AimLeft'), scoreEl = scene.querySelector('#v4AimScore'), fill = scene.querySelector('#v4AimFill');
  const data = [
    { text: '变化', good: true, x: 16, y: 40 }, { text: '乱码', good: false, x: 36, y: 65 },
    { text: '变化', good: true, x: 53, y: 43 }, { text: '乱码', good: false, x: 69, y: 70 },
    { text: '变化', good: true, x: 80, y: 47 }, { text: '乱码', good: false, x: 24, y: 78 },
    { text: '变化', good: true, x: 62, y: 81 }
  ];
  const orbs = data.map(d => {
    const el = document.createElement('div');
    el.className = 'orb ' + (d.good ? 'good' : 'bad');
    el.style.left = d.x + '%'; el.style.top = d.y + '%'; el.dataset.good = d.good ? '1' : '0'; el.textContent = d.text;
    field.appendChild(el); return el;
  });
  let attempts = 5, score = 0, angle = 90, aiming = false, busy = false, ended = false, raf = 0;
  const hud = () => { leftEl.textContent = attempts; scoreEl.textContent = score; fill.style.width = Math.min(100, score / 10 * 100) + '%'; };
  const setAim = deg => {
    angle = Math.max(26, Math.min(154, deg));
    line.style.height = field.clientHeight * .62 + 'px';
    line.style.transform = `rotate(${angle - 90}deg)`;
  };
  const pointAngle = e => {
    const r = field.getBoundingClientRect();
    return Math.atan2(e.clientY - (r.top + r.height * .08), e.clientX - (r.left + r.width / 2)) * 180 / Math.PI;
  };
  field.addEventListener('pointerdown', e => {
    if (busy || ended) return; aiming = true; try { field.setPointerCapture?.(e.pointerId); } catch (_) {}
    setAim(pointAngle(e)); hint.textContent = '松手出爪';
  }, { passive: true });
  field.addEventListener('pointermove', e => { if (aiming && !busy && !ended) setAim(pointAngle(e)); }, { passive: true });
  field.addEventListener('pointerup', e => { if (!aiming || busy || ended) return; aiming = false; setAim(pointAngle(e)); fire(); }, { passive: true });
  field.addEventListener('pointercancel', () => { aiming = false; });
  function hit() {
    const r = field.getBoundingClientRect();
    const px = r.left + r.width / 2, py = r.top + r.height * .08;
    let best = null, diff = 14;
    orbs.forEach(el => {
      if (!el.isConnected || el.dataset.caught === '1') return;
      const er = el.getBoundingClientRect();
      const a = Math.atan2(er.top + er.height / 2 - py, er.left + er.width / 2 - px) * 180 / Math.PI;
      let d = Math.abs(a - angle); if (d > 180) d = 360 - d;
      if (d < diff) { diff = d; best = el; }
    });
    return best;
  }
  async function fire() {
    if (busy || ended) return;
    busy = true; hint.textContent = '出爪'; engine.audio.claw();
    line.style.transition = 'height .2s'; line.style.height = field.clientHeight * .82 + 'px';
    await engine.delay(240);
    const target = hit();
    if (target) {
      if (target.dataset.good === '1') { score += 2; target.dataset.caught = '1'; target.classList.add('caught'); engine.audio.good(); setTimeout(() => target.remove(), 500); }
      else engine.audio.bad();
    } else engine.audio.bad();
    attempts--; hud(); await engine.delay(360); line.style.transition = '';
    if (attempts <= 0) { ended = true; cancelAnimationFrame(raf); await engine.delay(350); resolveDone({ score }); return; }
    busy = false; hint.textContent = '拖动 / 点击场地，改变钩爪方向'; setAim(angle);
  }
  let resolveDone;
  const done = new Promise(r => { resolveDone = r; });
  const loop = now => {
    if (ended) return;
    orbs.forEach((el, i) => {
      if (!el.isConnected || el.dataset.caught === '1') return;
      const d = data[i];
      el.style.left = d.x + Math.sin(now / 1250 + i) * 2 + '%';
      el.style.top = d.y + Math.cos(now / 1500 + i) * 2 + '%';
    });
    raf = requestAnimationFrame(loop);
  };
  raf = requestAnimationFrame(loop);
  setAim(90); hud();
  return done;
}
