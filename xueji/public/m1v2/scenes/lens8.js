import { shelfGame } from '../games/shelf.js';

export async function lens8(engine) {
  engine.setNode('N07 思维导图');
  engine.sceneEl.innerHTML = `<div class="scene-layer" style="background:radial-gradient(ellipse at 50% 30%,rgba(36,64,62,.35),transparent 62%)"></div>`;
  await engine.say('光球卸货重组好了，入库记录也留着原样。现在帮团团放到对应位置做好记录，不然浪费空间还不好翻找。', { hold: 2300 });
  engine.hideRadio();
  await shelfGame(engine);
  await engine.say('光球全部有序存放，货架清单列好，团团找起来更方便了。', { hold: 1900 });
  engine.hideRadio();
  engine.fx(`<div style="position:absolute;left:50%;top:38%;width:180px;height:100px;transform:translate(-50%,-50%);border-radius:50%;background:radial-gradient(ellipse,rgba(255,212,121,.18),transparent 68%);filter:blur(8px);animation:pulse 1.6s infinite"></div>`);
  engine.audio.good();
  await engine.delay(1200);
  engine.clearFx();
}
