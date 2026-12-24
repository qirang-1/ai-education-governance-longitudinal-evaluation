export async function lens9(engine) {
  engine.clearNode();
  engine.mount(`
    <div class="scene-layer exam-scene">
      <div class="exam-vignette"></div>
      <div class="exam-eye"></div>
      <div class="exam-paper"></div>
    </div>`);
  await engine.delay(600);
  await engine.say('团团开始考试了，但他还没来得及逐个清点光球。待他完成考试后，我们再来帮他吧。', { hold: 2400 });
  const scene = engine.sceneEl.querySelector('.exam-scene');
  scene?.classList.add('dim');
  engine.audio.whoosh();
  await engine.delay(1400);
  await engine.say('领航员，你想不想成为自己的领航员？', { hold: 2200 });
  engine.hideRadio();
  await engine.blackout(1400);
}
