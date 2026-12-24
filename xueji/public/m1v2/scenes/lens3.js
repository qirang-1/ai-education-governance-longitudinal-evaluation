import { eyeMassage } from '../games/eyeMassage.js';

export async function lens3(engine) {
  engine.setNode('N01生理健康 / N02心理健康');
  await engine.say('警告！团团睡眠不足、精神不佳，需帮助他放松提振。', { hold: 1500 });
  engine.hideRadio();
  const result = await eyeMassage(engine);
  const wall = engine.sceneEl.querySelector('#wallVis');
  let tier = 'zero';
  let text = '';
  if (result.score >= 8) {
    tier = 'full';
    text = '团团终于在你的努力下恢复了精神，这墙再也挡不了了，我们继续帮他吸收光球吧。';
  } else if (result.score > 0) {
    tier = 'part';
    text = '团团恢复了些许精神，墙不再能完全挡住光球了。';
  } else {
    tier = 'zero';
    text = '看来团团太累了，光球被完全挡住，需要好好休养。';
  }

  if (tier === 'zero') {
    engine.audio.bad();
    const dim = document.createElement('div');
    dim.style.cssText = 'position:absolute;inset:0;background:rgba(0,4,5,.78);z-index:5;transition:opacity .5s';
    engine.sceneEl.querySelector('.wall-scene')?.appendChild(dim);
    await engine.delay(450);
  }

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

  if (wall) {
    wall.classList.remove('hole-small');
    if (tier === 'full' || tier === 'zero') wall.classList.add('hole-big');
    else wall.classList.add('hole-small');
    wall.classList.add('pass');
  }
  engine.audio.good();
  await engine.delay(1500);
  engine.audio.whoosh();
  await engine.delay(450);
}
