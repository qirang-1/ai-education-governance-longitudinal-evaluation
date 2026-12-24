const ITEMS = [
  { text: '虽然但是', answer: '逻辑关系词' },
  { text: '无机物', answer: '专业术语' },
  { text: '至少', answer: '限制词' },
  { text: '注意事项', answer: '标记词' },
  { text: '价值', answer: '专业术语' },
  { text: '抽象函数', answer: '专业术语' }
];

export async function conveyorGame(engine) {
  const scene = engine.sceneEl;
  scene.innerHTML = `
    <div class="scene-layer conveyor-scene">
      <div class="hud"><span>剩余 <b id="cvLeft">6</b> 次</span><span>得分 <b id="cvScore">0</b><span class="score-track"><i id="cvFill"></i></span></span></div>
      <div class="tiny" style="position:absolute;left:16px;right:16px;top:calc(94px + env(safe-area-inset-top,0px));text-align:center;color:#b8d5cc">光球/横条落入筛选区时，选择对应按钮，选对得分。</div>
      <div class="belt"><div class="fall-item" id="fallItem">虽然但是</div></div>
      <div class="filter-zone">筛选区</div>
      <div class="four-buttons" id="cvButtons">
        <button data-a="限制词">限制词</button>
        <button data-a="专业术语">专业术语</button>
        <button data-a="逻辑关系词">逻辑关系词</button>
        <button data-a="标记词">标记词</button>
      </div>
      <div class="cars" id="cvCars"></div>
    </div>`;

  const itemEl = scene.querySelector('#fallItem');
  const leftEl = scene.querySelector('#cvLeft');
  const scoreEl = scene.querySelector('#cvScore');
  const fill = scene.querySelector('#cvFill');
  const buttons = [...scene.querySelectorAll('#cvButtons button')];
  let index = 0;
  let attempts = 6;
  let score = 0;
  let locked = false;
  let missTimer = 0;

  const setHud = () => {
    leftEl.textContent = String(attempts);
    scoreEl.textContent = String(score);
    fill.style.width = `${Math.min(100, score / 8 * 100)}%`;
  };

  const next = async () => {
    if (index >= ITEMS.length || attempts <= 0) {
      buttons.forEach(b => b.disabled = true);
      const cars = scene.querySelector('#cvCars');
      cars.style.opacity = '1';
      for (let i = 0; i < Math.min(4, Math.floor(score / 2) + 1); i++) {
        const car = document.createElement('div');
        car.className = 'car';
        car.style.left = `${16 + i * 17}%`;
        car.style.animationDelay = `${i * 0.1}s`;
        cars.appendChild(car);
      }
      await engine.delay(900);
      return { score };
    }
    const item = ITEMS[index];
    itemEl.textContent = item.text;
    itemEl.style.transition = 'none';
    itemEl.style.top = '-40px';
    itemEl.style.opacity = '0';
    await engine.delay(30);
    itemEl.style.transition = 'top 2.5s linear, opacity .2s';
    itemEl.style.opacity = '1';
    itemEl.style.top = '58%';
    locked = false;
    clearTimeout(missTimer);
    missTimer = setTimeout(async () => {
      if (locked) return;
      locked = true;
      attempts -= 1;
      setHud();
      engine.audio.bad();
      itemEl.style.opacity = '0';
      index += 1;
      await engine.delay(280);
      const res = await next();
      if (res) resolveResult(res);
    }, 2600);
  };

  let resolveResult;
  const done = new Promise(resolve => { resolveResult = resolve; });

  buttons.forEach(btn => btn.addEventListener('click', async () => {
    if (locked || index >= ITEMS.length) return;
    locked = true;
    clearTimeout(missTimer);
    const item = ITEMS[index];
    const chosen = btn.dataset.a;
    const correct = chosen === item.answer;
    if (correct) {
      score = Math.min(8, score + 2);
      engine.audio.good();
      itemEl.style.borderColor = 'rgba(124,236,177,.75)';
    } else {
      engine.audio.bad();
      itemEl.style.borderColor = 'rgba(255,113,101,.75)';
      scene.querySelector('.conveyor-scene')?.classList.add('shake');
      setTimeout(() => scene.querySelector('.conveyor-scene')?.classList.remove('shake'), 360);
    }
    attempts -= 1;
    setHud();
    await engine.delay(280);
    itemEl.style.opacity = '0';
    index += 1;
    await engine.delay(320);
    const res = await next();
    if (res) resolveResult(res);
  }, { passive: true }));

  setHud();
  next();
  return done;
}
