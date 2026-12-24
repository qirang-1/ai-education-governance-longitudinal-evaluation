export async function attentionGame(engine) {
  const scene = engine.sceneEl;
  scene.innerHTML = `
    <div class="v4-scene"><div class="v4-attn">
      <div class="head"><b>把注意力，照到正在消散的光球上</b><span>移动光圈 · 停留 0.8 秒 · 锁定 6 个</span></div>
      <div class="field" id="v4AttnField">
        <div class="beam" id="v4Beam"></div>
      </div>
      <div class="hud"><div>已锁定 <b id="v4AttnGot">0</b> / 6</div><div class="score">得分 <b id="v4AttnScore">0</b><span class="tr"><i id="v4AttnFill"></i></span><span style="font-size:7px;color:#789a91">/ 8</span></div></div>
      <div class="hint">注意力不是“看一眼”，是持续照住，直到它留下痕迹。</div>
    </div></div>`;
  const field = scene.querySelector('#v4AttnField'), beam = scene.querySelector('#v4Beam');
  const gotEl = scene.querySelector('#v4AttnGot'), scoreEl = scene.querySelector('#v4AttnScore'), fill = scene.querySelector('#v4AttnFill');
  const positions = [[20, 30], [45, 22], [72, 34], [28, 58], [55, 55], [78, 68], [38, 76]];
  const orbs = positions.slice(0, 7).map((p, i) => {
    const el = document.createElement('div');
    el.className = 'orb';
    el.style.left = p[0] + '%'; el.style.top = p[1] + '%';
    el.innerHTML = '<span class="ring"></span>' + (i === 6 ? '边缘' : '光球');
    field.appendChild(el); return el;
  });
  let locked = 0, score = 0, x = 50, y = 45, active = null, charge = 0, ended = false, raf = 0;
  const hud = () => { gotEl.textContent = locked; scoreEl.textContent = score; fill.style.width = Math.min(100, score / 12 * 100) + '%'; };
  const moveBeam = (cx, cy) => {
    const r = field.getBoundingClientRect();
    x = Math.max(0, Math.min(100, (cx - r.left) / r.width * 100));
    y = Math.max(0, Math.min(100, (cy - r.top) / r.height * 100));
    beam.style.left = x + '%'; beam.style.top = y + '%';
  };
  field.addEventListener('pointermove', e => moveBeam(e.clientX, e.clientY), { passive: true });
  field.addEventListener('pointerdown', e => moveBeam(e.clientX, e.clientY), { passive: true });
  function loop(now) {
    if (ended) return;
    const r = field.getBoundingClientRect();
    let best = null, bestD = 999;
    orbs.forEach(el => {
      if (el.dataset.locked === '1') return;
      const er = el.getBoundingClientRect();
      const ox = (er.left + er.width / 2 - r.left) / r.width * 100;
      const oy = (er.top + er.height / 2 - r.top) / r.height * 100;
      const d = Math.hypot(ox - x, oy - y);
      if (d < bestD) { bestD = d; best = el; }
    });
    if (best && bestD < 9) {
      if (active !== best) { active = best; charge = 0; }
      active.classList.add('charging');
      charge += 16;
      if (charge >= 800) {
        active.dataset.locked = '1'; active.classList.add('locked'); active.classList.remove('charging');
        locked++; score += 2; hud(); engine.audio.good(); active = null; charge = 0;
        if (locked >= 6) { ended = true; cancelAnimationFrame(raf); setTimeout(() => resolveDone({ score: Math.min(8, score) }), 500); }
      }
    } else if (active) {
      active.classList.remove('charging'); active = null; charge = 0;
    }
    raf = requestAnimationFrame(loop);
  }
  let resolveDone;
  const done = new Promise(r => { resolveDone = r; });
  beam.style.left = '50%'; beam.style.top = '45%'; raf = requestAnimationFrame(loop); hud();
  return done;
}
