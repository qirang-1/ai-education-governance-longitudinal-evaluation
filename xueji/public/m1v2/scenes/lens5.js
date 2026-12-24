import { hookGame } from '../games/hook.js';
import { brainSVG } from '../characters.js';

export async function lens5(engine) {
  engine.setNode('N04 意识留痕');
  engine.sceneEl.innerHTML = `
    <div class="scene-layer lens5-scene">
      <div class="brain-stage" style="bottom:12%">${brainSVG()}</div>
    </div>`;
  await engine.say('团团的大脑还没注意到新光球，我们要让目光投射过来，不然它们就跑出去了。', { hold: 2100 });
  engine.hideRadio();
  const result = await hookGame(engine);
  let tier = 'zero';
  let text = '';
  if (result.score >= 8) {
    tier = 'full';
    text = '团团终于注意到这些光球了，它们再也不会跑出去，我们继续帮他吸收吧。';
  } else if (result.score > 0) {
    tier = 'part';
    text = '团团注意到部分光球，它们不会跑光了。';
  } else {
    tier = 'zero';
    text = '团团太累了没注意到光球，需要休养。';
  }

  if (tier === 'zero') {
    engine.audio.bad();
    await engine.delay(300);
  }
  await engine.modal({
    html: `<p>${text}</p>`,
    actions: [{ label: '继续', value: 'ok', primary: true }]
  });
  if (tier === 'zero') {
    await engine.modal({
      html: `<div class="rest-card"><div class="rest-orb"></div></div>`,
      actions: [{ label: '继续', value: 'ok', primary: true }]
    });
  }

  const scene = engine.sceneEl.querySelector('.lens5-scene');
  if (scene) {
    const lines = document.createElement('div');
    lines.style.cssText = 'position:absolute;inset:0;pointer-events:none;opacity:.8';
    lines.innerHTML = `<div style="position:absolute;left:22%;top:30%;width:1px;height:32%;background:linear-gradient(180deg,rgba(255,212,121,.6),transparent);transform:rotate(12deg)"></div>
      <div style="position:absolute;left:50%;top:30%;width:1px;height:38%;background:linear-gradient(180deg,rgba(255,212,121,.6),transparent)"></div>
      <div style="position:absolute;left:76%;top:30%;width:1px;height:32%;background:linear-gradient(180deg,rgba(255,212,121,.6),transparent);transform:rotate(-12deg)"></div>`;
    scene.appendChild(lines);
    scene.querySelectorAll('.orb').forEach((o, i) => {
      o.style.transition = 'transform 1s ease, opacity 1s ease';
      setTimeout(() => {
        o.style.transform = `translate(${(i - 2) * 6}px,120px) scale(.72)`;
        o.style.opacity = '0';
      }, i * 45);
    });
  }
  engine.audio.good();
  await engine.delay(1200);
}
