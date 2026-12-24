import { runJoint } from './jointBase.js';

export async function jointF(engine) {
  await runJoint(engine, {
    chips: [{ id: 'n07', label: 'N07 思维导图', y: 24 }],
    path: 'M115 94 L115 360',
    duration: 1500,
    fade: true
  });
  engine.clearNode();
  engine.hideRadio();
}
