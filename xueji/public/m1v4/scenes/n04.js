import { attentionGame } from '../games/attention.js';

export async function n04(engine) {
  engine.setLevel(2, { node: 'N04 意识留痕', phase: 'LEVEL 03 / 07 · 意识与留痕' });
  engine.setZone('brain');
  engine.setTuantuan('focused','团团 · 试着注意');
  engine.mount(`
    <div class="v4-scene"><div class="v4-copy">
      <div class="k">N04 · 大脑内部</div>
      <h2>光球正在失重。<br>被看见，才会留下痕迹。</h2>
      <p>把注意力照过去，持续照住，直到它们被锚定。</p>
    </div></div>`);
  await engine.delay(750);
  await engine.say('团团的大脑还没注意到这些新进来的光球。我们需要让目光投射过来，不然它们就跑出去了。', { hold: 2200 });
  engine.hideRadio();
  engine.enterGame({ title: 'N04 · 意识留痕 · 注意力光束' });
  const result = await engine.awaitGame(attentionGame(engine), { timeout: 60000 });
  const score = Math.min(8, result?.score ?? 0);
  const tier = score >= 8 ? 'full' : score > 0 ? 'part' : 'zero';
  engine.setTuantuan(tier==='full'?'bright':tier==='part'?'focused':'tired', tier==='full'?'团团 · 看见了':tier==='part'?'团团 · 看见一部分':'团团 · 眼神飘走');
  await engine.result({
    tier, score,
    title: tier === 'full' ? '意识留痕 · 清晰' : tier === 'part' ? '意识留痕 · 部分锚定' : '意识留痕 · 未锚定',
    copy: tier === 'full'
      ? '光球被注意力持续照住，留下金色的连接。它们开始向大脑深处聚拢。'
      : tier === 'part'
        ? '一部分光球被照住并留下痕迹，另一部分仍向门外飘去。'
        : '这一次注意力没有稳定停留。光球散开，但光流仍继续往颞叶走。',
    auto: 3800
  });
  await engine.travelTo('temporal', 3, {
    label: 'N05 · 关键字词分析',
    node: 'N05 关键字词分析',
    phase: 'LEVEL 04 / 07 · 接收与校正'
  });
}
