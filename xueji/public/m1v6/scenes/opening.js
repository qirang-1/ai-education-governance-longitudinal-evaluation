// 镜头1 · 开场：电流声 / 无线电 / 团团像 / 课堂 / 任务 / 双按钮
import { el, say, mountScene, buzz, blip, hideTape, tapeShow, sleep, onCleanup } from '../engine.js';

const L1 = '你好，领航员。';
const L2 = '嘿，看见了吗？这是团团';
const L3 = '他在学习上遇到了困难，大脑里的知识脉络被一些看不见的关卡挡住了，连他意识深处的‘认知光流’都失去了活力，没法把知识顺利变成自己的答案。';
const L4 = '作为朋友，我们现在要做的，就是化身意识领航员，深入他的思维通道，帮他修复这条光流，让它重新变得明亮、稳固、畅通。';
const L5 = '准备好了吗？我们出发！';

function worldSVG() {
  const w = el('div', 'world');
  w.style.cssText = 'position:absolute;inset:0;';
  w.innerHTML = `
  <svg viewBox="0 0 390 844" preserveAspectRatio="xMidYMid slice">
    <rect width="390" height="844" fill="#f4eddd"/>
    <g id="opPortrait" opacity="0" style="transition:opacity .6s">
      <circle cx="195" cy="330" r="86" fill="#e8d5b5" stroke="#3b3226" stroke-width="2"/>
      <circle cx="168" cy="318" r="7" fill="#3b3226"/><circle cx="222" cy="318" r="7" fill="#3b3226"/>
      <path d="M172 352 Q195 368 218 352" fill="none" stroke="#3b3226" stroke-width="2.4"/>
      <path d="M120 520 Q116 430 195 418 Q274 430 270 520 Q235 546 195 546 Q155 546 120 520 Z" fill="#e8d5b5" stroke="#3b3226" stroke-width="2"/>
      <text x="195" y="580" text-anchor="middle" font-size="14" fill="#8a6d3b">团团 · 你的同学</text>
    </g>
    <g id="opClass" opacity="0" style="transition:opacity .6s">
      <rect x="40" y="120" width="310" height="120" rx="4" fill="#e5d6b4" stroke="#3b3226" stroke-width="2"/>
      <path d="M70 160 h120 M70 185 h180 M70 210 h90" stroke="#8a6d3b" stroke-width="2" opacity=".55"/>
      <circle cx="195" cy="286" r="17" fill="#e8d5b5" stroke="#3b3226" stroke-width="1.8"/>
      <path d="M172 340 Q195 302 218 340 Z" fill="#e8d5b5" stroke="#3b3226" stroke-width="1.8"/>
      <path d="M214 300 L246 268" stroke="#3b3226" stroke-width="2"/>
      <text x="252" y="264" font-size="13" fill="#6b5f4d">老师讲课</text>
      <rect x="120" y="430" width="150" height="14" rx="3" fill="#d9c9b8" stroke="#3b3226" stroke-width="1.5"/>
      <circle cx="195" cy="404" r="15" fill="#e8d5b5" stroke="#3b3226" stroke-width="1.6"/>
      <path d="M176 430 Q195 416 214 430 Z" fill="#e8d5b5" stroke="#3b3226" stroke-width="1.6"/>
      <text x="195" y="472" text-anchor="middle" font-size="13" fill="#6b5f4d">团团听讲</text>
      <rect x="60" y="520" width="270" height="8" rx="3" fill="#d9c9b8" opacity=".6"/>
    </g>
    <g id="opFlow" opacity="0" style="transition:opacity .8s">
      <path d="M195 240 C 150 320, 240 400, 195 480 C 150 560, 240 620, 195 700" fill="none" stroke="#e8c56a" stroke-width="3" stroke-dasharray="2 9" opacity=".8"/>
      <text x="195" y="730" text-anchor="middle" font-size="13" fill="#8a6d3b">认知光流 · 等待修复</text>
    </g>
  </svg>`;
  return w;
}

export async function opening() {
  const root = el('div');
  root.style.cssText = 'position:absolute;inset:0;';
  const world = worldSVG();
  root.appendChild(world);
  mountScene(root);
  const portrait = world.querySelector('#opPortrait');
  const klass = world.querySelector('#opClass');
  const flow = world.querySelector('#opFlow');

  hideTape();
  buzz(500);                       // 电流滋滋声
  await sleep(650);
  await say(L1, { key: true, title: 'TAPE 01' });

  portrait.setAttribute('opacity', '1');   // 团团人物像
  await say(L2, { key: true });

  portrait.setAttribute('opacity', '0');   // 切换为课堂场景
  klass.setAttribute('opacity', '1');
  await say(L3, { key: true });

  klass.setAttribute('opacity', '0');      // 场景消失，任务宣告
  flow.setAttribute('opacity', '1');
  await say(L4, { key: true });

  await say(L5, { key: true });

  // 双按钮（游戏帧，不自动）
  const box = el('div');
  box.style.cssText = 'position:absolute;left:50%;top:44%;transform:translate(-50%,-50%);z-index:22;display:flex;flex-direction:column;gap:12px;width:min(300px,80%);';
  const bGo = el('button', 'gbtn primary'); bGo.type = 'button'; bGo.textContent = '准备好了，出发';
  bGo.style.cssText += 'font-size:16px;padding:13px;min-height:52px;';
  const bSkip = el('button', 'gbtn'); bSkip.type = 'button'; bSkip.textContent = '先跳过场景，直接进入测试';
  bSkip.style.cssText += 'font-size:14px;padding:11px;';
  box.append(bGo, bSkip);
  root.appendChild(box);
  onCleanup(() => box.remove());

  const go = await new Promise((resolve) => {
    bGo.addEventListener('click', () => { blip(784, 120); resolve(true); }, { once: true });
    bSkip.addEventListener('click', () => { blip(392, 120); resolve(false); }, { once: true });
  });
  box.remove();
  if (go) {
    // 无线电缩小消失，视角推入（转场由 main.travel 承接）
    hideTape();
    world.style.transition = 'transform 1.1s ease, opacity 1.1s ease';
    world.style.transform = 'scale(1.18)';
    world.style.opacity = '0.25';
    await sleep(1100);
  }
  return go;
}