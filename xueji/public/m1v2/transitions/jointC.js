import { runJoint } from './jointBase.js';

export async function jointC(engine) {
  await runJoint(engine, {
    chips: [
      { id: 'n03', label: 'N03 认知思维', y: 12 },
      { id: 'n04', label: 'N04 意识留痕', y: 43, x: 67 },
      { id: 'n05', label: 'N05 关键词分析', y: 78, x: 38 }
    ],
    path: 'M115 48 L154 170 L88 305',
    duration: 900
  });
}
