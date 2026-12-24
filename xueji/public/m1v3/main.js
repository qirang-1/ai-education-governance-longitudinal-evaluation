import { Engine } from './engine.js';
import { opening } from './scenes/opening.js';
import { n0102 } from './scenes/n0102.js';
import { n03 } from './scenes/n03.js';
import { n04 } from './scenes/n04.js';
import { n05 } from './scenes/n05.js';
import { n06 } from './scenes/n06.js';
import { n07 } from './scenes/n07.js';
import { exam } from './scenes/exam.js';

const stage = document.getElementById('m1-stage');
const engine = new Engine(stage);
window.__m1 = engine;

(async () => {
  const started = await opening(engine);
  if (!started) return;
  await n0102(engine);
  await n03(engine);
  await n04(engine);
  await n05(engine);
  await n06(engine);
  await n07(engine);
  await exam(engine);
})().catch(err => {
  console.error('[m1v3]', err);
  const el = document.createElement('div');
  el.style.cssText = 'position:absolute;inset:0;z-index:99;background:#02090b;color:#9bbab2;display:grid;place-items:center;font:12px/1.8 Microsoft YaHei;text-align:center;padding:30px';
  el.textContent = '光流暂时断了。刷新页面，或跳过模块1进入测试。';
  stage.appendChild(el);
});
