// m1v6 main · 线性 N01→N07→考试层；共享舞台；状态账本贯穿
import {
  $, S, bindStage, buildRail, setNode, travel, postDone, showEndcard,
  audioInit, buzz, blip, tapeShow, hideTape, clearScene, NODES, sleep, stage, ERRORS,
} from './engine.js';
import { opening } from './scenes/opening.js';
import { n0102 } from './scenes/n0102.js';
import { n03 } from './scenes/n03.js';
import { n04 } from './scenes/n04.js';
import { n05 } from './scenes/n05.js';
import { n06 } from './scenes/n06.js';
import { n07 } from './scenes/n07.js';
import { tail } from './scenes/tail.js';
import { createSpine } from './spine.js';

const params = new URLSearchParams(location.search);
const inFlow = params.get('flow') === '1' || window.parent !== window;

function finish(reason) {
  if (inFlow) { postDone(reason); }
  else {
    showEndcard(() => { location.href = location.pathname; });
  }
}

async function run() {
  bindStage(); buildRail();
  // 模式切换
  const modeBtn = $('#modeBtn');
  const syncMode = () => {
    modeBtn.textContent = S.mode === 'tap' ? '点触' : '自动';
    modeBtn.classList.toggle('on', S.mode === 'auto');
  };
  modeBtn.addEventListener('click', () => { S.mode = S.mode === 'tap' ? 'auto' : 'tap'; syncMode(); blip(700, 60); });
  syncMode();
  // 跳过演示
  $('#skipBtn').addEventListener('click', () => { audioInit(); finish('skip_to_test'); });
  // 首次手势初始化音频
  document.addEventListener('pointerdown', () => audioInit(), { once: true });

  const test = params.get('test');
  // 直达脑内某关时，先建共享空间并预置承接光球
  const mkSpine = (region, orbN = 7) => {
    const sp = createSpine();
    stage.scene.appendChild(sp.root);
    sp.focus(region, { instant: true });
    const specs = [];
    for (let i = 0; i < orbN; i++) specs.push({ kind: i % 2 ? 'abstract' : 'image', x: 100 + (i % 4) * 55, y: 150 + Math.floor(i / 4) * 60, r: 11 });
    S.spineOrbs = sp.makeOrbs(specs);
    return sp;
  };
  const jump = {
    n0102: async () => { setNode(0); await n0102(); },
    n03: async () => { S.tier0102 = 'full'; S.ballsIn = 3; setNode(1); await n03(); },
    n04: async () => { S.clawHits = 3; S.stored = 3; S.orbsN04 = 7; setNode(2); await n04(mkSpine('top')); },
    n05: async () => { S.anchored = 6; S.tier04 = 'full'; setNode(3); await n05(mkSpine('belt')); },
    n06: async () => { S.cars = 4; S.tier05 = 'full'; S.stored = 2; setNode(4); await n06(mkSpine('parking')); },
    n07: async () => { S.stored = 0; setNode(5); await n07(mkSpine('shelf')); },
    tail: async () => { S.shelfOk = true; setNode(6); await tail(mkSpine('vision', 0)); },
  };

  try {
    if (test && jump[test]) {
      await jump[test]();
    } else {
      setNode(-1, { silent: true });
      $('#chapterKicker').textContent = '序章 / 00';
      $('#chapterName').textContent = '领航员';
      const go = await opening();          // true=出发 false=跳过
      if (!go) { finish('skip_to_test'); return; }
      await travel(0, 'N01 生理健康 · N02 心理健康');
      await n0102();
      await travel(1, 'N03 认知思维');
      const spine = await n03();        // n03 进门后创建并返回共享大脑空间
      // 脑内各关：journey 同步移动镜头+引导光点+节点环，光球连续
      await spine.journey('top', 2);
      await n04(spine);
      await spine.journey('belt', 3);
      await n05(spine);
      await spine.journey('parking', 4);
      await n06(spine);
      await spine.journey('shelf', 5);
      await n07(spine);
      await spine.journey('vision', 6);
      await tail(spine);
    }
    clearScene(); hideTape();
    stage.blackout.classList.remove('on');
    if (inFlow) postDone('completed');
    else showEndcard(() => { location.href = location.pathname; });
  } catch (err) {
    console.error('[m1v6]', err);
    ERRORS.push({ msg: String(err && err.message || err), stack: err && err.stack ? String(err.stack).slice(0, 900) : '' });
    clearScene(); hideTape();
    const note = document.createElement('div');
    note.className = 'center-note';
    note.textContent = '光流暂时断了一下。点这里继续。';
    note.addEventListener('click', () => { note.remove(); finish('completed'); }, { once: true });
    $('#scene').appendChild(note);
  }
}

// 调试钩子（QA 用，非产品功能）
window.__m1 = { S, NODES, travel, setNode };
window.__m1errors = ERRORS;
run();