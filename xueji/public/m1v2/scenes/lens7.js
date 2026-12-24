import { parkingGame } from '../games/parking.js';
import { huarongGame } from '../games/huarong.js';

export async function lens7(engine) {
  engine.setNode('N06 复述');
  engine.sceneEl.innerHTML = `<div class="scene-layer" style="background:radial-gradient(ellipse at 50% 38%,rgba(23,67,64,.35),transparent 65%)"></div>`;
  await engine.say('光球带进大脑了，我们要指挥车辆有序停放，不然乱停会堵住后续车辆，光球也到不了卸货点。', { hold: 2200 });
  engine.hideRadio();
  await parkingGame(engine);
  await engine.say('车子停到位了，团团可以对着清单找光球。接下来帮他把光球卸下来吧。', { hold: 1900 });
  engine.hideRadio();
  await engine.say('打开车厢核对光球状态，类似华容道。', { hold: 1500 });
  engine.hideRadio();
  await huarongGame(engine);
  await engine.say('之前收留的光球派上用场了，补上缺失部分，团团就能理解看清，下次也方便找到。', { hold: 2100 });
  engine.hideRadio();
  engine.fx(`<div style="position:absolute;left:50%;top:36%;width:120px;height:120px;transform:translate(-50%,-50%);border-radius:50%;background:radial-gradient(circle,rgba(255,212,121,.24),transparent 65%);filter:blur(5px);animation:pulse 1.4s ease-in-out infinite"></div>`);
  engine.audio.good();
  await engine.delay(1300);
  engine.clearFx();
}
