export async function exam(engine) {
  engine.setLevel(6, {
    node: 'N07 → 考试层',
    phase: 'EXAM / 验收'
  });
  engine.mount(`
    <div class="m1v3-exam" id="m1v3Exam">
      <div class="vignette"></div>
      <div class="eye"></div>
      <div class="paper"></div>
      <div class="exam-copy" id="m1v3ExamCopy"></div>
    </div>`);
  await engine.delay(700);
  await engine.say('团团开始考试了，但他还没来得及逐个清点这些光球。待他完成这次考试后，我们再来帮助他吧。', { hold: 2350 });

  const scene = engine.sceneEl.querySelector('#m1v3Exam');
  scene.classList.add('dim');
  engine.audio.whoosh();
  await engine.delay(1500);
  const copy = engine.sceneEl.querySelector('#m1v3ExamCopy');
  copy.textContent = '领航员，你想不想成为自己的领航员？';
  copy.classList.add('on');
  await engine.say('领航员，你想不想成为自己的领航员？', { hold: 2200 });
  engine.hideRadio();
  await engine.blackout(1400);
  engine.postDone('completed');
}
