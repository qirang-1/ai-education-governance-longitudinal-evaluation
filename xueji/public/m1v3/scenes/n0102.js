import { teacherSVG, monsterSVG, tuantuanSVG, orbHTML } from '../../m1v2/characters.js';
import { eyeGame } from '../games/eye.js';

export async function n0102(engine) {
  engine.setLevel(0, {
    node: 'N01 / N02 生理与心理',
    phase: 'LEVEL 01 / 07 · 基础环境'
  });

  engine.mount(`
    <div class="scene-layer lens2-scene">
      <div class="teacher-stage">${teacherSVG()}</div>
      <div class="monster-stage">${monsterSVG()}</div>
      <div class="void-stage"></div>
      <div class="three-orbs">
        <div class="entangle-orbit"></div><div class="entangle-orbit"></div>
        ${orbHTML('定义 / 符号', 'white')}
        ${orbHTML('噪音', 'black')}
        ${orbHTML('环境音', 'gray')}
      </div>
      <div class="tuantuan-stage">${tuantuanSVG('tuantuan-small')}</div>
      <div class="wall up"></div>
      <div class="wall down"></div>
    </div>`);

  await engine.delay(600);
  await engine.say('老师开始讲课了，白色的是对团团有用的东西，黑色及灰色对团团没用，我们要帮助团团获取白球。', { hold: 2100 });
  engine.hideRadio();

  const scene = engine.sceneEl.querySelector('.lens2-scene');
  const teacher = scene.querySelector('.teacher-stage');
  const monster = scene.querySelector('.monster-stage');
  teacher.style.transform = 'translate(-50%,-72%) scale(.74)';
  teacher.style.opacity = '.58';
  monster.style.transform = 'translate(16%,-30%) scale(.8)';
  monster.style.opacity = '.64';
  const orbs = scene.querySelector('.three-orbs');
  orbs.style.transition = 'transform 1.15s cubic-bezier(.2,.7,.2,1),opacity .7s';
  orbs.style.transform = 'translate(-50%,-40%) scale(.9)';
  orbs.style.opacity = '.82';
  scene.querySelectorAll('.wall').forEach(w => w.classList.add('show'));
  await engine.delay(1100);

  engine.enterGame({
    title: 'N01/N02 · 基础环境 · 眼动计时',
    objective: '点击「停住」，让光球停在绿色缺口；位置每次随机。'
  });
  const result = await engine.awaitGame(eyeGame(engine), { timeout: 62000 });
  const score = result?.score ?? 0;

  const tier = score >= 8 ? 'full' : score > 0 ? 'part' : 'zero';
  const copy = tier === 'full'
    ? '团团终于恢复了精神。两堵墙被冲开一个大洞，光球重新进入通道。'
    : tier === 'part'
      ? '团团恢复了些精神。墙上只裂开一个小口，光球变小了一点，但仍在继续向前。'
      : '光流太弱，墙体没有真正打开。团团先短暂休养了一下，光流被保护性放行。下一关仍然继续。';

  await engine.result({
    tier,
    score,
    title: tier === 'full' ? '基础环境 · 恢复' : tier === 'part' ? '基础环境 · 勉强支撑' : '基础环境 · 保护性通过',
    copy,
    auto: 3900
  });

  // The wall break is a physical result of the timing game, not a separate map.
  engine.mount(`
    <div class="m1v3-scene">
      <div class="m1v3-intro" style="justify-content:flex-start;padding-top:190px">
        <div class="intro-kicker">N01 / N02 · 基础环境</div>
        <div class="intro-title">墙，被光流冲开。</div>
        <div class="intro-sub">不是“过关”，是团团的身体和情绪重新让出了一条缝。</div>
        <div class="m1v3-wallbreak break pass" style="position:relative;bottom:auto;margin-top:26px;width:100%">
          <div class="wall red"></div><div class="wall blue"></div><div class="hole"></div><div class="pass-orb"></div>
        </div>
        <div class="intro-tag">通道恢复 · 光球进入下一层</div>
      </div>
    </div>`);
  engine.audio.whoosh();
  await engine.delay(1650);

  await engine.travelTo(1, {
    label: 'N03 · 认知思维',
    node: 'N03 认知思维',
    phase: 'LEVEL 02 / 07 · 思维与意识'
  });
}
