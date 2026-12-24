const SLOTS = [
  { label: '专业术语', icon: '⌘' },
  { label: '核心名词', icon: '◆' },
  { label: '修饰词1', icon: '~' },
  { label: '逻辑词', icon: '⇄' },
  { label: '修饰词2', icon: '≈' },
  { label: '限制词', icon: '⊂' }
];
const TARGET = 0;

export async function parkingGame(engine) {
  const scene = engine.sceneEl;
  scene.innerHTML = `
    <div class="scene-layer parking-scene">
      <div class="hint-line">核对车辆编号及内容，停至对应区域。</div>
      <div class="parking-lot" id="parkingLot">
        ${SLOTS.map((s, i) => `<div class="parking-slot" data-i="${i}"><span class="slot-ico">${s.icon}</span><span>${s.label}</span></div>`).join('')}
        <div class="parking-car" id="parkingCar"><span class="parking-car-label">无机物</span></div>
      </div>
      <div class="controls">
        <button class="primary" data-act="fwd">前进</button>
        <button data-act="turn">转向</button>
        <button data-act="back">撤回</button>
        <button data-act="skip">跳过</button>
      </div>
    </div>`;

  const lot = scene.querySelector('#parkingLot');
  const car = scene.querySelector('#parkingCar');
  const slotEls = [...scene.querySelectorAll('.parking-slot')];
  let r = 1, c = 0, dir = 0; // 0 right, 1 down, 2 left, 3 up
  let busy = false;
  let ended = false;
  let resolveEnd;
  const done = new Promise(resolve => { resolveEnd = resolve; });

  const dirs = [[0, 1], [1, 0], [0, -1], [-1, 0]];

  const place = () => {
    const idx = r * 3 + c;
    const slot = slotEls[idx];
    if (!slot) return;
    const x = slot.offsetLeft + slot.offsetWidth / 2 - car.offsetWidth / 2;
    const y = slot.offsetTop + slot.offsetHeight / 2 - car.offsetHeight / 2;
    car.style.transform = `translate(${x}px,${y}px)`;
    slotEls.forEach(s => s.classList.toggle('active', s === slot));
  };

  const finish = (success, skipped = false) => {
    if (ended) return;
    ended = true;
    resolveEnd({ success, skipped });
  };

  const check = () => {
    const idx = r * 3 + c;
    if (idx === TARGET) {
      car.style.background = 'linear-gradient(180deg,#a8f0c9,#43a273)';
      engine.audio.good();
      setTimeout(() => finish(true), 450);
      return true;
    }
    return false;
  };

  const act = async action => {
    if (busy || ended) return;
    busy = true;
    if (action === 'turn') {
      dir = (dir + 1) % 4;
      engine.audio.click();
      car.style.transition = 'transform .2s, filter .2s';
      car.style.filter = 'brightness(1.25)';
      setTimeout(() => { car.style.filter = ''; }, 180);
    } else if (action === 'fwd' || action === 'back') {
      const sign = action === 'fwd' ? 1 : -1;
      const nr = r + dirs[dir][0] * sign;
      const nc = c + dirs[dir][1] * sign;
      if (nr >= 0 && nr < 2 && nc >= 0 && nc < 3) {
        r = nr; c = nc;
        place();
        engine.audio.pop();
        await engine.delay(250);
        check();
      } else {
        engine.audio.bad();
        lot.classList.add('shake');
        setTimeout(() => lot.classList.remove('shake'), 320);
      }
    } else if (action === 'skip') {
      finish(false, true);
    }
    busy = false;
  };

  scene.querySelectorAll('[data-act]').forEach(b => b.addEventListener('click', () => act(b.dataset.act), { passive: true }));
  await engine.delay(120);
  place();
  return done;
}
