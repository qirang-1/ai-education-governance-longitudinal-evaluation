export async function exam(engine) {
  engine.setLevel(6, { node: 'N07 → 考试层', phase: 'EXAM / 验收' });
  engine.setZone('visual');
  engine.setTuantuan('bright','团团 · 走进考场');
  engine.mount(`
    <div class="v4-scene"><div class="v4-exam" id="v4Exam">
      <div class="eye"></div><div class="paper"></div><div class="dim"></div>
      <div class="copy" id="v4ExamCopy"></div>
    </div></div>`);
  await engine.delay(750);
  await engine.say('团团开始考试了，但他还没来得及逐个清点这些光球。待他完成这次考试后，我们再来帮助他吧。', { hold: 2350 });
  const el = engine.sceneEl.querySelector('#v4Exam');
  el.classList.add('dim');
  engine.audio.whoosh();
  await engine.delay(1500);
  const copy = engine.sceneEl.querySelector('#v4ExamCopy');
  copy.textContent = '领航员，你想不想成为自己的领航员？';
  copy.classList.add('on');
  await engine.say('领航员，你想不想成为自己的领航员？', { hold: 2200 });
  engine.hideRadio();
  await engine.blackout(1400);
  engine.postDone('completed');
}
