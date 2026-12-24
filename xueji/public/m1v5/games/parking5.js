const SLOTS = [
  { label: '专业术语', icon: '⌘' },
  { label: '核心名词', icon: '◆' },
  { label: '修饰词1', icon: '~' },
  { label: '逻辑词', icon: '⇄' },
  { label: '修饰词2', icon: '≈' },
  { label: '限制词', icon: '⊂' }
];

export function parking5Markup() {
  return `<div class="n06p">
    <div class="n06p-title">机械复述 · 入场验收</div>
    <div class="n06p-sub">核对车辆内容，开到对应车位</div>
    <div class="n06p-grid" id="p5Grid">
      ${SLOTS.map((s, i) => `<div class="p5-slot" data-i="${i}" data-label="${s.label}"><b>${s.icon}</b><span>${s.label}</span></div>`).join('')}
      ${Array.from({ length: 9 }, (_, i) => `<div class="p5-cell" data-c="${i}"></div>`).join('')}
      <div class="p5-car" id="p5Car"><span>无机物</span></div>
    </div>
    <div class="p5-controls">
      <button data-act="fwd">前进</button><button data-act="turn">转向</button>
      <button data-act="back">撤回</button><button data-act="skip">跳过本关</button>
    </div>
    <div class="p5-hint">左上角的车位是「专业术语」；把车开过去。</div>
  </div>`;
}

export function parking5Game(scene) {
  const grid = scene.querySelector('#p5Grid');
  const car = scene.querySelector('#p5Car');
  const slots = [...scene.querySelectorAll('.p5-slot')];
  const cells = [...scene.querySelectorAll('.p5-cell')];
  let r = 4, c = 1, dir = 0, busy = false, ended = false;
  const dirs = [[-1, 0], [0, 1], [1, 0], [0, -1]]; // up right down left
  const place = () => {
    const cell = r < 2 ? slots[r * 3 + c] : cells[(r - 2) * 3 + c];
    if (!cell) return;
    const x = cell.offsetLeft + cell.offsetWidth / 2 - car.offsetWidth / 2;
    const y = cell.offsetTop + cell.offsetHeight / 2 - car.offsetHeight / 2;
    car.style.transform = `translate(${x}px,${y}px) rotate(${dir * 90}deg)`;
    car.style.zIndex = 5;
  };
  return new Promise(resolve => {
    const finish = (success, skipped = false) => { if (ended) return; ended = true; resolve({ success, skipped }); };
    const check = () => {
      if (r === 0 && c === 0) { finish(true); return true; } // 专业术语 slot index 0
      return false;
    };
    scene.addEventListener('click', e => {
      const btn = e.target.closest('[data-act]');
      if (!btn || busy || ended) return;
      busy = true;
      const act = btn.dataset.act;
      if (act === 'skip') { finish(false, true); return; }
      if (act === 'turn') { dir = (dir + 1) % 4; place(); }
      else {
        const sign = act === 'back' ? -1 : 1;
        const nr = r + dirs[dir][0] * sign, nc = c + dirs[dir][1] * sign;
        if (nr >= 0 && nr < 5 && nc >= 0 && nc < 3) {
          r = nr; c = nc;
          if (r >= 2) { // lower maze area
            car.style.filter = 'brightness(1.1)';
            setTimeout(() => car.style.filter = '', 160);
          }
          place();
          if (r < 2 && check()) { car.style.background = '#6f8b7c'; return; }
        }
      }
      setTimeout(() => { busy = false; }, 140);
    });
    // initial placement: cells are 9 lower cells; slots are top row in CSS layout
    requestAnimationFrame(() => {
      // lower cells start after 6 slots; 9 cells in 3x3
      r = 4; c = 1;
      place();
    });
  });
}
