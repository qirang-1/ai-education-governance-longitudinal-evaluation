import { tuantuanSVG, teacherSVG } from '../../m1v2/characters.js';

export async function opening(engine) {
  engine.hideRadio();
  engine.stage.classList.remove('in-game');
  engine.topKicker.textContent = 'PROLOGUE / 光流接入';
  engine.topNode.textContent = '团团的认知光流';
  engine.levelEl.textContent = '00 / 07';
  [...engine.progressEl.children].forEach(el => el.classList.remove('on', 'done'));
  [...engine.gatesEl.children].forEach(el => el.classList.remove('on', 'done', 'active'));

  engine.mount(`
    <div class="m1v3-scene">
      <div class="m1v3-opening">
        <div class="prologue-title">A COGNITIVE RESCUE / 00</div>
        <h1>意识领航员，<br>请接入团团的光流。</h1>
        <div class="prologue-sub">一条暗淡、断续的认知光流，正在等待被重新点亮。</div>
        <div class="open-stage" id="openStage">
          <div class="open-ring"></div>
          <div class="open-figure" id="openFigure"></div>
          <div class="classroom" id="openClassroom">
            <div class="class-board"></div>
            <div class="class-teacher">${teacherSVG()}</div>
            <div class="class-desk"></div>
            <div class="class-student">${tuantuanSVG('tuantuan-bust')}</div>
          </div>
        </div>
        <div class="task-orb"><b>✦</b></div>
        <div class="task-line" id="openTaskLine">无线电正在接通……</div>
        <div class="open-meta"><i></i><span>PORTRAIT MODE 9:16</span><i></i><span>14 NODES / 07 LEVELS</span></div>
      </div>
    </div>`);

  const figure = engine.sceneEl.querySelector('#openFigure');
  const classroom = engine.sceneEl.querySelector('#openClassroom');
  figure.innerHTML = tuantuanSVG('tuantuan-bust');
  figure.style.opacity = '0';
  figure.style.transform = 'translateX(-50%) translateY(12px)';
  requestAnimationFrame(() => {
    figure.style.opacity = '1';
    figure.style.transform = 'translateX(-50%)';
  });

  await engine.delay(480);
  await engine.say('你好，领航员。', { hold: 820 });
  await engine.say('嘿，看见了吗？这是团团。', { hold: 1050 });

  figure.style.transition = 'opacity .45s ease, transform .5s ease';
  figure.style.opacity = '0';
  figure.style.transform = 'translateX(-50%) translateY(16px) scale(.94)';
  await engine.delay(360);
  classroom.classList.add('on');
  await engine.delay(450);
  engine.sceneEl.querySelector('#openTaskLine').textContent = '课堂上，一些知识正在进入团团，也在不断漏出去。';
  await engine.say('他在学习上遇到了困难，大脑里的知识脉络被一些看不见的关卡挡住了，连意识深处的“认知光流”都失去了活力，没法把知识顺利变成自己的答案。', { hold: 2350 });

  classroom.classList.remove('on');
  await engine.delay(450);
  engine.sceneEl.querySelector('#openTaskLine').textContent = '修复光流，需要一位领航员。';
  await engine.say('作为朋友，我们现在要做的，就是化身意识领航员，深入他的思维通道，帮他修复这条光流，让它重新变得明亮、稳固、畅通。', { hold: 2200 });
  await engine.say('准备好了吗？我们出发！', { hold: 780 });

  const value = await engine.choice([
    { label: '准备好了，出发', value: 'start', primary: true, sub: '进入团团的认知通道' },
    { label: '跳过场景，直接测试', value: 'skip', sub: '略过模块1与反馈1' }
  ]);

  if (value === 'skip') {
    engine.audio.whoosh();
    await engine.blackout(600);
    engine.postDone('skip_to_test');
    return false;
  }

  engine.hideRadio();
  engine.sceneEl.style.transition = 'opacity .4s ease, transform .65s ease';
  engine.sceneEl.style.opacity = '0';
  engine.sceneEl.style.transform = 'scale(1.035)';
  await engine.delay(420);
  await engine.travelTo(0, {
    label: 'N01–N02 · 基础环境层',
    node: 'N01 / N02 生理与心理',
    phase: 'LEVEL 01 / 07 · 基础环境'
  });
  return true;
}
