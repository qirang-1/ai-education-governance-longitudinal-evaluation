import { tuantuanSVG, teacherSVG } from '../characters.js';

export async function opening(engine) {
  engine.setNode('');
  engine.mount(`
    <div class="scene-layer opening">
      <div class="open-copy">
        <div class="task-orbit" style="width:110px;height:110px;margin-bottom:0;opacity:.55">
          <div class="task-core" style="font-size:22px">✦</div>
        </div>
      </div>
      <div class="open-character" id="openCharacter" style="opacity:0;transform:translateY(10px);transition:opacity .7s,transform .7s"></div>
      <div class="open-classroom" id="openClassroom" style="display:none"></div>
      <div style="height:100%"></div>
    </div>`);

  const startHum = () => engine.audio.startHum();
  window.addEventListener('pointerdown', startHum, { once: true });
  setTimeout(startHum, 300);

  await engine.say('你好，领航员。', { hold: 900 });

  const char = engine.sceneEl.querySelector('#openCharacter');
  char.innerHTML = tuantuanSVG('tuantuan-bust');
  requestAnimationFrame(() => {
    char.style.opacity = '1';
    char.style.transform = 'none';
  });
  await engine.say('嘿，看见了吗？这是团团。', { hold: 1150 });

  char.style.transition = 'opacity .55s ease, transform .55s ease';
  char.style.opacity = '0';
  char.style.transform = 'translateY(16px) scale(.96)';
  await engine.delay(380);

  const classroom = engine.sceneEl.querySelector('#openClassroom');
  classroom.style.display = 'block';
  classroom.innerHTML = `
    <div class="class-board"></div>
    <div class="classroom-glow"></div>
    <div class="teacher-figure">${teacherSVG()}</div>
    <div class="student-figure">${tuantuanSVG('tuantuan-bust')}</div>
  `;
  classroom.classList.add('fade-in');
  await engine.delay(400);
  await engine.say('他在学习上遇到了困难，大脑里的知识脉络被看不见的关卡挡住，连意识深处的‘认知光流’都失去了活力，没法把知识顺利变成自己的答案。', { hold: 2100 });

  classroom.style.transition = 'opacity .65s ease, transform .65s ease';
  classroom.style.opacity = '0';
  classroom.style.transform = 'scale(.96)';
  await engine.delay(420);

  engine.mount(`
    <div class="scene-layer center" style="padding:0 20px">
      <div class="task-card glass fade-in">
        <div class="task-orbit"><div class="task-core">✦</div></div>
      </div>
    </div>`);
  await engine.delay(450);
  await engine.say('作为朋友，我们要化身意识领航员，深入他的思维通道，帮他修复这条光流，让它重新明亮、稳固、畅通。', { hold: 2200 });

  await engine.say('准备好了吗？我们出发！', { hold: 900 });
  const value = await engine.choice([
    { label: '准备好了，出发', value: 'start', primary: true },
    { label: '跳过场景，直接测试', value: 'skip' }
  ]);

  if (value === 'skip') {
    engine.audio.whoosh();
    await engine.blackout(700);
    engine.postDone('skip_to_test');
    return false;
  }
  return true;
}

