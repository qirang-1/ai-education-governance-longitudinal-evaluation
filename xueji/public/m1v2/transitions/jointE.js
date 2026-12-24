import { runJoint } from './jointBase.js';

export async function jointE(engine) {
  await runJoint(engine, {
    chips: [
      { id: 'n06', label: 'N06 复述', y: 15 },
      { id: 'n07', label: 'N07 思维导图', y: 77 }
    ],
    path: 'M115 55 L115 300',
    duration: 1100
  });
}
