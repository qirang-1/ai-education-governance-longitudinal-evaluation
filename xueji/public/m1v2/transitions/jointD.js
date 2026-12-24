import { runJoint } from './jointBase.js';

export async function jointD(engine) {
  await runJoint(engine, {
    chips: [
      { id: 'n05', label: 'N05 关键词分析', y: 14, x: 35 },
      { id: 'n06', label: 'N06 复述', y: 76, x: 64 }
    ],
    path: 'M80 52 Q36 180 148 300',
    duration: 1100
  });
}
