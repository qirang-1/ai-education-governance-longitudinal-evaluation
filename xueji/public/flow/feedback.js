import { sendFeedback } from './api.js';
import { esc, toast } from './ui.js';

const STAGES = {
  1: {
    kicker: 'FEEDBACK 01 / 06',
    title: '刚才的节点演示，对你是否有用？',
    note: '这只是反馈意见收集，不计分，也不会改变你接下来的测试。',
    options: [
      ['useful', '有用', '它让我更快看见“学习卡住”可能发生在哪些节点。'],
      ['neutral', '一般', '有一些画面/说法有帮助，但整体还需要再清楚一点。'],
      ['not_useful', '没什么用', '我还没有看懂它和我的学习有什么关系。']
    ]
  },
  2: {
    kicker: 'FEEDBACK 02 / 06',
    title: '这些题目，是否能帮助你更好了解自身状态？',
    note: '这只是反馈意见收集。题目本身不诊断、不排名，也不贴标签。',
    options: [
      ['helpful', '能', '题目里的情境和我最近的状态有对应，我会想再看结果。'],
      ['neutral', '一般', '有一部分能对应，有一部分不太像我的情况。'],
      ['not_helpful', '不能', '题目离我的实际状态比较远，或者我很难判断。']
    ]
  },
  3: {
    kicker: 'FEEDBACK 03 / 06',
    title: '这个测评结果，是否符合你的情况？',
    note: '不用为了“好看”而选；不符合也是重要反馈。',
    options: [
      ['fit', '符合', '它说出了我最近比较真实的状态。'],
      ['partial', '部分符合', '有些地方像我，有些地方不太像。'],
      ['not_fit', '不符合', '这次结果和我的实际感受差距比较大。']
    ]
  },
  4: {
    kicker: 'FEEDBACK 04 / 06',
    title: '你希望生成“家长支持建议”吗？',
    note: '只记录你的意愿，作为后续功能改进依据；不会自动发给家长。',
    options: [
      ['yes', '希望', '如果有具体、可执行的家长沟通建议，我愿意看。'],
      ['no', '暂时不需要', '我现在不想把这次结果变成家长任务。']
    ]
  },
  5: {
    kicker: 'FEEDBACK 05 / 06',
    title: '你希望生成“可向老师描述自身状态”的语句吗？',
    note: '只记录你的意愿；不会自动发送给老师。',
    options: [
      ['yes', '希望', '我想要几句能说清楚“我卡在哪里”的话。'],
      ['no', '暂时不需要', '我暂时不想让老师看到这次结果。']
    ]
  },
  6: {
    kicker: 'FEEDBACK 06 / 06',
    title: '你希望增加“具体科目在各节点的表现形式”演示说明吗？',
    note: '只记录你的意愿，帮助后续把内容做得更贴近真实学习。',
    options: [
      ['yes', '希望', '比如数学/语文/英语里，同一个节点分别会怎么表现。'],
      ['no', '暂时不需要', '现在的通用说明已经够用了。']
    ]
  }
};

export function renderFeedback(root, journey, stage, onDone) {
  const cfg = STAGES[stage];
  if (!cfg) return onDone();
  root.innerHTML = `
    <div class="flow-head">
      <div>
        <div class="step-kicker">${cfg.kicker}</div>
        <h1>${esc(cfg.title)}</h1>
        <p>${esc(cfg.note)}</p>
      </div>
      <span class="pill">只收集反馈</span>
    </div>
    <section class="card">
      <div class="feedback-note">请选择一个最接近你真实感受的选项。选择后会自动进入下一步。</div>
      <div id="fbOptions" style="margin-top:8px">
        ${cfg.options.map(([value, label, sub]) => `
          <button class="choice" data-value="${value}">
            <b>${esc(label)}</b><span>${esc(sub)}</span>
          </button>`).join('')}
      </div>
    </section>`;
  let busy = false;
  root.querySelectorAll('[data-value]').forEach(btn => {
    btn.addEventListener('click', async () => {
      if (busy) return;
      busy = true;
      root.querySelectorAll('[data-value]').forEach(b => b.disabled = true);
      btn.classList.add('sel');
      try {
        await sendFeedback(stage, btn.dataset.value);
        onDone();
      } catch (e) {
        busy = false;
        root.querySelectorAll('[data-value]').forEach(b => b.disabled = false);
        btn.classList.remove('sel');
        toast(e.message);
      }
    });
  });
}
