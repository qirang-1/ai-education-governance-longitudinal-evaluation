import { tuantuanSVG } from '../../m1v2/characters.js';

export async function opening(engine) {
  engine.hideRadio();
  const tt=document.getElementById('v4Tuantuan');if(tt)tt.style.display='none';
  engine.world.classList.add('opening-mode');
  engine.setZone('classroom');
  engine.kicker.textContent = 'PROLOGUE / 光流接入';
  engine.nodeName.textContent = '团团的认知光流';
  engine.levelEl.textContent = '00 / 07';
  [...engine.progressEl.children].forEach(el => el.classList.remove('on', 'done'));
  [...engine.gatesEl.children].forEach(el => el.classList.remove('done', 'active'));

  engine.mount(`
    <div class="v4-scene"><div class="v4-open">
      <div class="k">A COGNITIVE RESCUE / 00</div>
      <h1>意识领航员，<br>请接入团团的光流。</h1>
      <div class="sub">一条暗淡、断续的认知光流，正在等待被重新点亮。</div>
      <div class="portrait">
        <div class="figure" id="v4OpenFigure">${tuantuanSVG('tuantuan-bust')}</div>
        <div class="classroom" id="v4OpenClass"><div class="board"></div><div class="teacher"></div><div class="student"></div></div>
        <div class="orb"><b>✦</b></div>
      </div>
      <div class="task" id="v4OpenTask">无线电正在接通……</div>
      <div class="meta"><i></i><span>PORTRAIT 9:16</span><i></i><span>N01–N07</span></div>
    </div></div>`);

  const figure = engine.sceneEl.querySelector('#v4OpenFigure');
  const classroom = engine.sceneEl.querySelector('#v4OpenClass');
  figure.style.opacity = '0'; figure.style.transform = 'translateX(-50%) translateY(12px)';
  requestAnimationFrame(() => { figure.style.opacity = '1'; figure.style.transform = 'translateX(-50%)'; });

  await engine.delay(450);
  await engine.say('你好，领航员。', { hold: 820 });
  await engine.say('嘿，看见了吗？这是团团。', { hold: 1000 });
  figure.style.opacity = '0'; figure.style.transform = 'translateX(-50%) translateY(14px) scale(.94)';
  await engine.delay(350);
  classroom.classList.add('on');
  engine.sceneEl.querySelector('#v4OpenTask').textContent = '课堂上，一些知识正在进入团团，也在不断漏出去。';
  await engine.delay(380);
  await engine.say('他在学习上遇到了困难，大脑里的知识脉络被一些看不见的关卡挡住了，连意识深处的“认知光流”都失去了活力，没法把知识顺利变成自己的答案。', { hold: 2350 });
  classroom.classList.remove('on');
  engine.sceneEl.querySelector('#v4OpenTask').textContent = '修复光流，需要一位领航员。';
  await engine.delay(380);
  await engine.say('作为朋友，我们现在要做的，就是化身意识领航员，深入他的思维通道，帮他修复这条光流，让它重新变得明亮、稳固、畅通。', { hold: 2200 });
  await engine.say('准备好了吗？我们出发！', { hold: 760 });

  const value = await engine.choice([
    { label: '准备好了，出发', value: 'start', primary: true, sub: '进入团团的认知通道' },
    { label: '跳过场景，直接测试', value: 'skip', sub: '略过模块1与反馈1' }
  ]);
  if (value === 'skip') {
    engine.audio.whoosh(); await engine.blackout(600); engine.postDone('skip_to_test'); return false;
  }
  engine.hideRadio();
  document.getElementById('v4Tuantuan')?.style.removeProperty('display');
  engine.world.classList.remove('opening-mode');
  engine.setTuantuan('tired','团团 · 紧绷');
  await engine.travelTo('body', 0, {
    label: 'N01–N02 · 基础环境层',
    node: 'N01 / N02 生理与心理',
    phase: 'LEVEL 01 / 07 · 基础环境'
  });
  return true;
}
