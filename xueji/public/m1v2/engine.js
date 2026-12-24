import { AudioKit } from './audio.js';

export const wait = ms => new Promise(r => setTimeout(r, ms));
export const once = (el, ev, opts) => new Promise(resolve => el.addEventListener(ev, resolve, { once: true, ...opts }));

export class Engine {
  constructor(stage) {
    this.stage = stage;
    this.sceneEl = stage.querySelector('#m1Scene');
    this.fxEl = stage.querySelector('#m1Fx');
    this.nodeEl = stage.querySelector('#m1Node');
    this.radioEl = stage.querySelector('#m1Radio');
    this.radioText = stage.querySelector('#m1RadioText');
    this.choiceEl = stage.querySelector('#m1Choice');
    this.modalWrap = stage.querySelector('#m1Modal');
    this.audio = new AudioKit();
    this.done = false;
    this.currentNode = '';
    this.buildStars();
  }

  buildStars() {
    const box = this.stage.querySelector('#m1Stars');
    if (!box) return;
    for (let i = 0; i < 34; i++) {
      const s = document.createElement('i');
      s.style.left = `${Math.random() * 100}%`;
      s.style.top = `${Math.random() * 100}%`;
      s.style.animationDelay = `${-Math.random() * 4}s`;
      s.style.opacity = `${0.15 + Math.random() * 0.55}`;
      box.appendChild(s);
    }
  }

  mount(html) {
    this.sceneEl.innerHTML = html;
    return this.sceneEl;
  }

  fx(html) {
    this.fxEl.innerHTML = html;
    return this.fxEl;
  }

  clearFx() {
    this.fxEl.innerHTML = '';
  }

  setNode(text) {
    if (!text) {
      this.clearNode();
      return;
    }
    this.currentNode = text;
    this.nodeEl.innerHTML = `<span>${text}</span>`;
    this.nodeEl.classList.add('on');
  }

  clearNode() {
    this.nodeEl.classList.remove('on');
    this.currentNode = '';
  }

  async say(text, opts = {}) {
    const { hold } = opts;
    this.audio.click();
    this.radioEl.classList.remove('off');
    this.radioEl.classList.add('on');
    this.radioEl.classList.remove('up');
    this.radioEl.classList.add('typing');
    this.radioText.textContent = '';
    const chars = Array.from(String(text || ''));
    const holdMs = Number.isFinite(hold) ? hold : Math.max(1500, chars.length * 52);

    return new Promise(resolve => {
      let i = 0;
      let typed = false;
      let finished = false;
      let holdTimer = null;
      let typeTimer = null;

      const completeTyping = () => {
        if (typed) return;
        typed = true;
        if (typeTimer) clearInterval(typeTimer);
        this.radioText.textContent = chars.join('');
        this.radioEl.classList.remove('typing');
        holdTimer = setTimeout(finish, holdMs);
      };

      const finish = () => {
        if (finished) return;
        finished = true;
        if (typeTimer) clearInterval(typeTimer);
        if (holdTimer) clearTimeout(holdTimer);
        this.radioEl.classList.remove('typing');
        this.radioEl.onclick = null;
        // Keep the window and the last line on screen until the scene
        // explicitly hides it. This avoids blank gaps between lines.
        resolve();
      };

      if (!chars.length) {
        completeTyping();
        return;
      }

      typeTimer = setInterval(() => {
        i += 1;
        this.radioText.textContent = chars.slice(0, i).join('');
        if (i >= chars.length) completeTyping();
      }, 23);

      this.radioEl.onclick = () => {
        if (!typed) completeTyping();
        else finish();
      };
    });
  }

  hideRadio() {
    this.radioEl.classList.add('off');
    this.radioEl.classList.remove('on');
    this.radioEl.onclick = null;
  }

  moveRadioUp() {
    this.radioEl.classList.add('up');
  }

  async choice(options) {
    this.choiceEl.innerHTML = options.map((o, idx) => {
      const cls = o.primary ? 'primary' : '';
      const sub = o.sub ? `<small>${o.sub}</small>` : '';
      return `<button type="button" class="${cls}" data-i="${idx}">${o.label}${sub}</button>`;
    }).join('');
    this.choiceEl.classList.add('on');
    return new Promise(resolve => {
      this.choiceEl.querySelectorAll('button').forEach(b => {
        b.addEventListener('click', () => {
          this.audio.click();
          const v = options[Number(b.dataset.i)]?.value;
          this.hideRadio();
          this.choiceEl.classList.remove('on');
          setTimeout(() => { this.choiceEl.innerHTML = ''; }, 220);
          resolve(v);
        }, { once: true });
      });
    });
  }

  async modal({ html, actions = [{ label: '继续', value: 'ok', primary: true }], className = '' }) {
    this.modalWrap.innerHTML = `<div class="m1-modal ${className}">${html}<div class="m1-modal-actions">${actions.map((a, i) => `<button type="button" data-i="${i}" class="${a.primary ? '' : 'ghost'}">${a.label}</button>`).join('')}</div></div>`;
    this.modalWrap.classList.add('on');
    this.modalWrap.setAttribute('aria-hidden', 'false');
    const choice = await new Promise(resolve => {
      this.modalWrap.querySelectorAll('button').forEach((b, i) => {
        b.addEventListener('click', () => {
          this.audio.click();
          this.modalWrap.classList.remove('on');
          this.modalWrap.setAttribute('aria-hidden', 'true');
          setTimeout(() => { this.modalWrap.innerHTML = ''; }, 150);
          resolve(actions[i]?.value ?? 'ok');
        }, { once: true });
      });
    });
    return choice;
  }

  toast(text) {
    const el = document.createElement('div');
    el.className = 'm1-modal-wrap on';
    el.innerHTML = `<div class="m1-modal" style="max-width:280px;text-align:center"><p>${text}</p></div>`;
    this.stage.appendChild(el);
    setTimeout(() => el.remove(), 1500);
  }

  postDone(reason = 'completed') {
    if (this.done) return;
    this.done = true;
    this.audio.stopHum();
    try {
      parent.postMessage({ type: 'tuantuan:module1-done', reason }, '*');
    } catch (_) {}
    if (window.parent === window) {
      document.body.innerHTML = '<div style="height:100%;display:grid;place-items:center;color:#a9c9c0;background:#02090b;font:14px Microsoft YaHei">模块1已完成</div>';
    }
  }

  async blackout(ms = 900) {
    const el = document.createElement('div');
    el.className = 'blackout';
    this.stage.appendChild(el);
    await wait(30);
    el.classList.add('on');
    await wait(ms);
    return el;
  }

  async delay(ms) {
    return wait(ms);
  }
}


