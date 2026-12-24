const GROUPS = ['a', 'b', 'c'];
const GROUP_COLOR = { a: '#62d8c3', b: '#ffd479', c: '#b58cff' };
const ITEMS = [
  { g: 'a', t: 1, s: '◇' }, { g: 'b', t: 4, s: '△' }, { g: 'c', t: 7, s: '○' },
  { g: 'a', t: 2, s: '◇' }, { g: 'b', t: 5, s: '△' }, { g: 'c', t: 8, s: '○' },
  { g: 'a', t: 3, s: '◇' }, { g: 'b', t: 6, s: '△' }, { g: 'c', t: 9, s: '○' }
];

export async function shelfGame(engine) {
  const scene = engine.sceneEl;
  scene.innerHTML = `
    <div class="scene-layer shelf-scene">
      <div class="shelf-hud"><span></span><span><b id="shelfCount">0</b> / 9</span></div>
      <div class="shelf" id="shelf">
        ${GROUPS.map(g => `<div class="shelf-bin" data-group="${g}" style="--g:${GROUP_COLOR[g]};border-color:${GROUP_COLOR[g]}33"><span class="bin-count" data-count>0</span></div>`).join('')}
      </div>
      <div class="falling-item" id="shelfItem" style="display:none"></div>
      <div class="shelf-tools" id="shelfTools">
        <button data-order="time" aria-label="生成时间">↕</button>
        <button data-order="logic" aria-label="逻辑序列">⌁</button>
      </div>
    </div>`;

  const shelf = scene.querySelector('#shelf');
  const bins = [...scene.querySelectorAll('.shelf-bin')];
  const itemEl = scene.querySelector('#shelfItem');
  const countEl = scene.querySelector('#shelfCount');
  const tools = scene.querySelector('#shelfTools');
  let queue = ITEMS.slice().sort(() => Math.random() - 0.5);
  let placed = 0;
  let dragging = null;
  let finished = false;
  let finish;
  const done = new Promise(resolve => { finish = resolve; });

  const nextItem = () => {
    if (queue.length === 0) {
      itemEl.style.display = 'none';
      return;
    }
    const item = queue[0];
    itemEl.textContent = item.s;
    itemEl.style.color = GROUP_COLOR[item.g];
    itemEl.style.borderColor = `${GROUP_COLOR[item.g]}88`;
    itemEl.style.display = 'block';
    itemEl.style.left = '50%';
    itemEl.style.top = '16%';
    itemEl.style.opacity = '1';
    itemEl.dataset.group = item.g;
    itemEl.dataset.time = String(item.t);
    itemEl.style.transform = 'translateX(-50%)';
  };

  const addToBin = (bin, item) => {
    const g = item.g;
    const existing = bin.querySelectorAll('.shelf-item').length;
    if (bin.dataset.group !== g) {
      bin.classList.add('shake');
      setTimeout(() => bin.classList.remove('shake'), 340);
      engine.audio.bad();
      return false;
    }
    const chip = document.createElement('div');
    chip.className = 'shelf-item';
    chip.dataset.time = String(item.t);
    chip.textContent = item.s;
    bin.appendChild(chip);
    if (existing + 1 >= 3) {
      bin.querySelectorAll('.shelf-item').forEach(x => x.remove());
      const compact = document.createElement('div');
      compact.className = 'shelf-item compressed';
      compact.textContent = '×3';
      bin.appendChild(compact);
    }
    const count = bin.querySelectorAll('.shelf-item').length ? 3 : existing + 1;
    bin.querySelector('[data-count]').textContent = String(Math.min(3, existing + 1));
    placed += 1;
    countEl.textContent = String(placed);
    engine.audio.good();
    return true;
  };

  nextItem();

  const resetDrag = () => {
    itemEl.style.left = '50%';
    itemEl.style.top = '16%';
    itemEl.style.zIndex = '';
    itemEl.style.transform = 'translateX(-50%)';
    itemEl.style.pointerEvents = '';
  };

  itemEl.addEventListener('pointerdown', e => {
    if (finished) return;
    e.preventDefault();
    const r = itemEl.getBoundingClientRect();
    dragging = { dx: e.clientX - r.left, dy: e.clientY - r.top };
    itemEl.setPointerCapture?.(e.pointerId);
    itemEl.style.zIndex = '9';
    itemEl.style.pointerEvents = 'none';
  }, { passive: false });

  scene.addEventListener('pointermove', e => {
    if (!dragging || !itemEl.isConnected) return;
    const sr = scene.getBoundingClientRect();
    itemEl.style.left = `${e.clientX - sr.left - dragging.dx}px`;
    itemEl.style.top = `${e.clientY - sr.top - dragging.dy}px`;
    itemEl.style.transform = 'none';
  }, { passive: true });

  scene.addEventListener('pointerup', async e => {
    if (!dragging) return;
    dragging = null;
    itemEl.style.pointerEvents = '';
    const bin = document.elementsFromPoint(e.clientX, e.clientY).find(x => x.classList?.contains('shelf-bin'));
    if (!bin) {
      resetDrag();
      return;
    }
    const item = queue[0];
    if (!item) return;
    if (!addToBin(bin, item)) {
      resetDrag();
      return;
    }
    queue.shift();
    itemEl.style.display = 'none';
    if (queue.length === 0) {
      // All placed; sequence is checked by choosing the order control.
      tools.classList.add('need-order');
      setTimeout(() => nextItem(), 300);
    } else {
      setTimeout(() => nextItem(), 360);
    }
  }, { passive: true });

  tools.querySelectorAll('button').forEach(btn => {
    btn.addEventListener('click', () => {
      if (placed < 9 || finished) return;
      tools.querySelectorAll('button').forEach(b => b.classList.remove('on'));
      btn.classList.add('on');
      if (btn.dataset.order === 'logic') {
        shelf.classList.add('win');
        engine.audio.good();
        finished = true;
        setTimeout(() => finish({ placed: 9, ordered: true }), 700);
      } else {
        engine.audio.bad();
        shelf.classList.add('shake');
        setTimeout(() => shelf.classList.remove('shake'), 350);
      }
    }, { passive: true });
  });
  if (new URLSearchParams(location.search).has('debug')) {
    window.__M1_DEBUG_SHELF = () => {
      if (finished) return;
      finished = true;
      finish({ placed: 9, ordered: true });
    };
  }
  return done;
}
