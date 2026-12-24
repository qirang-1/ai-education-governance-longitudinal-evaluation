import { Engine as BaseEngine, wait } from '../m1v2/engine.js';
import { tuantuanSVG } from '../m1v2/characters.js';

const GATE_Y = [13, 24, 35, 46, 57, 68, 79];
const ZONES = ['classroom', 'body', 'skull', 'brain', 'temporal', 'hippo', 'brain', 'visual'];
const ZONE_LABEL = {
  classroom: '颅外 · 教室',
  body: '身体 · 基础环境',
  skull: '颅骨门 · 认知入口',
  brain: '大脑内部 · 信息层',
  temporal: '颞叶 · 分拣带',
  hippo: '海马体 · 记忆装卸',
  visual: '视觉皮层 · 考试画面'
};

export class Engine extends BaseEngine {
  constructor(stage) {
    super(stage);
    this.world = stage.querySelector('#v4World');
    this.focusZone = 'classroom';
    this.gatesEl = stage.querySelector('#flowGates');
    this.packet = stage.querySelector('#flowPacket');
    this.kicker = stage.querySelector('#v4Kicker');
    this.nodeName = stage.querySelector('#v4Node');
    this.levelEl = stage.querySelector('#v4Level');
    this.progressEl = stage.querySelector('#v4Progress');
    this.console = stage.querySelector('#v4Console');
    this.consoleTitle = stage.querySelector('#v4ConsoleTitle');
    this.skipBtn = stage.querySelector('#v4Skip');
    this.travelEl = stage.querySelector('#v4Travel');
    this.travelLabel = stage.querySelector('#v4TravelLabel');
    this.resultEl = stage.querySelector('#v4Result');
    this.tt = stage.querySelector('#v4Tuantuan');
    this.ttState = stage.querySelector('#v4TtState');
    this.ttFace = stage.querySelector('#v4TtFace');
    if (this.ttFace) this.ttFace.innerHTML = tuantuanSVG('tuantuan-small');
    this.level = -1;
    this.gameDepth = 0;
    this.skipResolve = null;
    this.skipPromise = null;
    this.buildFlow();
    this.skipBtn.addEventListener('click', () => this.triggerSkip(), { passive: true });
  }

  setTuantuan(mood = 'tired', text = '团团 · 紧绷') {
    if (!this.tt) return;
    this.tt.dataset.mood = mood;
    this.ttState.textContent = text;
    if (mood === 'bad') { this.tt.classList.add('shake'); setTimeout(() => this.tt.classList.remove('shake'), 350); }
  }

  buildFlow() {
    this.gatesEl.innerHTML = GATE_Y.map((y, i) => `<div class="flow-gate" data-i="${i}" style="top:${y}%"></div>`).join('');
    this.progressEl.innerHTML = Array.from({ length: 7 }, () => '<i></i>').join('');
    this.packet.style.top = `${GATE_Y[0]}%`;
  }

  setZone(zone) {
    if (!zone) return;
    this.focusZone = zone;
    this.world.dataset.zone = zone;
    this.world.querySelectorAll('.v4-zone').forEach(el => el.classList.toggle('active', el.classList.contains(`z-${zone}`)));
  }

  setLevel(index, { node, phase }) {
    this.level = index;
    const total = 7;
    this.kicker.textContent = phase ? phase.replace(/^LEVEL\s*(\d+)\s*\/\s*07/, '第 $1 关 / 07') : `第 ${String(index + 1).padStart(2, '0')} 关 / 07`;
    this.nodeName.textContent = node || '';
    this.levelEl.textContent = `${String(index + 1).padStart(2, '0')} / ${String(total).padStart(2, '0')}`;
    [...this.progressEl.children].forEach((el, i) => {
      el.classList.toggle('done', i < index);
      el.classList.toggle('on', i === index);
    });
    [...this.gatesEl.children].forEach((el, i) => {
      el.classList.toggle('done', i < index);
      el.classList.toggle('active', i === index);
    });
    this.packet.style.top = `${GATE_Y[index] ?? GATE_Y[0]}%`;
  }

  async travelTo(zone, index, { label, node, phase, hold = 1500 } = {}) {
    this.hideRadio();
    this.sceneEl.style.transition = 'opacity .3s ease, transform .65s ease, filter .5s ease';
    this.sceneEl.style.opacity = '0';
    this.sceneEl.style.transform = 'scale(1.02)';
    this.sceneEl.style.filter = 'blur(2px)';
    await wait(280);

    this.travelLabel.innerHTML = `${label || ''}<small>${ZONE_LABEL[zone] || ''} · 光流通过第 ${String(index + 1).padStart(2, '0')} 道节点门</small>`;
    this.travelEl.classList.add('on');
    this.world.style.transition = 'transform 1.3s cubic-bezier(.2,.8,.2,1), filter 1.3s ease';
    this.world.style.transform = 'scale(1.06)';
    this.world.style.filter = 'brightness(1.12) saturate(.9)';
    this.audio.whoosh();

    const oldY = GATE_Y[Math.max(0, this.level)] ?? GATE_Y[0];
    const newY = GATE_Y[index] ?? oldY;
    this.packet.animate([
      { top: `${oldY}%`, transform: 'translate(-50%,-50%) scale(.75)', opacity: .5 },
      { top: `${(oldY + newY) / 2}%`, transform: 'translate(-50%,-50%) scale(1.35)', opacity: 1, offset: .5 },
      { top: `${newY}%`, transform: 'translate(-50%,-50%) scale(1)', opacity: 1 }
    ], { duration: hold, easing: 'cubic-bezier(.25,.8,.2,1)', fill: 'forwards' });

    await wait(420);
    this.setZone(zone);
    this.setLevel(index, { node, phase });
    await wait(hold - 700);
    this.travelEl.classList.remove('on');
    this.world.style.transform = '';
    this.world.style.filter = '';
    this.sceneEl.style.opacity = '1';
    this.sceneEl.style.transform = 'none';
    this.sceneEl.style.filter = 'none';
    await wait(240);
  }

  enterGame({ title }) {
    this.gameDepth += 1;
    this.stage.classList.add('in-game');
    this.consoleTitle.textContent = title || '认知操作台';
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
    this.skipResolve({ skipped: true, score: 0 });
    this.skipResolve = null;
  }

  async awaitGame(promise, { timeout = 70000 } = {}) {
    const timeoutP = wait(timeout).then(() => ({ timeout: true, score: 0 }));
    const skipP = this.skipPromise || new Promise(() => {});
    let result;
    try {
      result = await Promise.race([promise, timeoutP, skipP]);
    } catch (err) {
      console.warn('[m1v4] game error', err);
      result = { error: true, score: 0 };
    }
    this.skipResolve = null;
    this.skipBtn.disabled = true;
    return result;
  }

  async result({ tier = 'part', score, title, copy, auto = 3900 }) {
    const good = tier === 'full';
    const bad = tier === 'zero';
    this.exitGame();
    this.resultEl.className = `v4-result on ${good ? 'good' : bad ? 'bad' : ''}`;
    this.resultEl.innerHTML = `
      <div class="v4-result-head"><span class="v4-k">${good ? 'FLOW RESTORED' : bad ? 'FLOW OBSTRUCTED' : 'FLOW STABILIZED'}</span><span class="v4-score">${Number.isFinite(score) ? `SCORE ${score}` : ''}</span></div>
      <div class="v4-result-title">${title || ''}</div>
      <p>${copy || ''}</p>
      <div class="v4-result-actions"><span class="v4-auto">光流将在几秒后继续</span><button type="button" id="v4Next">继续</button></div>`;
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
        setTimeout(() => { this.resultEl.className = 'v4-result'; }, 200);
        resolve();
      };
      const timer = auto ? setTimeout(finish, auto) : null;
      this.resultEl.querySelector('#v4Next')?.addEventListener('click', finish, { once: true });
    });
  }
}
