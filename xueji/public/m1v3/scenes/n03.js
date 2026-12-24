import { tuantuanSVG } from '../../m1v2/characters.js';
import { clawAimGame } from '../games/claw.js';

export async function n03(engine) {
  engine.setLevel(1, {
    node: 'N03 认知思维',
    phase: 'LEVEL 02 / 07 · 思维与意识'
  });

  engine.mount(`
    <div class="m1v3-scene">
      <div class="m1v3-doors">
        <div class="m1v3-door left"><span class="ico">△</span><span>形象门</span><small>图像 / 例子 / 示意</small></div>
        <div class="m1v3-door right"><span class="ico">∿</span><span>抽象门</span><small>公式 / 符号 / 逻辑</small></div>
      </div>
      <div class="m1v3-intro" style="padding-top:315px;justify-content:flex-start">
        <div class="intro-kicker">N03 · 认知思维</div>
        <div class="intro-title">有些内容，守门人理解不了。</div>
        <div class="intro-sub">把有用的光球拉回来。变化的光球才值得被送进门。</div>
      </div>
      <div class="m1v3-wallbreak" style="opacity:0"></div>
    </div>`);
  await engine.delay(650);
  await engine.say('快看，团团大脑的守城将士开始接收了。不过有些内容理解不了，不让进。我们要帮他拉回有用的光球。', { hold: 2150 });
  engine.hideRadio();

  engine.enterGame({
    title: 'N03 · 认知思维 · 定向钩爪',
    objective: '拖动瞄准变化光球；松手出爪。方向由你决定。'
  });
  const result = await engine.awaitGame(clawAimGame(engine), { timeout: 62000 });
  const score = result?.score ?? 0;
  const tier = score >= 8 ? 'full' : score > 0 ? 'part' : 'zero';
  await engine.result({
    tier,
    score,
    title: tier === 'full' ? '认知分类 · 清晰' : tier === 'part' ? '认知分类 · 部分接住' : '认知分类 · 暂存',
    copy: tier === 'full'
      ? '变化的形象被拉回形象门，变化的抽象被拉回抽象门。光流重新聚成一条。'
      : tier === 'part'
        ? '你接住了一部分变化光球。剩下的被团团先存起来，等他理解时再打开。'
        : '这次没有接住变化光球。它们被暂存，不会消失。光流仍会继续。',
    auto: 3800
  });

  engine.audio.whoosh();
  await engine.delay(550);
  await engine.travelTo(2, {
    label: 'N04 · 意识留痕',
    node: 'N04 意识留痕',
    phase: 'LEVEL 03 / 07 · 意识与留痕'
  });
}
