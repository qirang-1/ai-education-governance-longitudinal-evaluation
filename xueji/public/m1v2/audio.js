export class AudioKit {
  constructor() {
    this.ctx = null;
    this.master = null;
    this.humNodes = null;
    this.unlocked = false;
    const unlock = () => this.unlock();
    window.addEventListener('pointerdown', unlock, { once: true, passive: true });
    window.addEventListener('touchstart', unlock, { once: true, passive: true });
  }

  async unlock() {
    if (this.unlocked) return;
    try {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;
      this.ctx = new Ctx();
      this.master = this.ctx.createGain();
      this.master.gain.value = 0.55;
      this.master.connect(this.ctx.destination);
      if (this.ctx.state === 'suspended') await this.ctx.resume();
      this.unlocked = true;
    } catch (_) {}
  }

  makeNoiseBuffer(seconds = 1) {
    if (!this.ctx) return null;
    const len = Math.max(1, Math.floor(this.ctx.sampleRate * seconds));
    const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
    return buf;
  }

  startHum() {
    if (!this.ctx || this.humNodes) return;
    const ctx = this.ctx;
    const g = ctx.createGain();
    g.gain.value = 0.015;
    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.value = 52;
    const osc2 = ctx.createOscillator();
    osc2.type = 'triangle';
    osc2.frequency.value = 104;
    const g2 = ctx.createGain();
    g2.gain.value = 0.008;
    osc.connect(g); osc2.connect(g2); g2.connect(g);
    g.connect(this.master);
    const noise = ctx.createBufferSource();
    noise.buffer = this.makeNoiseBuffer(2);
    noise.loop = true;
    const ng = ctx.createGain();
    ng.gain.value = 0.007;
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 900;
    filter.Q.value = 0.7;
    noise.connect(filter); filter.connect(ng); ng.connect(this.master);
    try { osc.start(); osc2.start(); noise.start(); } catch (_) {}
    this.humNodes = { osc, osc2, noise, g, g2, ng };
  }

  stopHum() {
    if (!this.humNodes) return;
    const n = this.humNodes;
    this.humNodes = null;
    try {
      n.g.gain.setTargetAtTime(0, this.ctx.currentTime, 0.12);
      n.osc.stop(this.ctx.currentTime + 0.4);
      n.osc2.stop(this.ctx.currentTime + 0.4);
      n.noise.stop(this.ctx.currentTime + 0.4);
    } catch (_) {}
  }

  tone(freq = 440, dur = 0.12, type = 'sine', gain = 0.08, slide = 0) {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t);
    if (slide) osc.frequency.exponentialRampToValueAtTime(Math.max(40, freq + slide), t + dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(gain, t + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(g); g.connect(this.master);
    try { osc.start(t); osc.stop(t + dur + 0.02); } catch (_) {}
  }

  click() { this.tone(660, 0.05, 'triangle', 0.04); }
  good() { this.tone(740, 0.12, 'sine', 0.08); setTimeout(() => this.tone(988, 0.16, 'sine', 0.06), 55); }
  bad() { this.tone(180, 0.16, 'sawtooth', 0.045, -60); }
  pop() { this.tone(420, 0.08, 'sine', 0.035, 90); }
  claw() { this.tone(260, 0.09, 'square', 0.035, -80); }
  whoosh() {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    const src = this.ctx.createBufferSource();
    src.buffer = this.makeNoiseBuffer(0.55);
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(300, t);
    filter.frequency.exponentialRampToValueAtTime(1600, t + 0.45);
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.045, t + 0.08);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.5);
    src.connect(filter); filter.connect(g); g.connect(this.master);
    try { src.start(t); src.stop(t + 0.6); } catch (_) {}
  }
  staticTick() { this.tone(1200, 0.02, 'square', 0.008); }
}

