// 镜头9 · 考试层：镜头从货架拉远 → 团团视野 → 试卷 → 无线电末句 → 再远离变黑
// 位置：共享空间 spine 的 vision 区域（脑内空间的拉远收口，不是孤立场景）。
// 唯一允许黑场处；黑场后由 main 发 postDone('completed')。
import { el, say, sleep, S, stage, hideTape } from '../engine.js';

const LAST = '团团开始考试了，但他还没来得及逐个清点这些光球。待他完成这次考试后，我们再来帮助他吧';

export async function tail(spine) {
  // 镜头已由 spine.journey 同步拉远到视野区域（枕叶·视觉区）
  await sleep(600);

  await say(LAST, { key: true, title: 'TAPE 08' });

  // 再远离 → 整个脑内空间缩小淡出 → 变黑（唯一黑场）
  hideTape();
  const svg = spine.svg;
  svg.style.transition = 'transform 1.8s ease, opacity 1.8s ease';
  svg.style.transformOrigin = '50% 45%';
  svg.style.transform = 'scale(0.6)';
  svg.style.opacity = '0.35';
  await sleep(1700);
  stage.blackout.classList.add('on');
  await sleep(2000);
}