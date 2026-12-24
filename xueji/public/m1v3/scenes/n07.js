import { shelfGame } from '../../m1v2/games/shelf.js';

export async function n07(engine) {
  engine.setLevel(6, {
    node: 'N07 思维导图',
    phase: 'LEVEL 07 / 07 · 结构入库'
  });

  engine.mount(`
    <div class="m1v3-scene">
      <div class="m1v3-intro" style="padding-top:115px">
        <div class="intro-kicker">N07 · 思维导图</div>
        <div class="intro-title">把光球放到它该在的位置。</div>
        <div class="intro-sub">同类吸附，异类进暂存架。货架不只是收纳，是下一次检索的路径。</div>
        <div class="intro-rail"></div>
        <div class="intro-tag">结构入库 · 建立检索路径</div>
      </div>
    </div>`);
  await engine.delay(650);
  await engine.say('光球卸货重组好了，入库记录也留着原样。现在帮团团放到对应位置做好记录，不然浪费空间还不好翻找。', { hold: 2250 });
  engine.hideRadio();

  engine.enterGame({
    title: 'N07 · 思维导图 · 结构入库',
    objective: '拖动物品进同类货架；全部归位后选择逻辑序列。'
  });
  const result = await engine.awaitGame(shelfGame(engine), { timeout: 76000 });
  const placed = result?.placed ?? 0;
  const ok = placed >= 9 && result?.ordered;
  await engine.result({
    tier: ok ? 'full' : placed > 0 ? 'part' : 'zero',
    score: placed,
    title: ok ? '结构入库 · 有序' : '结构入库 · 暂存',
    copy: ok
      ? '货架有了分类清单，也有了逻辑顺序。团团下一次找它，会更快。'
      : '有些光球还没找到位置。它们留在暂存架，光流没有因此断掉。',
    auto: 3600
  });

  engine.audio.whoosh();
  await engine.delay(420);
  await engine.travelTo(6, {
    label: '考试层 · 验收',
    node: 'N07 → 考试',
    phase: 'EXAM / 验收'
  });
}
