import { runJoint } from './jointBase.js';

export async function jointB(engine) {
  await runJoint(engine, {
    chips: [
      { id: 'n12', label: 'N01 / N02', y: 16 },
      { id: 'n03', label: 'N03 认知思维', y: 77 }
    ],
    path: 'M78 60 Q150 185 92 305',
    duration: 1300,
    synapse: true
  });
}
