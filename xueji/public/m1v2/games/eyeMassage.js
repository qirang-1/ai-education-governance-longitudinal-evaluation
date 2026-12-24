import { tuantuanSVG } from '../characters.js';

export async function eyeMassage(engine) {
  const scene = engine.sceneEl;
  const zones = [];
  const greenTotal = 30;
  let cursor = 7;
  for (let i = 0; i < 3; i++) {
    const width = i === 2 ? greenTotal - zones.reduce((s, z) => s + z.w, 0) : 8 + Math.random() * 8;
    zones.push({ x: cursor, w: width });
    cursor += width + 8 + Math.random() * 10;
  }
  // Recompute last zone so total green is exactly 30%.
  const used = zones.slice(0, 2).reduce((s, z) => s + z.w, 0);
  zones[2].w = Math.max(5, greenTotal - used);
  zones[2].x = Math.min(92 - zones[2].w, Math.max(zones[1].x + zones[1].w + 5, 55));
  const greenHTML = zones.map(z => `<span class="eye-zone green" style="left:${z.x}%;width:${z.w}%"></span>`).join('');

  scene.innerHTML = `
    <div class="scene-layer wall-scene">
      <div class="game-title">点击暂停球移动，球停于绿区得分，其余区域不得分。</div>
      <div class="wall-vis" id="wallVis">
        <div class="wall-line red"></div>
        <div class="wall-line blue"></div>
        <div class="wall-hole"></div>
        <div class="orb-pass"></div>
      </div>
      <div class="eye-game">
        <div class="eye-frame">
          <div class="eye-track" id="eyeTrack">
            <div class="eye-zone red" style="left:0;width:100%"></div>
            ${greenHTML}
            <div class="eye-ball" id="eyeBall"></div>
          </div>
        </div>
        <div class="game-hud">
          <div>剩余次数 <b id="attLeft">6</b></div>
          <div class="score">得分 <b id="scoreNow">0</b><span class="score-track"><i id="scoreFill"></i></span><span style="font-size:9px;color:#7f9e96">/ 8</span></div>
        </div>
        <div class="game-actions"><button class="game-btn" id="pauseBtn">暂停</button></div>
      </div>
      <div class="wall-tuantuan">${tuantuanSVG('tuantuan-small')}</div>
    </div>`;

  const ball = scene.querySelector('#eyeBall');
  const track = scene.querySelector('#eyeTrack');
  const pauseBtn = scene.querySelector('#pauseBtn');
  const attEl = scene.querySelector('#attLeft');
  const scoreEl = scene.querySelector('#scoreNow');
  const fill = scene.querySelector('#scoreFill');
  const wall = scene.querySelector('#wallVis');
  let attempts = 6;
  let score = 0;
  let raf = 0;
  let start = performance.now();
  let paused = false;
  let ended = false;
  let cooldown = false;

  const loop = now => {
    if (!paused && !ended) {
      const x = 8 + ((now - start) * 0.017) % 84;
      ball.style.left = `${x}%`;
    }
    raf = requestAnimationFrame(loop);
  };
  raf = requestAnimationFrame(loop);

  const setHud = () => {
    attEl.textContent = String(attempts);
    scoreEl.textContent = String(score);
    fill.style.width = `${Math.min(100, score / 8 * 100)}%`;
  };

  function valueAtPause() {
    const x = parseFloat(ball.style.left || '8');
    return zones.some(z => x >= z.x && x <= z.x + z.w);
  }

  function finish() {
    if (ended) return;
    ended = true;
    cancelAnimationFrame(raf);
    pauseBtn.disabled = true;
    return { score, attempts: 6 - attempts };
  }

  return new Promise(resolve => {
    pauseBtn.addEventListener('click', () => {
      if (paused || cooldown || ended) return;
      paused = true;
      pauseBtn.disabled = true;
      const hit = valueAtPause();
      if (hit) {
        score = Math.min(8, score + 2);
        engine.audio.good();
        wall.classList.add('hole-small');
      } else {
        engine.audio.bad();
        wall.classList.add('shake');
        setTimeout(() => wall.classList.remove('shake'), 400);
      }
      attempts -= 1;
      setHud();
      const plus = document.createElement('div');
      plus.className = 'hit-plus';
      plus.textContent = hit ? '+2' : '0';
      plus.style.left = `${parseFloat(ball.style.left || '50')}%`;
      plus.style.top = '20%';
      track.appendChild(plus);
      setTimeout(() => plus.remove(), 700);
      if (attempts <= 0) {
        setTimeout(() => {
          const result = finish();
          resolve(result);
        }, 550);
        return;
      }
      cooldown = true;
      setTimeout(() => {
        paused = false;
        cooldown = false;
        pauseBtn.disabled = false;
        start = performance.now();
      }, 720);
    }, { passive: true });
  });
}
