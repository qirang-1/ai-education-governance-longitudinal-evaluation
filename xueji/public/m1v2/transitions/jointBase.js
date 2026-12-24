export async function runJoint(engine, { chips, path, duration = 1300, synapse = false, fade = false }) {
  engine.hideRadio();
  const layer = document.createElement('div');
  layer.className = 'joint-layer';
  const svgPath = path || 'M115 32 L115 330';
  layer.innerHTML = `
    <div class="joint-map">
      ${synapse ? '<div class="joint-synapse"></div>' : ''}
      <svg class="joint-svg" viewBox="0 0 230 390" style="position:absolute;inset:0;width:100%;height:100%;overflow:visible">
        <path d="${svgPath}" fill="none" stroke="rgba(127,224,205,.25)" stroke-width="1" stroke-dasharray="3 5"/>
      </svg>
      ${chips.map(c => `<div class="joint-chip" data-id="${c.id}" style="top:${c.y}%;left:${c.x ?? 50}%">${c.label}</div>`).join('')}
      <div class="joint-dot" style="left:${chips[0].x ?? 50}%;top:${chips[0].y}%;transform:translate(-50%,-50%)"></div>
    </div>`;
  engine.stage.appendChild(layer);
  const dot = layer.querySelector('.joint-dot');
  const chipEls = [...layer.querySelectorAll('.joint-chip')];
  chipEls[0]?.classList.add('on');
  engine.audio.whoosh();
  await engine.delay(180);

  const start = { x: chips[0].x ?? 50, y: chips[0].y };
  const stops = chips.slice(1);
  for (const stop of stops) {
    const dx = (stop.x ?? 50) - start.x;
    const dy = stop.y - start.y;
    const a = dot.animate([
      { transform: 'translate(-50%,-50%) translate(0,0)' },
      { transform: `translate(-50%,-50%) translate(${dx * 2.3}px,${dy * 3.9}px)` }
    ], { duration, easing: 'cubic-bezier(.3,.05,.2,1)', fill: 'forwards' });
    await a.finished.catch(() => {});
    const target = layer.querySelector(`.joint-chip[data-id="${stop.id}"]`);
    target?.classList.add('on');
    engine.audio.pop();
    await engine.delay(220);
    start.x = stop.x ?? 50; start.y = stop.y;
    dot.style.left = `${start.x}%`; dot.style.top = `${start.y}%`;
    dot.style.transform = 'translate(-50%,-50%)';
  }

  if (fade) {
    await engine.delay(300);
    layer.style.transition = 'opacity 1.2s ease';
    layer.style.opacity = '0';
    await engine.delay(1100);
  } else {
    await engine.delay(300);
    layer.style.transition = 'opacity .45s ease';
    layer.style.opacity = '0';
    await engine.delay(420);
  }
  layer.remove();
}
