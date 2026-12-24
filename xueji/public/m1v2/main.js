import { Engine } from './engine.js';
import { opening } from './scenes/opening.js';
import { lens2 } from './scenes/lens2.js';
import { lens3 } from './scenes/lens3.js';
import { lens4 } from './scenes/lens4.js';
import { lens5 } from './scenes/lens5.js';
import { lens6 } from './scenes/lens6.js';
import { lens7 } from './scenes/lens7.js';
import { lens8 } from './scenes/lens8.js';
import { lens9 } from './scenes/lens9.js';
import { jointA } from './transitions/jointA.js';
import { jointB } from './transitions/jointB.js';
import { jointC } from './transitions/jointC.js';
import { jointD } from './transitions/jointD.js';
import { jointE } from './transitions/jointE.js';
import { jointF } from './transitions/jointF.js';

const stage = document.getElementById('m1-stage');
const engine = new Engine(stage);

(async () => {
  const start = await opening(engine);
  if (!start) return;
  await jointA(engine);
  await lens2(engine);
  await lens3(engine);
  await jointB(engine);
  await lens4(engine);
  await jointC(engine);
  await lens5(engine);
  await lens6(engine);
  await jointD(engine);
  await lens7(engine);
  await jointE(engine);
  await lens8(engine);
  await jointF(engine);
  await lens9(engine);
  engine.postDone('completed');
})().catch(err => {
  console.error('[module1]', err);
  const stage = document.getElementById('m1-stage');
  if (stage) {
    const el = document.createElement('div');
    el.style.cssText = 'position:absolute;inset:0;z-index:99;background:#02090b;color:#9bbab2;display:grid;place-items:center;font-size:12px;text-align:center;padding:30px;line-height:1.8';
    el.textContent = '场景加载失败，请刷新后重试。';
    stage.appendChild(el);
  }
});
