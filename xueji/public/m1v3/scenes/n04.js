import { brainSVG } from '../../m1v2/characters.js';
import { hookGame } from '../../m1v2/games/hook.js';

export async function n04(engine) {
  engine.setLevel(2, {
    node: 'N04 意识留痕',
    phase: 'LEVEL 03 / 07 · 意识与留痕'
  });

  engine.mount(`
    <div class="scene-layer lens5-scene">
      <div class="brain-stage" style="bottom:12%">${brainSVG()}</div>
      <div class="m1v3-intro" style="padding-top:80px">
        <div class="intro-kicker">N04 · 意识留痕</div>
        <div class="intro-title">光球正在往上飘走。</div>
        <div class="intro-sub">大脑还没有把注意力投射过来。被注意到的光球，才会留下痕迹。</div>
      </div>
    </div>`);
  await engine.delay(600);
  await engine.say('团团的大脑还没注意到这些新进来的光球。我们需要让目光投射过来，不然它们就跑出去了。', { hold: 2150 });
  engine.hideRadio();

  engine.enterGame({
    title: 'N04 · 意识留痕 · 注意力锚定',
    objective: '大脑左右移动；在光球经过时点击「注意」，向上出钩。'
  });
  const result = await engine.awaitGame(hookGame(engine), { timeout: 62000 });
  const score = result?.score ?? 0;
  const tier = score >= 8 ? 'full' : score > 0 ? 'part' : 'zero';
  await engine.result({
    tier,
    score,
    title: tier === 'full' ? '意识留痕 · 清晰' : tier === 'part' ? '意识留痕 · 部分锚定' : '意识留痕 · 未锚定',
    copy: tier === 'full'
      ? '丝线把光球全部拉住。它们不再往门外飘，开始向大脑深处聚拢。'
      : tier === 'part'
        ? '一部分光球被丝线拉住，另一部分向门外飘去，逐渐变淡。'
        : '这次没有形成锚点。光球从门边散开，但光流仍在往前。',
    auto: 3800
  });

  engine.audio.whoosh();
  await engine.delay(500);
  await engine.travelTo(3, {
    label: 'N05 · 关键字词分析',
    node: 'N05 关键字词分析',
    phase: 'LEVEL 04 / 07 · 接收与校正'
  });
}
