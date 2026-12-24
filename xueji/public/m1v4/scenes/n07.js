import { shelfGame } from '../../m1v2/games/shelf.js';

export async function n07(engine) {
  engine.setLevel(6, { node: 'N07 思维导图', phase: 'LEVEL 07 / 07 · 结构入库' });
  engine.setZone('brain');
  engine.setTuantuan('focused','团团 · 建结构');
  engine.mount(`
    <div class="v4-scene"><div class="v4-copy">
      <div class="k">N07 · 前额叶 · 结构货架</div>
      <h2>不是收起来，<br>是下一次能找得到。</h2>
      <p>同类吸附，异类进暂存架。最后选择正确的逻辑序列。</p>
    </div></div>`);
  await engine.delay(700);
  await engine.say('光球卸货重组好了，入库记录也留着原样。现在帮团团放到对应位置做好记录，不然浪费空间还不好翻找。', { hold: 2250 });
  engine.hideRadio();
  engine.enterGame({ title: 'N07 · 思维导图 · 结构入库' });
  const result = await engine.awaitGame(shelfGame(engine), { timeout: 76000 });
  const placed = result?.placed ?? 0;
  const ok = placed >= 9 && result?.ordered;
  engine.setTuantuan(ok?'bright':placed>0?'steady':'tired', ok?'团团 · 找得到':placed>0?'团团 · 暂存':'团团 · 一团乱');
  await engine.result({
    tier: ok ? 'full' : placed > 0 ? 'part' : 'zero', score: placed,
    title: ok ? '结构入库 · 有序' : '结构入库 · 暂存',
    copy: ok ? '货架有了分类清单，也有了逻辑顺序。团团下一次找它，会更快。' : '有些光球还没找到位置。它们留在暂存架，光流没有断。',
    auto: 3600
  });
  await engine.travelTo('visual', 6, {
    label: '考试层 · 验收',
    node: 'N07 → 考试',
    phase: 'EXAM / 验收'
  });
}
