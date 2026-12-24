import { conveyorGame } from '../games/conveyor.js';

export async function lens6(engine) {
  engine.setNode('N05 关键词分析');
  engine.sceneEl.innerHTML = `
    <div class="scene-layer conveyor-scene">
    </div>`;
  await engine.say('团团注意到新光球了，我们要快速分拣，不然堵在传送带上，后续光球进不来，连线也不够用了。', { hold: 2200 });
  engine.hideRadio();
  const result = await conveyorGame(engine);
  let tier = 'zero';
  let text = '';
  if (result.score >= 8) {
    tier = 'full';
    text = '团团分清这些光球了，知道该送去哪里了。';
  } else if (result.score > 0) {
    tier = 'part';
    text = '团团大致分清，知道部分光球去向。';
  } else {
    tier = 'zero';
    text = '团团太累来不及处理，需要休养。';
  }

  if (tier === 'zero') engine.audio.bad();
  await engine.modal({
    html: `<p>${text}</p>`,
    actions: [{ label: '继续', value: 'ok', primary: true }]
  });
  if (tier === 'zero') {
    await engine.modal({
      html: `<div class="rest-card"><div class="rest-orb"></div></div>`,
      actions: [{ label: '继续', value: 'ok', primary: true }]
    });
  }

  const cars = engine.sceneEl.querySelector('#cvCars');
  if (cars) cars.style.opacity = '1';
  engine.audio.whoosh();
  await engine.delay(1200);
}

