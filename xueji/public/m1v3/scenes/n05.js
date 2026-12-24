import { conveyorGame } from '../../m1v2/games/conveyor.js';

export async function n05(engine) {
  engine.setLevel(3, {
    node: 'N05 关键字词分析',
    phase: 'LEVEL 04 / 07 · 接收与校正'
  });

  engine.mount(`
    <div class="m1v3-scene">
      <div class="m1v3-intro" style="padding-top:100px">
        <div class="intro-kicker">N05 · 关键字词分析</div>
        <div class="intro-title">传送带开始加速。</div>
        <div class="intro-sub">限制词、术语、逻辑关系、标记词。光球落进筛选区时，只有一次选择。</div>
        <div class="intro-rail"></div>
        <div class="intro-tag">准入阶段 · 构建理解逻辑</div>
      </div>
    </div>`);
  await engine.delay(600);
  await engine.say('团团注意到新光球了，我们要快速分拣，不然堵在传送带上，后续光球进不来，连线也不够用了。', { hold: 2200 });
  engine.hideRadio();

  engine.enterGame({
    title: 'N05 · 关键字词分析 · 准入分拣',
    objective: '光球落入筛选区时，选对应的词类。选对得分。'
  });
  const result = await engine.awaitGame(conveyorGame(engine), { timeout: 62000 });
  const score = result?.score ?? 0;
  const tier = score >= 8 ? 'full' : score > 0 ? 'part' : 'zero';
  await engine.result({
    tier,
    score,
    title: tier === 'full' ? '准入分拣 · 清晰' : tier === 'part' ? '准入分拣 · 部分清晰' : '准入分拣 · 堵塞',
    copy: tier === 'full'
      ? '关键词被分进正确的装配车，光流变成一条清楚的骨架。'
      : tier === 'part'
        ? '一部分词被分对，仍有光球堵在传送带上。光流继续前行。'
        : '分类没有建立起来。光球暂时堆在传送带，但你没有因此被卡死。',
    auto: 3700
  });

  engine.audio.whoosh();
  await engine.delay(500);
  await engine.travelTo(4, {
    label: 'N06 · 复述 · 机械层',
    node: 'N06 复述 / 机械复述',
    phase: 'LEVEL 05 / 07 · 复述与结构'
  });
}
