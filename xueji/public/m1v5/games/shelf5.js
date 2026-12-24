const ITEMS = [
  { g: 'A', s: '◇', c: '#b9614a' }, { g: 'A', s: '◇', c: '#c58062' }, { g: 'A', s: '◇', c: '#a95342' },
  { g: 'B', s: '△', c: '#6f8b7c' }, { g: 'B', s: '△', c: '#87a593' }, { g: 'B', s: '△', c: '#587566' },
  { g: 'C', s: '○', c: '#c5974f' }, { g: 'C', s: '○', c: '#d8b06b' }, { g: 'C', s: '○', c: '#b4813c' }
];

export function shelf5Markup() {
  return `<div class="n07s">
    <div class="n07s-head"><b>思维导图 · 结构入库</b><span>把同类物品放进同一分区，无法归类的放入暂存架</span></div>
    <div class="n07s-belt" id="n07Belt"><div class="n07s-item" id="n07Item" style="display:none"></div></div>
    <div class="n07s-bins" id="n07Bins">
      <div class="n07s-bin" data-g="A"><span class="n07s-count">0</span></div>
      <div class="n07s-bin" data-g="B"><span class="n07s-count">0</span></div>
      <div class="n07s-bin" data-g="C"><span class="n07s-count">0</span></div>
      <div class="n07s-bin orphan" data-g="O"><span class="n07s-count">暂存</span></div>
    </div>
    <div class="n07s-tools">
      <button data-sort="time">生成时间</button>
      <button data-sort="logic">逻辑序列</button>
      <button data-merge="1" id="n07Merge" disabled>合并压缩包</button>
    </div>
    <div class="n07s-hint" id="n07Hint">分区标签不写出来；观察形状与颜色。</div>
  </div>`;
}

export function shelf5Game(scene) {
  const belt = scene.querySelector('#n07Belt');
  const item = scene.querySelector('#n07Item');
  const bins = [...scene.querySelectorAll('.n07s-bin')];
  const hint = scene.querySelector('#n07Hint');
  const mergeBtn = scene.querySelector('#n07Merge');
  const tools = scene.querySelector('.n07s-tools');
  let queue = ITEMS.slice().sort(() => Math.random() - .5);
  let placed = 0, errors = 0, active = -1, dragging = null, ended = false, packs = 0;
  let resolveDone;
  const done = new Promise(r => { resolveDone = r; });

  const update = () => {
    bins.forEach(b => {
      const n = b.querySelectorAll('.n07s-pack, .n07s-chip').length;
      const c = b.querySelector('.n07s-count');
      if (c) c.textContent = b.dataset.g === 'O' ? '暂存' : String(n);
    });
    mergeBtn.disabled = packs < 2;
  };

  const showNext = () => {
    if (placed >= ITEMS.length) { item.style.display = 'none'; hint.textContent = '全部分类完成。选择正确的排序模式。'; tools.classList.add('ready'); return; }
    active = 0;
    const it = queue[0];
    item.textContent = it.s;
    item.style.color = it.c;
    item.style.borderColor = it.c;
    item.style.display = 'grid';
    item.style.left = '50%';
    item.style.top = '6%';
    item.style.transform = 'translateX(-50%)';
    item.dataset.g = it.g;
    update();
  };

  const add = (bin, it) => {
    if (bin.dataset.g === 'O') {
      bin.classList.add('bad');
      setTimeout(() => bin.classList.remove('bad'), 350);
      errors++;
      hint.textContent = errors >= 3 ? '已经放错三次了。先继续，后面再整理。' : '这个物品不属于任何现有分区，先放暂存架。';
      return false;
    }
    if (bin.dataset.g !== it.g) {
      bin.classList.add('bad'); setTimeout(() => bin.classList.remove('bad'), 350);
      errors++; hint.textContent = '形状/属性不匹配，不要硬塞。';
      if (errors >= 3) { /* continue; no dead end */ }
      return false;
    }
    const chip = document.createElement('div');
    chip.className = 'n07s-chip';
    chip.textContent = it.s;
    chip.style.color = it.c;
    bin.appendChild(chip);
    const n = bin.querySelectorAll('.n07s-chip').length;
    if (n >= 3) {
      bin.querySelectorAll('.n07s-chip').forEach(x => x.remove());
      const pack = document.createElement('div');
      pack.className = 'n07s-pack';
      pack.textContent = '×3';
      bin.appendChild(pack);
      packs++;
    }
    placed++; update(); return true;
  };

  item.addEventListener('pointerdown', e => {
    if (ended) return;
    e.preventDefault();
    dragging = { dx: e.clientX - item.getBoundingClientRect().left, dy: e.clientY - item.getBoundingClientRect().top };
    try { item.setPointerCapture?.(e.pointerId); } catch (_) {}
    item.style.zIndex = '20';
    item.style.transform = 'none';
  });
  scene.addEventListener('pointermove', e => {
    if (!dragging) return;
    const r = scene.getBoundingClientRect();
    item.style.left = (e.clientX - r.left - dragging.dx) + 'px';
    item.style.top = (e.clientY - r.top - dragging.dy) + 'px';
  });
  scene.addEventListener('pointerup', e => {
    if (!dragging) return;
    dragging = null;
    const bin = document.elementsFromPoint(e.clientX, e.clientY).find(x => x.classList?.contains('n07s-bin'));
    if (bin) {
      const it = queue[0];
      if (it && add(bin, it)) {
        queue.shift();
        item.style.display = 'none';
        setTimeout(showNext, 260);
      } else {
        item.style.left = '50%'; item.style.top = '6%'; item.style.transform = 'translateX(-50%)';
      }
    } else {
      item.style.left = '50%'; item.style.top = '6%'; item.style.transform = 'translateX(-50%)';
    }
  });

  mergeBtn.addEventListener('click', () => {
    if (packs < 2) return;
    packs = 0;
    bins.forEach(b => {
      const p = b.querySelector('.n07s-pack');
      if (p) { p.textContent = '超级包'; p.classList.add('super'); }
    });
    hint.textContent = '压缩包已合并成更高层级。';
    update();
  });

  tools.querySelectorAll('[data-sort]').forEach(btn => btn.addEventListener('click', () => {
    if (placed < 9 || ended) return;
    if (btn.dataset.sort === 'logic') {
      hint.textContent = '逻辑序列成立。';
      ended = true;
      setTimeout(() => resolveDone({ placed, ordered: true, errors }), 550);
    } else {
      hint.textContent = '生成时间顺序只能暂时存放，不是逻辑序列。';
      tools.classList.add('bad');
      setTimeout(() => tools.classList.remove('bad'), 350);
    }
  }));

  showNext();
  window.__SHELF5_WIN = () => { if (ended) return; ended = true; resolveDone({ placed: 9, ordered: true, errors }); };
  return done;
}
