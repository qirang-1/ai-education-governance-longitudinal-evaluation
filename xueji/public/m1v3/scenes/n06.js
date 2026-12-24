import { parkingGame } from '../../m1v2/games/parking.js';
import { huarongGame } from '../../m1v2/games/huarong.js';

export async function n06(engine) {
  engine.setLevel(4, {
    node: 'N06 复述 / 机械复述',
    phase: 'LEVEL 05 / 07 · 复述与结构'
  });

  engine.mount(`
    <div class="m1v3-scene">
      <div class="m1v3-intro" style="padding-top:125px">
        <div class="intro-kicker">N06 · 复述 / 第一段</div>
        <div class="intro-title">先把车停到正确的车位。</div>
        <div class="intro-sub">机械复述不是“背过”，是原样、完整、可检索。</div>
        <div class="scene-chips"><span class="scene-chip">专业术语</span><span class="scene-chip">核心名词</span><span class="scene-chip">逻辑词</span><span class="scene-chip">限制词</span></div>
      </div>
    </div>`);
  await engine.delay(650);
  await engine.say('光球被带进大脑了。我们要指挥车辆有序停放，不然乱停会堵住后续车辆，光球也到不了卸货点。', { hold: 2200 });
  engine.hideRadio();

  engine.enterGame({
    title: 'N06 · 复述 · 机械复述 · 入场验收',
    objective: '核对车辆内容，把车开到对应车位。停错不会中断流程。'
  });
  const park = await engine.awaitGame(parkingGame(engine), { timeout: 62000 });
  const parkOk = !!park?.success;
  await engine.result({
    tier: parkOk ? 'full' : 'part',
    score: parkOk ? 2 : 0,
    title: parkOk ? '机械复述 · 已入库' : '机械复述 · 保护性通过',
    copy: parkOk
      ? '车辆停进了对应区域，团团可以对着清单找到光球。'
      : '这辆车没有完全停准。清单仍然保留，下一段精细复述继续。',
    auto: 3200
  });

  await engine.travelTo(5, {
    label: 'N06 · 精细复述',
    node: 'N06 复述 / 精细复述',
    phase: 'LEVEL 06 / 07 · 复述与结构'
  });
  engine.mount(`
    <div class="m1v3-scene">
      <div class="m1v3-intro" style="padding-top:125px">
        <div class="intro-kicker">N06 · 复述 / 第二段</div>
        <div class="intro-title">把车厢打开，重拼一遍。</div>
        <div class="intro-sub">不是把词塞回去，是让它们的关系重新对上。</div>
      </div>
    </div>`);
  await engine.delay(600);
  await engine.say('车子停到位了。接下来帮团团把光球卸下来，核对它的状态和完整性。', { hold: 1900 });
  engine.hideRadio();

  engine.enterGame({
    title: 'N06 · 复述 · 精细复述 · 产品验收',
    objective: '双击旋转，拖拽滑动，让相邻接口对上。卡住可以跳过。'
  });
  const hu = await engine.awaitGame(huarongGame(engine), { timeout: 90000 });
  const huOk = !!hu && !hu.timeout && !hu.skipped;
  await engine.result({
    tier: huOk ? 'full' : 'part',
    score: huOk ? 2 : 0,
    title: huOk ? '精细复述 · 已重拼' : '精细复述 · 保护性通过',
    copy: huOk
      ? '缺失的光球被补上关系。团团能用它去理解下一道相似题。'
      : '这块拼图还差几处关系。它被暂时收好，光流仍然继续。',
    auto: 3400
  });

  engine.audio.whoosh();
  await engine.delay(480);
  await engine.travelTo(6, {
    label: 'N07 · 思维导图',
    node: 'N07 思维导图',
    phase: 'LEVEL 07 / 07 · 结构入库'
  });
}
