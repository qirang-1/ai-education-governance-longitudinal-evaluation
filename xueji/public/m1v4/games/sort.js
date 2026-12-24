const ITEMS = [
  { t: '虽然但是', a: '逻辑关系词' },
  { t: '无机物', a: '专业术语' },
  { t: '至少', a: '限制词' },
  { t: '注意事项', a: '标记词' },
  { t: '价值', a: '专业术语' },
  { t: '抽象函数', a: '专业术语' }
];
const BINS = ['限制词', '专业术语', '逻辑关系词', '标记词'];

export async function sortGame(engine) {
  const scene = engine.sceneEl;
  scene.innerHTML = `
    <div class="v4-scene"><div class="v4-sort">
      <div class="head"><b>把它拖进正确的词类</b><span>选错只算这一次，后面继续</span></div>
      <div class="belt" id="v4Belt"><div class="card" id="v4Card">虽然但是</div></div>
      <div class="bins" id="v4Bins">${BINS.map(b => `<div class="bin" data-bin="${b}">${b}</div>`).join('')}</div>
      <div class="hud"><div>剩余 <b id="v4SortLeft">6</b> 次</div><div>得分 <b id="v4SortScore">0</b> / 8</div></div>
      <div class="hint">按住卡片，拖到下方词类；松手判定。</div>
    </div></div>`;
  const card = scene.querySelector('#v4Card'), belt = scene.querySelector('#v4Belt'), bins = [...scene.querySelectorAll('#v4Bins .bin')];
  const leftEl = scene.querySelector('#v4SortLeft'), scoreEl = scene.querySelector('#v4SortScore');
  let index = 0, score = 0, dragging = null, ended = false;
  const queue = ITEMS.slice().sort(() => Math.random() - 0.5);
  let resolveDone;
  const done = new Promise(r => { resolveDone = r; });

  const draw = () => {
    if (index >= queue.length) { ended = true; setTimeout(() => resolveDone({ score }), 450); return; }
    card.textContent = queue[index].t;
    card.style.display = 'flex';
    card.style.left = '50%'; card.style.top = '18%';
    card.style.transform = 'translate(-50%,-50%)';
    card.classList.remove('drag');
    leftEl.textContent = queue.length - index;
  };

  const hitBin = (cx, cy) => document.elementsFromPoint(cx, cy).find(el => el.classList?.contains('bin'));

  card.addEventListener('pointerdown', e => {
    if (ended) return;
    e.preventDefault();
    dragging = true;
    try { card.setPointerCapture?.(e.pointerId); } catch (_) {}
    card.classList.add('drag');
    const r = card.getBoundingClientRect();
    card.style.transition = 'none';
    card.style.left = e.clientX + 'px';
    card.style.top = e.clientY + 'px';
    card.style.transform = 'translate(-50%,-50%)';
  }, { passive: false });

  scene.addEventListener('pointermove', e => {
    if (!dragging) return;
    const sr = scene.getBoundingClientRect();
    card.style.left = (e.clientX - sr.left) + 'px';
    card.style.top = (e.clientY - sr.top) + 'px';
    bins.forEach(b => b.classList.remove('over'));
    const b = hitBin(e.clientX, e.clientY);
    if (b) b.classList.add('over');
  }, { passive: true });

  scene.addEventListener('pointerup', e => {
    if (!dragging) return;
    dragging = false;
    const b = hitBin(e.clientX, e.clientY);
    bins.forEach(x => x.classList.remove('over'));
    if (!b) { draw(); return; }
    const item = queue[index];
    if (b.dataset.bin === item.a) {
      score += 2; b.classList.add('ok'); engine.audio.good();
      setTimeout(() => b.classList.remove('ok'), 350);
    } else {
      b.classList.add('bad'); engine.audio.bad();
      setTimeout(() => b.classList.remove('bad'), 380);
    }
    index++;
    scoreEl.textContent = Math.min(8, score);
    setTimeout(draw, 300);
  }, { passive: true });

  draw();
  return done;
}
