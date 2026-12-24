/* N03 · 认知思维
   Not a "click the only button" claw. The player drags to aim the hook,
   reads the morphing orbs, and releases to shoot. */
export async function clawAimGame(engine) {
  const scene = engine.sceneEl;
  scene.innerHTML = `
    <div class="claw-v3">
      <div class="claw-copy"><b>瞄准变化光球，避开乱码</b><span>拖动瞄准 · 松手出爪 · 出爪后才判定</span></div>
      <div class="claw-field" id="clawField">
        <div class="claw-grid"></div>
        <div class="pivot"></div>
        <div class="aim-tip" id="aimTip">拖动 / 点击场地，改变钩爪方向</div>
        <div class="aim-line" id="aimLine"><div class="aim-hook"></div></div>
        <div class="claw-hint">变化光球会呼吸、变形；乱码光球保持静止。</div>
      </div>
      <div class="claw-hud">
        <div>剩余 <b id="clawLeft">5</b> 次</div>
        <div class="claw-score">得分 <b id="clawScore">0</b><span class="track"><i id="clawFill"></i></span><span style="font-size:8px;color:#789a91">/ 10</span></div>
      </div>
    </div>`;

  const field = scene.querySelector('#clawField');
  const line = scene.querySelector('#aimLine');
  const tip = scene.querySelector('#aimTip');
  const leftEl = scene.querySelector('#clawLeft');
  const scoreEl = scene.querySelector('#clawScore');
  const fill = scene.querySelector('#clawFill');
  const labels = [
    { text: '变化', good: true, left: 16, top: 39, phase: 0 },
    { text: '乱码', good: false, left: 36, top: 64 },
    { text: '变化', good: true, left: 53, top: 42, phase: 1.7 },
    { text: '乱码', good: false, left: 68, top: 70 },
    { text: '变化', good: true, left: 80, top: 46, phase: 3.1 },
    { text: '乱码', good: false, left: 24, top: 78 },
    { text: '变化', good: true, left: 62, top: 80, phase: 4.4 }
  ];

  const orbs = labels.map((d, i) => {
    const el = document.createElement('div');
    el.className = `claw-orb ${d.good ? 'good' : 'bad'}`;
    el.style.left = `${d.left}%`;
    el.style.top = `${d.top}%`;
    el.dataset.good = d.good ? '1' : '0';
    el.dataset.phase = String(d.phase ?? i);
    el.textContent = d.text;
    field.appendChild(el);
    return el;
  });

  let attempts = 5;
  let score = 0;
  let angle = 90;
  let aiming = false;
  let busy = false;
  let ended = false;
  let aimRaf = 0;
  let motionRaf = 0;
  let basePositions = orbs.map(el => ({ left: parseFloat(el.style.left), top: parseFloat(el.style.top) }));

  const hud = () => {
    leftEl.textContent = String(attempts);
    scoreEl.textContent = String(score);
    fill.style.width = `${Math.min(100, score / 10 * 100)}%`;
  };

  const setAim = (deg) => {
    angle = Math.max(26, Math.min(154, deg));
    const h = field.clientHeight * 0.62;
    line.style.height = `${h}px`;
    line.style.transform = `rotate(${angle - 90}deg)`;
  };

  const pointToAngle = (e) => {
    const r = field.getBoundingClientRect();
    const px = r.left + r.width / 2;
    const py = r.top + r.height * 0.08;
    const deg = Math.atan2(e.clientY - py, e.clientX - px) * 180 / Math.PI;
    return deg;
  };

  field.addEventListener('pointerdown', e => {
    if (busy || ended) return;
    aiming = true;
    try { field.setPointerCapture?.(e.pointerId); } catch (_) {}
    setAim(pointToAngle(e));
    tip.textContent = '松手出爪';
  }, { passive: true });

  field.addEventListener('pointermove', e => {
    if (!aiming || busy || ended) return;
    setAim(pointToAngle(e));
  }, { passive: true });

  field.addEventListener('pointerup', e => {
    if (!aiming || busy || ended) return;
    aiming = false;
    setAim(pointToAngle(e));
    fire();
  }, { passive: true });

  field.addEventListener('pointercancel', () => { aiming = false; });

  function findHit() {
    const r = field.getBoundingClientRect();
    const px = r.left + r.width / 2;
    const py = r.top + r.height * 0.08;
    let best = null;
    let bestDiff = 13;
    orbs.forEach(el => {
      if (el.dataset.caught === '1' || !el.isConnected) return;
      const er = el.getBoundingClientRect();
      const ex = er.left + er.width / 2;
      const ey = er.top + er.height / 2;
      const a = Math.atan2(ey - py, ex - px) * 180 / Math.PI;
      let diff = Math.abs(a - angle);
      if (diff > 180) diff = 360 - diff;
      if (diff < bestDiff) { bestDiff = diff; best = el; }
    });
    return { el: best, diff: bestDiff };
  }

  async function fire() {
    if (busy || ended) return;
    busy = true;
    tip.textContent = '出爪';
    engine.audio.claw();
    line.style.transition = 'height .2s ease';
    line.style.height = `${field.clientHeight * 0.82}px`;
    await engine.delay(240);
    const hit = findHit();
    if (hit.el) {
      const good = hit.el.dataset.good === '1';
      if (good) {
        score += 2;
        hit.el.dataset.caught = '1';
        hit.el.classList.add('caught');
        engine.audio.good();
        setTimeout(() => hit.el.remove(), 550);
      } else {
        engine.audio.bad();
        field.animate([{ transform: 'translateX(0)' }, { transform: 'translateX(-4px)' }, { transform: 'translateX(4px)' }, { transform: 'translateX(0)' }], { duration: 260 });
      }
    } else {
      engine.audio.bad();
    }
    attempts -= 1;
    hud();
    await engine.delay(360);
    line.style.transition = '';
    if (attempts <= 0) {
      ended = true;
      cancelAnimationFrame(aimRaf);
      cancelAnimationFrame(motionRaf);
      await engine.delay(360);
      resolveDone({ score });
      return;
    }
    busy = false;
    tip.textContent = '拖动 / 点击场地，改变钩爪方向';
    setAim(angle);
  }

  let resolveDone;
  const done = new Promise(resolve => { resolveDone = resolve; });
  let t0 = performance.now();
  const animateOrbs = now => {
    if (ended) return;
    orbs.forEach((el, i) => {
      if (!el.isConnected || el.dataset.caught === '1') return;
      const d = basePositions[i];
      const ph = Number(el.dataset.phase);
      const x = d.left + Math.sin((now - t0) / 1250 + ph) * 2.2;
      const y = d.top + Math.cos((now - t0) / 1550 + ph) * 2.4;
      el.style.left = `${x}%`;
      el.style.top = `${y}%`;
    });
    motionRaf = requestAnimationFrame(animateOrbs);
  };
  motionRaf = requestAnimationFrame(animateOrbs);

  const t = setInterval(() => {
    if (ended) { clearInterval(t); return; }
    const r = field.getBoundingClientRect();
    if (r.width && r.height) setAim(angle);
  }, 300);

  setAim(angle);
  hud();
  return done;
}
