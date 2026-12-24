import { sortGame } from '../games/sort.js';

export async function n05(engine) {
  engine.setLevel(3, { node: 'N05 关键字词分析', phase: 'LEVEL 04 / 07 · 接收与校正' });
  engine.setZone('temporal');
  engine.setTuantuan('focused','团团 · 抓住骨架');
  engine.mount(`
    <div class="v4-scene"><div class="v4-copy">
      <div class="k">N05 · 颞叶分拣带</div>
      <h2>光球太多，<br>必须一边看一边分。</h2>
      <p>逻辑关系词、专业术语、限制词、标记词。拖进对应车厢。</p>
    </div></div>`);
  await engine.delay(700);
  await engine.say('团团注意到新光球了，我们要快速分拣，不然堵在传送带上，后续光球进不来，连线也不够用了。', { hold: 2200 });
  engine.hideRadio();
  engine.enterGame({ title: 'N05 · 关键字词分析 · 准入分拣' });
  const result = await engine.awaitGame(sortGame(engine), { timeout: 60000 });
  const score = Math.min(8, result?.score ?? 0);
  const tier = score >= 8 ? 'full' : score > 0 ? 'part' : 'zero';
  engine.setTuantuan(tier==='full'?'bright':tier==='part'?'steady':'tired', tier==='full'?'团团 · 分清':tier==='part'?'团团 · 大致分清':'团团 · 还堵着');
  await engine.result({
    tier, score,
    title: tier === 'full' ? '准入分拣 · 清晰' : tier === 'part' ? '准入分拣 · 部分清晰' : '准入分拣 · 堵塞',
    copy: tier === 'full'
      ? '不同的词被送进对应装配车，光流变成一条清楚的骨架。'
      : tier === 'part'
        ? '部分光球被分对，仍有光球堵在传送带上。光流继续。'
        : '分拣没有建立起来。光球暂时堆在传送带，但你没有因此被卡死。',
    auto: 3700
  });
  await engine.travelTo('hippo', 4, {
    label: 'N06 · 复述 · 机械层',
    node: 'N06 复述 / 机械复述',
    phase: 'LEVEL 05 / 07 · 复述与结构'
  });
}
