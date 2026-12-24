import { eyeGame } from '../games/eye.js';

export async function n0102(engine) {
  engine.setLevel(0, { node: 'N01 / N02 生理与心理', phase: 'LEVEL 01 / 07 · 基础环境' });
  engine.setZone('body');
  engine.setTuantuan('tired','团团 · 紧绷');
  engine.mount(`
    <div class="v4-scene"><div class="v4-copy">
      <div class="k">N01 / N02 · 基础环境</div>
      <h2>身体和情绪，<br>是光流的第一道底座。</h2>
      <p>两堵墙先挡住了光球。你先帮团团把精神提起来。</p>
    </div></div>`);
  await engine.delay(900);
  await engine.say('老师开始讲课了。白色的是对团团有用的东西，黑色及灰色对团团没用，我们要帮助团团获取白球。', { hold: 2200 });
  engine.hideRadio();

  engine.enterGame({ title: 'N01/N02 · 基础环境 · 眼动计时' });
  const result = await engine.awaitGame(eyeGame(engine), { timeout: 62000 });
  const score = result?.score ?? 0;
  const tier = score >= 8 ? 'full' : score > 0 ? 'part' : 'zero';
  engine.setTuantuan(tier==='full'?'bright':tier==='part'?'steady':'tired', tier==='full'?'团团 · 呼吸恢复':tier==='part'?'团团 · 稍微松开':'团团 · 仍在硬撑');
  await engine.result({
    tier, score,
    title: tier === 'full' ? '基础环境 · 恢复' : tier === 'part' ? '基础环境 · 勉强支撑' : '基础环境 · 保护性通过',
    copy: tier === 'full'
      ? '团团的呼吸稳了下来，两堵墙被冲开。光球重新进入身体。'
      : tier === 'part'
        ? '团团恢复了一些精神。墙上只裂开一个小口，光球小了一点，但仍在进入。'
        : '这一次没有恢复精神。团团短暂休养后，光流被保护性放行，继续向前。',
    auto: 3800
  });
  await engine.travelTo('skull', 1, {
    label: 'N03 · 认知思维',
    node: 'N03 认知思维',
    phase: 'LEVEL 02 / 07 · 思维与意识'
  });
}
