import { teacherSVG, monsterSVG, tuantuanSVG, orbHTML } from '../characters.js';

export async function lens2(engine) {
  engine.setNode('N01生理健康 / N02心理健康');
  engine.mount(`
    <div class="scene-layer lens2-scene">
      <div class="teacher-stage">${teacherSVG()}</div>
      <div class="monster-stage">${monsterSVG()}</div>
      <div class="void-stage"></div>
      <div class="three-orbs">
        <div class="entangle-orbit"></div>
        <div class="entangle-orbit"></div>
        ${orbHTML('定义 / 符号', 'white')}
        ${orbHTML('噪音', 'black')}
        ${orbHTML('环境音', 'gray')}
      </div>
      <div class="tuantuan-stage">${tuantuanSVG('tuantuan-small')}</div>
      <div class="wall up"></div>
      <div class="wall down"></div>
    </div>`);

  await engine.delay(650);
  await engine.say('老师开始讲课了。白色是对团团有用的，黑、灰色无用。我们要帮他获取白球。', { hold: 1900 });
  engine.hideRadio();
  const scene = engine.sceneEl.querySelector('.lens2-scene');
  const teacher = scene.querySelector('.teacher-stage');
  const monster = scene.querySelector('.monster-stage');
  teacher.style.transform = 'translate(-50%,-70%) scale(.76)';
  teacher.style.opacity = '.7';
  monster.style.transform = 'translate(16%,-35%) scale(.82)';
  monster.style.opacity = '.72';
  const orbs = scene.querySelector('.three-orbs');
  orbs.style.transition = 'transform 1.2s cubic-bezier(.2,.7,.2,1),opacity .7s';
  orbs.style.transform = 'translate(-50%,-34%) scale(.9)';
  orbs.style.opacity = '.85';
  scene.querySelectorAll('.wall').forEach(w => w.classList.add('show'));
  await engine.delay(1000);
  engine.audio.whoosh();
  await engine.delay(500);
}
