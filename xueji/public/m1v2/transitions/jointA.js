import { runJoint } from './jointBase.js';

export async function jointA(engine) {
  await runJoint(engine, {
    chips: [
      { id: 'start', label: '起点', y: 13 },
      { id: 'n12', label: 'N01 生理健康 / N02 心理健康', y: 68 }
    ],
    path: 'M115 48 L115 265',
    duration: 1200
  });
}
