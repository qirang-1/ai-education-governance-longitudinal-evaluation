export async function clawGame(engine) {
  const scene = engine.sceneEl;
  scene.innerHTML = `
    <div class="scene-layer gate-scene">
      <div class="gate-wall"></div>
      <div class="gate left"><div><div class="gate-icon">△</div><div>形象门</div></div></div>
      <div class="gate right"><div><div class="gate-icon">∿</div><div>抽象门</div></div></div>
      <div class="claw-rig" id="clawRig"></div>
      <div class="claw-line" id="clawLine"></div>
      <div class="claw-hook" id="clawHook"></div>
      <div class="ground-orbs" id="groundOrbs"></div>
      <div class="tuantuan-stage" id="clawTuantuan"></div>
      <div class="gate-status"><span>点击出爪，勾中变化光球得分，其余不得分。</span><span>剩余 <b id="clawLeft">5</b> 次 · 得分 <b id="clawScore">0</b></span></div>
      <div style="position:absolute;left:0;right:0;bottom:calc(58px + var(--safe));display:flex;justify-content:center">
        <button class="game-btn" id="clawBtn">出爪</button>
      </div>
    </div>`;

  const { tuantuanSVG } = await import('../characters.js');
  scene.querySelector('#clawTuantuan').innerHTML = tuantuanSVG('tuantuan-small');
  const orbsBox = scene.querySelector('#groundOrbs');
  const rig = scene.querySelector('#clawRig');
  const line = scene.querySelector('#clawLine');
  const hook = scene.querySelector('#clawHook');
  const btn = scene.querySelector('#clawBtn');
  const leftEl = scene.querySelector('#clawLeft');
  const scoreEl = scene.querySelector('#clawScore');
  const orbs = [];
  const labels = ['变化', '乱码', '变化', '变化', '乱码', '变化', '乱码'];
  const base = [9, 24, 38, 52, 66, 80, 91];
  labels.forEach((label, i) => {
    const good = label === '变化';
    const el = document.createElement('div');
    el.className = `orb ${good ? 'good' : 'bad'} small`;
    el.style.left = `${base[i]}%`;
    el.style.top = `${28 + (i % 3) * 18}%`;
    el.innerHTML = `<span>${label}</span>`;
    el.dataset.good = good ? '1' : '0';
    orbsBox.appendChild(el);
    orbs.push(el);
  });

  let attempts = 5;
  let score = 0;
  let rigX = 50;
  let dir = 1;
  let raf = 0;
  let dropping = false;
  btn.disabled = false;

  const loop = () => {
    if (!dropping) {
      rigX += dir * 0.52;
      if (rigX > 82 || rigX < 18) {
        dir *= -1;
        rigX = Math.max(18, Math.min(82, rigX));
      }
      rig.style.left = `${rigX}%`;
      hook.style.left = `${rigX}%`;
    }
    raf = requestAnimationFrame(loop);
  };
  raf = requestAnimationFrame(loop);

  function hitOrb() {
    const box = orbsBox.getBoundingClientRect();
    const x = box.left + box.width * rigX / 100;
    let hit = null;
    orbs.forEach(el => {
      if (!el.isConnected) return;
      const r = el.getBoundingClientRect();
      const cx = r.left + r.width / 2;
      if (Math.abs(cx - x) < 25 && el.dataset.good === '1') hit = el;
    });
    return hit;
  }

  return new Promise(resolve => {
    btn.addEventListener('click', async () => {
      if (dropping || attempts <= 0) return;
      dropping = true;
      btn.disabled = true;
      engine.audio.claw();
      line.style.left = `${rigX}%`;
      hook.style.left = `${rigX}%`;
      line.style.height = '31%';
      hook.style.opacity = '1';
      hook.style.transform = `translate(-50%,0)`;
      await engine.delay(280);
      const hit = hitOrb();
      if (hit) {
        score += 1;
        engine.audio.good();
        hit.style.transition = 'transform .5s,opacity .5s';
        hit.style.transform = `translate(-50%,-96px) scale(.65)`;
        hit.style.opacity = '0';
        setTimeout(() => hit.remove(), 550);
      } else {
        engine.audio.bad();
        scene.querySelector('.gate-scene')?.classList.add('shake');
        setTimeout(() => scene.querySelector('.gate-scene')?.classList.remove('shake'), 380);
      }
      attempts -= 1;
      leftEl.textContent = String(attempts);
      scoreEl.textContent = String(score);
      await engine.delay(420);
      line.style.height = '0';
      hook.style.opacity = '0';
      dropping = false;
      if (attempts <= 0) {
        cancelAnimationFrame(raf);
        btn.disabled = true;
        await engine.delay(300);
        resolve({ score });
      } else {
        btn.disabled = false;
      }
    }, { passive: true });
  });
}
