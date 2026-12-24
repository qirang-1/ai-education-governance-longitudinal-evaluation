import { aimGame } from '../games/aim.js';

export async function n03(engine) {
  engine.setLevel(1, { node: 'N03 认知思维', phase: 'LEVEL 02 / 07 · 思维与意识' });
  engine.setZone('skull');
  engine.setTuantuan('focused','团团 · 试着聚焦');
  engine.mount(`
    <div class="v4-scene"><div class="v4-copy">
      <div class="k">N03 · 颅骨门</div>
      <h2>形象进左门，<br>抽象进右门。</h2>
      <p>但先要抓住那些正在变化的光球。乱码会被门弹开。</p>
    </div></div>`);
  await engine.delay(700);
  await engine.say('快看，团团大脑的守城将士开始接收了。不过有些内容理解不了，不让进。我们要帮他拉回有用的光球。', { hold: 2200 });
  engine.hideRadio();
  engine.enterGame({ title: 'N03 · 认知思维 · 定向钩爪' });
  const result = await engine.awaitGame(aimGame(engine), { timeout: 62000 });
  const score = result?.score ?? 0;
  const tier = score >= 8 ? 'full' : score > 0 ? 'part' : 'zero';
  engine.setTuantuan(tier==='full'?'bright':tier==='part'?'focused':'tired', tier==='full'?'团团 · 接住了':tier==='part'?'团团 · 接住一半':'团团 · 还在漏');
  await engine.result({
    tier, score,
    title: tier === 'full' ? '认知入口 · 清晰' : tier === 'part' ? '认知入口 · 部分接住' : '认知入口 · 暂存',
    copy: tier === 'full'
      ? '变化的形象与抽象被拉回对应的门。光流重新聚成一条，进入颅骨。'
      : tier === 'part'
        ? '一部分变化光球被接住。剩下的被暂存，等团团理解时再打开。'
        : '这次没有接住变化光球。它们被暂存，但光流仍会进入大脑。',
    auto: 3800
  });
  await engine.travelTo('brain', 2, {
    label: 'N04 · 意识留痕',
    node: 'N04 意识留痕',
    phase: 'LEVEL 03 / 07 · 意识与留痕'
  });
}
