const CELLS = [
  [0, 0], [0, 1], [0, 2], [1, 2], [1, 1], [1, 0],
  [2, 0], [2, 1], [2, 2], [2, 3], [3, 3], [4, 3]
];
const EDGES = [
  [0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6],
  [6, 7], [7, 8], [8, 9], [9, 10], [10, 11]
];
const TYPES = ['square', 'double', 'triangle', 'circle', 'chain'];
const DIRS = [[-1, 0], [0, 1], [1, 0], [0, -1]];
const DIR_NAMES = ['n', 'e', 's', 'w'];
const OPP = ['s', 'w', 'n', 'e'];

function cellKey(r, c) { return `${r},${c}`; }
function findCellIndex(r, c) { return CELLS.findIndex(([rr, cc]) => rr === r && cc === c); }
function portTypeFor(index, dir) {
  const [r, c] = CELLS[index];
  const [dr, dc] = DIRS[DIR_NAMES.indexOf(dir)];
  const other = findCellIndex(r + dr, c + dc);
  if (other < 0) return null;
  const edge = EDGES.find(([a, b]) => (a === index && b === other) || (b === index && a === other));
  if (!edge) return null;
  return TYPES[EDGES.indexOf(edge) % TYPES.length];
}

function shuffled(arr) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export async function huarongGame(engine) {
  const scene = engine.sceneEl;
  const miniEdges = EDGES.map(([a, b]) => {
    const [ar, ac] = CELLS[a], [br, bc] = CELLS[b];
    return `<line x1="${ac + .5}" y1="${ar + .5}" x2="${bc + .5}" y2="${br + .5}" stroke="rgba(222,210,190,.34)" stroke-width=".05"/>`;
  }).join('');
  scene.innerHTML = `
    <div class="scene-layer huarong-scene">
      <div style="position:absolute;left:16px;right:16px;top:calc(58px + env(safe-area-inset-top,0px));text-align:center;font-size:9px;color:#b8d5cc">双击旋转 · 拖拽滑动 · 相邻匹配自动连线</div>
      <div class="board-wrap">
        <div class="huarong-board" id="hrBoard">
          ${Array.from({ length: 25 }, (_, i) => `<div class="huarong-cell" data-r="${Math.floor(i / 5)}" data-c="${i % 5}"></div>`).join('')}
        </div>
        <div class="huarong-target">
          <div class="mini-grid" id="hrMini">
            ${Array.from({ length: 25 }, (_, i) => `<div class="mini-cell" data-r="${Math.floor(i / 5)}" data-c="${i % 5}"></div>`).join('')}
            <svg class="mini-edges" viewBox="0 0 5 5" preserveAspectRatio="none">${miniEdges}</svg>
          </div>
          <div class="ring" id="hrRing"></div>
        </div>
      </div>
      <div class="huarong-tools">
        <button data-tool="reset" aria-label="拆解重置">↺</button>
        <button data-tool="hint" aria-label="提示">?</button>
        <button data-tool="replay" aria-label="重看动画">▶</button>
      </div>
    </div>`;

  const board = scene.querySelector('#hrBoard');
  const cells = [...board.querySelectorAll('.huarong-cell')];
  const miniCells = [...scene.querySelectorAll('#hrMini .mini-cell')];
  const ring = scene.querySelector('#hrRing');
  let blocks = [];

  // Target ghost: home cells + 11 edge segments.
  CELLS.forEach(([r, c], idx) => {
    const m = miniCells[r * 5 + c];
    if (m) {
      m.classList.add('on');
      m.textContent = String(idx + 1);
    }
  });

  const makeBlock = (home) => {
    const [r, c] = CELLS[home];
    const el = document.createElement('div');
    el.className = 'huarong-block';
    el.dataset.home = String(home);
    el.innerHTML = `<div class="block-face"></div><span class="num">${home + 1}</span>`;
    const block = { home, el, rot: 0 };
    blocks.push(block);
    return block;
  };

  const portHTML = (block) => {
    const ports = {};
    DIR_NAMES.forEach(d => { ports[d] = portTypeFor(block.home, d); });
    const rotated = {};
    DIR_NAMES.forEach((d, i) => {
      const type = ports[d];
      if (!type) return;
      rotated[DIR_NAMES[(i + block.rot) % 4]] = type;
    });
    return DIR_NAMES.map(d => rotated[d] ? `<i class="conn ${d} ${rotated[d]}"></i>` : '').join('');
  };

  const renderBlock = (block) => {
    const face = block.el.querySelector('.block-face');
    face.innerHTML = portHTML(block);
    face.style.transform = `rotate(${block.rot * 90}deg)`;
  };

  const placeBlocks = () => {
    cells.forEach(cell => { cell.innerHTML = ''; });
    blocks.forEach(block => {
      const [r, c] = CELLS[block.home];
      const target = cells[r * 5 + c];
      target.appendChild(block.el);
      block.el.style.position = 'absolute';
      renderBlock(block);
    });
  };

  const init = () => {
    board.querySelectorAll('.huarong-block').forEach(b => b.remove());
    blocks = [];
    for (let i = 0; i < 12; i++) makeBlock(i);
    const allCells = shuffled(Array.from({ length: 25 }, (_, i) => i));
    const occupied = new Set();
    blocks.forEach(block => {
      let ci;
      do { ci = allCells.pop(); } while (occupied.has(ci));
      occupied.add(ci);
      const [r, c] = [Math.floor(ci / 5), ci % 5];
      block.el.dataset.r = String(r);
      block.el.dataset.c = String(c);
      block.rot = Math.floor(Math.random() * 4);
      cells[ci].appendChild(block.el);
      renderBlock(block);
    });
    update();
  };

  const moveToCell = (block, targetCell, sourceCell) => {
    const occupant = targetCell.querySelector('.huarong-block');
    if (occupant === block) {
      targetCell.appendChild(block.el);
      return;
    }
    targetCell.appendChild(block.el);
    if (occupant && sourceCell && sourceCell.classList.contains('huarong-cell')) sourceCell.appendChild(occupant);
    block.el.dataset.r = targetCell.dataset.r;
    block.el.dataset.c = targetCell.dataset.c;
    engine.audio.pop();
    update();
  };

  const currentCellOf = (block) => {
    const cell = block.el.parentElement;
    return cell?.classList.contains('huarong-cell') ? cell : null;
  };

  const cellOfBlock = (block) => {
    const cell = currentCellOf(block);
    return cell ? [Number(cell.dataset.r), Number(cell.dataset.c)] : null;
  };

  const blockAt = (r, c) => blocks.find(b => {
    const pos = cellOfBlock(b);
    return pos && pos[0] === r && pos[1] === c;
  });

  const rotatedPort = (block, dir) => {
    const baseDirs = DIR_NAMES;
    for (let i = 0; i < 4; i++) {
      const base = baseDirs[i];
      if (DIR_NAMES[(i + block.rot) % 4] === dir) return portTypeFor(block.home, base);
    }
    return null;
  };

  const update = () => {
    let count = 0;
    EDGES.forEach(([a, b], ei) => {
      const [ar, ac] = CELLS[a], [br, bc] = CELLS[b];
      const ba = blockAt(ar, ac), bb = blockAt(br, bc);
      if (!ba || !bb) return;
      if (ba.home !== a || bb.home !== b) return;
      const type = TYPES[ei % TYPES.length];
      const dr = br - ar;
      const dc = bc - ac;
      const d = dr === 0 && dc === 1 ? 'e' : dr === 1 && dc === 0 ? 's' : dr === -1 && dc === 0 ? 'n' : 'w';
      const op = OPP[DIR_NAMES.indexOf(d)];
      if (rotatedPort(ba, d) === type && rotatedPort(bb, op) === type) count++;
    });
    ring.style.background = `conic-gradient(#ffd479 0deg ${count / 11 * 360}deg, rgba(255,255,255,.12) ${count / 11 * 360}deg 360deg)`;
    if (count === 11) {
      // The final win also requires every block at home.
      const home = blocks.every(b => {
        const p = cellOfBlock(b);
        return p && p[0] === CELLS[b.home][0] && p[1] === CELLS[b.home][1];
      });
      if (home) {
        board.classList.add('win');
        engine.audio.good();
        setTimeout(() => finish(true), 500);
      }
    }
  };

  let finished = false;
  let finish;
  const done = new Promise(resolve => { finish = resolve; });

  // Pointer drag + double-tap rotate.
  let drag = null;
  let lastTap = 0;
  board.addEventListener('pointerdown', e => {
    const blockEl = e.target.closest('.huarong-block');
    if (!blockEl) return;
    e.preventDefault();
    const block = blocks.find(b => b.el === blockEl);
    if (!block) return;
    const sourceCell = blockEl.parentElement;
    const br = board.getBoundingClientRect();
    const er = blockEl.getBoundingClientRect();
    board.appendChild(blockEl);
    blockEl.style.position = 'absolute';
    blockEl.style.width = `${er.width}px`;
    blockEl.style.height = `${er.height}px`;
    blockEl.style.left = `${er.left - br.left}px`;
    blockEl.style.top = `${er.top - br.top}px`;
    drag = { block, startX: e.clientX, startY: e.clientY, moved: false, pointerId: e.pointerId, sourceCell };
    blockEl.setPointerCapture?.(e.pointerId);
    blockEl.classList.add('dragging');
  }, { passive: false });

  board.addEventListener('pointermove', e => {
    if (!drag) return;
    if (Math.abs(e.clientX - drag.startX) + Math.abs(e.clientY - drag.startY) > 6) drag.moved = true;
    const br = board.getBoundingClientRect();
    const el = drag.block.el;
    el.style.left = `${e.clientX - br.left - el.offsetWidth / 2}px`;
    el.style.top = `${e.clientY - br.top - el.offsetHeight / 2}px`;
    el.style.zIndex = '8';
  }, { passive: true });

  board.addEventListener('pointerup', e => {
    if (!drag) return;
    const el = drag.block.el;
    el.classList.remove('dragging');
    el.style.left = '';
    el.style.top = '';
    el.style.width = '';
    el.style.height = '';
    el.style.zIndex = '';
    el.style.pointerEvents = 'none';
    if (drag.moved) {
      const hit = document.elementsFromPoint(e.clientX, e.clientY).find(x => x.classList?.contains('huarong-cell'));
      if (hit && board.contains(hit)) moveToCell(drag.block, hit, drag.sourceCell);
      else if (drag.sourceCell) moveToCell(drag.block, drag.sourceCell, drag.sourceCell);
    } else {
      if (drag.sourceCell) drag.sourceCell.appendChild(drag.block.el);
      const now = performance.now();
      if (now - lastTap < 360) {
        drag.block.rot = (drag.block.rot + 1) % 4;
        renderBlock(drag.block);
        engine.audio.click();
        drag.block.el.classList.add('bad');
        setTimeout(() => drag.block.el.classList.remove('bad'), 300);
        update();
        lastTap = 0;
      } else {
        lastTap = now;
      }
    }
    el.style.pointerEvents = '';
    drag = null;
  }, { passive: true });

  scene.querySelectorAll('[data-tool]').forEach(btn => {
    btn.addEventListener('click', () => {
      if (btn.dataset.tool === 'reset') init();
      if (btn.dataset.tool === 'hint') {
        const target = miniCells.find((c, i) => CELLS.some(([r, cc]) => r * 5 + cc === i) && !blocks.some(b => {
          const p = cellOfBlock(b);
          return p && p[0] === Math.floor(i / 5) && p[1] === i % 5 && b.home === CELLS.findIndex(([r2, c2]) => r2 * 5 + c2 === i);
        }));
        if (target) {
          target.style.background = 'rgba(255,212,121,.55)';
          setTimeout(() => { target.style.background = ''; }, 900);
        }
      }
      if (btn.dataset.tool === 'replay') {
        board.style.transition = 'opacity .35s';
        board.style.opacity = '.35';
        setTimeout(() => { board.style.opacity = '1'; }, 350);
      }
    }, { passive: true });
  });

  init();
  if (new URLSearchParams(location.search).has('debug')) {
    window.__M1_DEBUG_SOLVE_HUARONG = () => {
      blocks.forEach(block => {
        const [r, c] = CELLS[block.home];
        block.rot = 0;
        cells[r * 5 + c].appendChild(block.el);
        block.el.dataset.r = String(r);
        block.el.dataset.c = String(c);
        renderBlock(block);
      });
      update();
    };
  }
  return done;
}
