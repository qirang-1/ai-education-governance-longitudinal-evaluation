import { Engine as BaseEngine, wait } from '../m1v2/engine.js';

const GATE_Y = [13, 24, 35, 46, 57, 68, 79];

export class Engine extends BaseEngine {
  constructor(stage) {
    super(stage);
    this.world = stage.querySelector('#m1World');
    this.gatesEl = stage.querySelector('#m1Gates');
    this.orb = stage.querySelector('#m1Orb');
    this.rings = stage.querySelector('#m1Rings');
    this.topKicker = stage.querySelector('#m1Kicker');
    this.topNode = stage.querySelector('#m1NodeName');
    this.levelEl = stage.querySelector('#m1Level');
    this.progressEl = stage.querySelector('#m1Progress');
    this.console = stage.querySelector('#m1Console');
    this.consoleTitle = stage.querySelector('#m1ConsoleTitle');
    this.consoleObjective = stage.querySelector('#m1ConsoleObjective');
    this.skipBtn = stage.querySelector('#m1SkipGame');
    this.travelEl = stage.querySelector('#m1Travel');
    this.travelLabel = stage.querySelector('#m1TravelLabel');
    this.resultEl = stage.querySelector('#m1Result');
    this.level = -1;
    this.gameDepth = 0;
    this.skipResolve = null;
    this.skipPromise = null;
    this.buildWorld();
    this.skipBtn.addEventListener('click', () => this.triggerSkip(), { passive: true });
  }

  buildWorld() {
    this.gatesEl.innerHTML = GATE_Y.map((y, i) =>
      `<div class="m1-gate" data-i="${i}" style="top:${y}%"></div>`
    ).join('');
    this.progressEl.innerHTML = Array.from({ length: 7 }, () => '<i></i>').join('');
    this.orb.style.top = `${GATE_Y[0]}%`;
  }

  setLevel(index, { title, node, phase }) {
    this.level = index;
    const total = 7;
    this.topKicker.textContent = phase ? phase.replace(/^LEVEL\s*(\d+)\s*\/\s*07/, '第 $1 关 / 07') : `第 ${String(index + 1).padStart(2, '0')} 关 / ${String(total).padStart(2, '0')}`;
    this.topNode.textContent = node || title || '';
    this.levelEl.textContent = `${String(index + 1).padStart(2, '0')} / ${String(total).padStart(2, '0')}`;
    [...this.progressEl.children].forEach((el, i) => {
      el.classList.toggle('done', i < index);
      el.classList.toggle('on', i === index);
    });
    [...this.gatesEl.children].forEach((el, i) => {
      el.classList.toggle('done', i < index);
      el.classList.toggle('active', i === index);
    });
    this.orb.style.top = `${GATE_Y[index] ?? GATE_Y[0]}%`;
  }

  /* Move the same packet of light to the next gate.
     This replaces the old "map + dot" joint screens: no cut, no black,
     the stream is the transition. */
  async travelTo(index, { label, node, phase, hold = 1150 } = {}) {
    this.hideRadio();
    this.sceneEl.style.transition = 'opacity .35s ease, transform .55s ease';
    this.sceneEl.style.opacity = '0';
    this.sceneEl.style.transform = 'scale(.985)';
    await wait(260);

    this.travelLabel.innerHTML = `${label || node || ''}<small>光流正在通过第 ${String(index + 1).padStart(2, '0')} 道节点门</small>`;
    this.travelEl.classList.add('on');
    this.audio.whoosh();

    const oldY = GATE_Y[Math.max(0, this.level)] ?? GATE_Y[0];
    const newY = GATE_Y[index] ?? oldY;
    this.orb.animate([
      { top: `${oldY}%`, opacity: .55, transform: 'translate(-50%,-50%) scale(.8)' },
      { top: `${(oldY + newY) / 2}%`, opacity: 1, transform: 'translate(-50%,-50%) scale(1.25)', offset: .55 },
      { top: `${newY}%`, opacity: 1, transform: 'translate(-50%,-50%) scale(1)' }
    ], { duration: hold, easing: 'cubic-bezier(.26,.8,.2,1)', fill: 'forwards' });

    const ring = document.createElement('i');
    ring.style.cssText = `position:absolute;left:50%;top:${newY}%;`;
    this.rings.appendChild(ring);
    setTimeout(() => ring.remove(), 1400);

    await wait(hold * .72);
    this.setLevel(index, { title: node, node, phase });
    await wait(hold * .28);
    this.travelEl.classList.remove('on');
    this.sceneEl.style.opacity = '1';
    this.sceneEl.style.transform = 'none';
    await wait(180);
  }

  enterGame({ tag = 'INTERVENTION', title, objective = '' }) {
    this.gameDepth += 1;
    this.stage.classList.add('in-game');
    this.consoleTitle.textContent = title || '认知光流 · 操作台';
    this.consoleObjective.textContent = objective;
    this.skipPromise = new Promise(resolve => { this.skipResolve = resolve; });
    this.skipBtn.disabled = false;
    this.console.setAttribute('aria-hidden', 'false');
  }

  exitGame() {
    this.gameDepth = Math.max(0, this.gameDepth - 1);
    if (this.gameDepth === 0) {
      this.stage.classList.remove('in-game');
      this.console.setAttribute('aria-hidden', 'true');
    }
  }

  triggerSkip() {
    if (!this.skipResolve) return;
    this.skipBtn.disabled = true;
    this.skipResolve({ skipped: true, score: 0, timeout: false });
    this.skipResolve = null;
  }

  async awaitGame(promise, { timeout = 65000 } = {}) {
    const timeoutP = wait(timeout).then(() => ({ timeout: true, score: 0 }));
    const skipP = this.skipPromise || new Promise(() => {});
    let result;
    try {
      result = await Promise.race([promise, timeoutP, skipP]);
    } catch (err) {
      console.warn('[m1v3] game error, continuing', err);
      result = { error: true, score: 0 };
    }
    this.skipResolve = null;
    this.skipBtn.disabled = true;
    return result;
  }

  async result({ tier = 'part', score, title, copy, auto = 3800, action = '继续' }) {
    const good = tier === 'full';
    const bad = tier === 'zero';
    this.exitGame();
    this.resultEl.className = `m1-result on ${good ? 'good' : bad ? 'bad' : ''}`;
    this.resultEl.innerHTML = `
      <div class="m1-result-head">
        <span class="m1-result-kicker">${good ? 'FLOW RESTORED' : bad ? 'FLOW OBSTRUCTED' : 'FLOW STABILIZED'}</span>
        <span class="m1-result-score">${Number.isFinite(score) ? `SCORE ${score}` : ''}</span>
      </div>
      <div class="m1-result-title">${title || ''}</div>
      <p class="m1-result-copy">${copy || ''}</p>
      <div class="m1-result-actions">
        <span class="m1-result-auto">${auto ? '光流将在几秒后继续' : ''}</span>
        <button type="button" id="m1ResultNext">${action}</button>
      </div>`;
    this.orb.classList.toggle('dim', bad);
    this.orb.classList.toggle('bright', good);
    if (good) this.audio.good();
    if (bad) this.audio.bad();

    return new Promise(resolve => {
      let done = false;
      const finish = () => {
        if (done) return;
        done = true;
        clearTimeout(timer);
        this.resultEl.classList.remove('on');
        this.resultEl.innerHTML = '';
        this.orb.classList.remove('dim', 'bright');
        setTimeout(() => { this.resultEl.className = 'm1-result'; }, 220);
        resolve();
      };
      const timer = auto ? setTimeout(finish, auto) : null;
      this.resultEl.querySelector('#m1ResultNext')?.addEventListener('click', finish, { once: true });
    });
  }

  async skipGameResult() {
    return this.result({ tier: 'part', score: 0, title: '光流保护性通过', copy: '这一段信号暂时不稳定，但你仍可以继续向前。', auto: 1700 });
  }

  hideResult() {
    this.resultEl.classList.remove('on');
    this.resultEl.innerHTML = '';
  }
}
