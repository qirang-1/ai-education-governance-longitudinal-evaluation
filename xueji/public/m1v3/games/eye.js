import { tuantuanSVG } from '../../m1v2/characters.js';

/* N01/N02 · 基础环境
   A single contiguous green gate (30%) moves after every attempt.
   The player times six pauses; no black screen, no dead end. */
export async function eyeGame(engine) {
  const scene = engine.sceneEl;
  scene.innerHTML = `
    <div class="scene-layer eye-v3">
      <div class="two-walls"><div class="wallv3 red"></div><div class="wallv3 blue"></div></div>
      <div class="eye-title">疲惫正在把光球挡在体外</div>
      <div class="eye-sub">点击「停住」，让光球停在绿色缺口里。位置随机，每次只停一次。</div>
      <div class="eye-frame">
        <div class="eye-track" id="eyeTrack">
          <div class="eye-zone" id="eyeZone"></div>
          <div class="eye-ball" id="eyeBall"></div>
        </div>
      </div>
      <div class="eye-hud">
        <div>剩余 <b id="eyeLeft">6</b> 次</div>
        <div class="eye-score">得分 <b id="eyeScore">0</b><span class="track"><i id="eyeFill"></i></span><span style="font-size:8px;color:#789a91">/ 8</span></div>
      </div>
      <div class="eye-actions"><button type="button" class="eye-btn" id="eyePause">停住</button></div>
      <div class="eye-note">停错不会扣分，只会让这一次光流变弱。失败也会继续。</div>
      <div class="face">${tuantuanSVG('tuantuan-small')}</div>
    </div>`;

  const ball = scene.querySelector('#eyeBall');
  const zone = scene.querySelector('#eyeZone');
  const track = scene.querySelector('#eyeTrack');
  const pause = scene.querySelector('#eyePause');
  const leftEl = scene.querySelector('#eyeLeft');
  const scoreEl = scene.querySelector('#eyeScore');
  const fill = scene.querySelector('#eyeFill');
  let attempts = 6;
  let score = 0;
  let raf = 0;
  let t0 = performance.now();
  let moving = true;
  let cooldown = false;
  let ended = false;
  let zoneStart = 20;

  function placeZone() {
    zoneStart = 8 + Math.random() * 54;
    zone.style.left = `${zoneStart}%`;
    zone.style.width = '30%';
  }

  function loop(now) {
    if (!moving && !cooldown) {
      // freeze exactly where paused
    } else if (moving && !ended) {
      const x = 8 + ((now - t0) * 0.020) % 84;
      ball.style.left = `${x}%`;
    }
    raf = requestAnimationFrame(loop);
  }

  function hud() {
    leftEl.textContent = String(attempts);
    scoreEl.textContent = String(score);
    fill.style.width = `${Math.min(100, score / 8 * 100)}%`;
  }

  function valueAtPause() {
    const x = parseFloat(ball.style.left || '8');
    return x >= zoneStart && x <= zoneStart + 30;
  }

  placeZone();
  hud();
  raf = requestAnimationFrame(loop);

  return new Promise(resolve => {
    pause.addEventListener('click', () => {
      if (!moving || cooldown || ended) return;
      moving = false;
      cooldown = true;
      pause.disabled = true;
      const hit = valueAtPause();
      if (hit) {
        score = Math.min(8, score + 2);
        engine.audio.good();
        zone.style.boxShadow = '0 0 30px rgba(95,241,170,.75)';
      } else {
        engine.audio.bad();
        track.animate([
          { transform: 'translateX(0)' }, { transform: 'translateX(-4px)' },
          { transform: 'translateX(4px)' }, { transform: 'translateX(0)' }
        ], { duration: 280 });
      }
      const plus = document.createElement('div');
      plus.className = 'eye-hit';
      plus.textContent = hit ? '+2' : 'miss';
      plus.style.left = `${parseFloat(ball.style.left || '50')}%`;
      plus.style.top = '18%';
      track.appendChild(plus);
      setTimeout(() => plus.remove(), 760);
      attempts -= 1;
      hud();

      if (attempts <= 0) {
        ended = true;
        cancelAnimationFrame(raf);
        setTimeout(() => resolve({ score, attempts: 6 }), 560);
        return;
      }
      setTimeout(() => {
        placeZone();
        t0 = performance.now();
        moving = true;
        cooldown = false;
        pause.disabled = false;
        zone.style.boxShadow = '';
      }, 760);
    }, { passive: true });
  });
}
