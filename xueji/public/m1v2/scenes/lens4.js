import { clawGame } from '../games/claw.js';
import { tuantuanSVG } from '../characters.js';

export async function lens4(engine) {
  engine.setNode('N03 认知思维');
  engine.mount(`
    <div class="scene-layer gate-scene">
      <div class="gate-wall"></div>
      <div class="gate left"><div><div class="gate-icon">△</div><div>形象门</div></div></div>
      <div class="gate right"><div><div class="gate-icon">∿</div><div>抽象门</div></div></div>
      <div class="tuantuan-stage" style="bottom:10%">${tuantuanSVG('tuantuan-small')}</div>
    </div>`);
  await engine.say('快看，守城将士开始接收了，但有些内容理解不了不让进。我们要帮他拉回有用的光球。', { hold: 2100 });
  engine.hideRadio();
  await clawGame(engine);
  await engine.say('我们先帮团团存着，等他能理解时再给他。', { hold: 1600 });
  engine.hideRadio();
  const scene = engine.sceneEl.querySelector('.gate-scene');
  if (scene) {
    scene.querySelectorAll('.gate').forEach((g, i) => {
      g.style.transition = 'transform .7s ease, opacity .7s';
      g.style.transform = `translateY(-18px) scale(.94)`;
      g.style.opacity = '.6';
    });
    scene.querySelectorAll('.ground-orbs .orb').forEach((o, i) => {
      o.style.transition = 'transform 1.1s ease, opacity 1.1s ease';
      setTimeout(() => {
        o.style.transform = `translate(${(i - 3) * 14}px,-150px) scale(.7)`;
        o.style.opacity = '0';
      }, i * 40);
    });
  }
  await engine.delay(1200);
}
