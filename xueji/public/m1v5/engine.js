const NODE_DATA = [
  { id: 'N01', label: '生理健康', kicker: 'N01 / 生理健康', name: 'N01 生理健康' },
  { id: 'N02', label: '心理健康', kicker: 'N02 / 心理健康', name: 'N02 心理健康' },
  { id: 'N03', label: '认知思维', kicker: 'N03 / 认知思维', name: 'N03 认知思维' },
  { id: 'N04', label: '意识留痕', kicker: 'N04 / 意识留痕', name: 'N04 意识留痕' },
  { id: 'N05', label: '关键字词分析', kicker: 'N05 / 关键字词分析', name: 'N05 关键字词分析' },
  { id: 'N06', label: '复述', kicker: 'N06 / 复述', name: 'N06 复述' },
  { id: 'N07', label: '思维导图', kicker: 'N07 / 思维导图', name: 'N07 思维导图' }
];

export class Engine {
  constructor(stage) {
    this.stage = stage;
    this.scene = stage.querySelector('#scene');
    this.caption = stage.querySelector('#caption');
    this.tape = stage.querySelector('#tape');
    this.tapeTitle = stage.querySelector('#tapeTitle');
    this.tapHint = stage.querySelector('#tapHint');
    this.chapter = stage.querySelector('.chapter');
    this.chapterKicker = stage.querySelector('#chapterKicker');
    this.chapterName = stage.querySelector('#chapterName');
    this.chapterCount = stage.querySelector('#chapterCount');
    this.rail = stage.querySelector('#rail');
    this.railLabel = stage.querySelector('#railLabel');
    this.overlay = stage.querySelector('#overlay');
    this.travelEl = stage.querySelector('#travel');
    this.travelLabel = stage.querySelector('#travelLabel');
    this.modeBtn = stage.querySelector('#modeBtn');
    this.skipBtn = stage.querySelector('#skipModule');
    this.endcard = stage.querySelector('#endcard');
    this.mode = 'tap';
    this.tapReady = false;
    this.resolveTap = null;
    this.typeTimer = null;
    this.autoTimer = null;
    this.busy = false;
    this.node = -1;
    this.audioCtx = null;
    this.posted = false;
    this.sceneEl = this.scene;
    this.audio = new Proxy({}, { get: () => () => this.clickSound() });
    this.delay = ms => new Promise(r => setTimeout(r, ms));
    this.buildRail();
    this.bind();
  }

  buildRail() {
    this.rail.innerHTML = NODE_DATA.map((n, i) => `<span class="node" data-i="${i}" style="top:${8 + i * 14}%"></span>`).join('') + `<span class="packet" style="top:${8}%"></span>`;
    this.railLabel.textContent = 'N01–N07 · 纵向光流';
  }

  bind() {
    this.stage.addEventListener('click', e => {
      if (e.target.closest('button')) return;
      if (!this.tapReady || this.busy || this.overlay.classList.contains('on')) return;
      if (this.mode === 'tap' && this.resolveTap) {
        this.resolveTap();
        this.resolveTap = null;
      }
    });
    this.modeBtn.addEventListener('click', e => {
      e.stopPropagation();
      this.mode = this.mode === 'tap' ? 'auto' : 'tap';
      this.modeBtn.textContent = this.mode === 'tap' ? '点触' : '自动';
      if (this.mode === 'auto' && this.tapReady && this.resolveTap) {
        clearTimeout(this.autoTimer);
        this.autoTimer = setTimeout(() => {
          if (this.resolveTap) { const r = this.resolveTap; this.resolveTap = null; r(); }
        }, 1600);
      }
    });
    this.skipBtn.addEventListener('click', e => {
      e.stopPropagation();
      this.postDone('skip_to_test');
    });
    document.addEventListener('keydown', e => {
      if (e.key === 'a' || e.key === 'A') this.modeBtn.click();
      if (e.key === ' ' || e.key === 'Enter') {
        if (this.tapReady && !this.busy && !this.overlay.classList.contains('on')) {
          e.preventDefault();
          if (this.resolveTap) { const r = this.resolveTap; this.resolveTap = null; r(); }
        }
      }
    });
  }

  ensureAudio() {
    if (this.audioCtx) return;
    try {
      const C = window.AudioContext || window.webkitAudioContext;
      this.audioCtx = new C();
      this.audioCtx.resume?.();
    } catch (_) {}
  }

  clickSound() {
    if (!this.audioCtx) return;
    const ctx = this.audioCtx, o = ctx.createOscillator(), g = ctx.createGain();
    o.type = 'sine'; o.frequency.value = 600; g.gain.value = .025;
    o.connect(g); g.connect(ctx.destination); o.start(); o.stop(ctx.currentTime + .04);
  }

  setNode(index, { kicker, name } = {}) {
    this.node = index;
    const n = NODE_DATA[index];
    this.chapterKicker.textContent = kicker || n.kicker;
    this.chapterName.textContent = name || n.name;
    this.chapterCount.textContent = `${String(index + 1).padStart(2, '0')} / 07`;
    [...this.rail.querySelectorAll('.node')].forEach((el, i) => {
      el.classList.toggle('active', i === index || (index === 0 && i === 1));
      el.classList.toggle('done', i < index && !(index === 1 && i === 0));
    });
    this.railLabel.textContent = name || n.label;
  }

  setPair() {
    this.chapterKicker.textContent = 'N01 / N02 · 身心健康';
    this.chapterName.textContent = 'N01 生理健康 · N02 心理健康';
    this.chapterCount.textContent = '01–02 / 07';
    this.node = 0;
    [...this.rail.querySelectorAll('.node')].forEach((el, i) => {
      el.classList.toggle('active', i <= 1);
      el.classList.toggle('done', false);
    });
    this.railLabel.textContent = 'N01 生理健康 / N02 心理健康';
  }

  showScene(html, cls = '') {
    this.scene.className = `scene ${cls}`;
    this.scene.innerHTML = html;
  }

  type(text) {
    clearInterval(this.typeTimer);
    this.caption.innerHTML = '<p><span id="capText"></span><span class="cursor"></span></p>';
    const target = this.caption.querySelector('#capText');
    const chars = Array.from(text);
    let i = 0;
    this.tapReady = false;
    this.tapHint.classList.remove('on');
    this.typeTimer = setInterval(() => {
      i++;
      target.textContent = chars.slice(0, i).join('');
      if (i >= chars.length) {
        clearInterval(this.typeTimer);
        this.afterType();
      }
    }, 24);
  }

  afterType() {
    const min = 1200;
    setTimeout(() => {
      if (this.busy) return;
      this.tapReady = true;
      if (this.mode === 'tap') this.tapHint.classList.add('on');
      if (this.mode === 'auto') {
        clearTimeout(this.autoTimer);
        this.autoTimer = setTimeout(() => {
          if (this.resolveTap) { const r = this.resolveTap; this.resolveTap = null; r(); }
        }, 2800);
      }
    }, min);
  }

  say(text, { auto = 0 } = {}) {
    this.ensureAudio();
    this.type(text);
    return new Promise(resolve => {
      this.resolveTap = () => {
        clearTimeout(this.autoTimer);
        this.tapHint.classList.remove('on');
        this.tapReady = false;
        resolve();
      };
      if (this.mode === 'auto') {
        clearTimeout(this.autoTimer);
        this.autoTimer = setTimeout(() => {
          if (this.resolveTap) { const r = this.resolveTap; this.resolveTap = null; r(); }
        }, Math.max(2000, auto || 3000));
      }
    });
  }

  hideTape() { this.tape.classList.add('hide'); }
  showTape() { this.tape.classList.remove('hide'); }

  async travelTo(index, { label, name, hold = 2500 } = {}) {
    this.hideTape();
    this.travelEl.classList.add('on');
    this.travelLabel.innerHTML = `${label || ''}<small>${name || NODE_DATA[index].name} · 节点线光点已到达</small>`;
    this.setNode(index, { name });
    const packet = this.rail.querySelector('.packet');
    packet.style.top = `${8 + index * 14}%`;
    this.travelEl.querySelector('.travel-dot')?.animate([
      { opacity: .2, transform: 'translate(-50%,-50%) scale(.6)' },
      { opacity: 1, transform: 'translate(-50%,-50%) scale(1.5)', offset: .4 },
      { opacity: 0, transform: 'translate(-50%,-50%) scale(1)' }
    ], { duration: hold, easing: 'ease-in-out' });
    await new Promise(r => setTimeout(r, hold));
    this.travelEl.classList.remove('on');
    this.showTape();
  }

  async popup({ kind = 'good', title, text, button = '继续', dim = false, rested = false, auto = 0 }) {
    this.tape.classList.add('hide');
    this.overlay.className = `overlay on ${dim ? 'dim' : ''} ${rested ? 'rested' : ''}`;
    this.overlay.innerHTML = `
      ${rested ? `<div class="rested"><div class="head"><div class="hair"></div><div class="eye l"></div><div class="eye r"></div><div class="mouth"></div></div><div class="body"></div></div>` : ''}
      <div class="paper-pop">
        <div class="pop-k">${kind === 'good' ? 'FLOW RESTORED' : kind === 'partial' ? 'FLOW PARTIAL' : 'FLOW BLOCKED'}</div>
        <div class="pop-title">${title}</div>
        <p>${text}</p>
        <div class="pop-actions"><button type="button" id="popNext">${button}</button></div>
      </div>`;
    return new Promise(resolve => {
      let done = false;
      const finish = () => {
        if (done) return;
        done = true;
        clearTimeout(timer);
        this.overlay.className = 'overlay';
        this.overlay.innerHTML = '';
        this.showTape();
        resolve();
      };
      const timer = auto ? setTimeout(finish, auto) : null;
      this.overlay.querySelector('#popNext').addEventListener('click', e => {
        e.stopPropagation();
        finish();
      }, { once: true });
    });
  }

  async gamePopup(score, { full, partial, zero, titleFull, titlePartial, titleZero }) {
    if (score >= 8) return this.popup({ kind: 'good', title: titleFull, text: full });
    if (score > 0) return this.popup({ kind: 'partial', title: titlePartial, text: partial });
    return this.popup({ kind: 'bad', title: titleZero, text: zero, dim: true, rested: true });
  }

  postDone(reason) {
    if (this.posted) return;
    this.posted = true;
    try {
      if (window.parent !== window) window.parent.postMessage({ type: 'tuantuan:module1-done', reason }, '*');
      else console.log('[m1v5] done', reason);
    } catch (_) {}
  }

  async finish() {
    this.endcard.classList.add('on');
    this.endcard.querySelector('#toTest')?.addEventListener('click', () => this.postDone('completed'), { once: true });
  }
}

export { NODE_DATA };
