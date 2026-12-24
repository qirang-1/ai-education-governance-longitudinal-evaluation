import { markModule1 } from './api.js';
import { toast } from './ui.js';

export function renderModule1(root, onDone) {
  document.body.classList.add('module1-open');
  root.innerHTML = `
    <div class="m1-wrap" id="m1Wrap">
      <div class="m1-loading" id="m1Loading">正在进入团团的认知光流…</div>
      <iframe id="m1Frame" title="模块1 · 团团的认知光流" src="/module1.html?flow=1" allow="autoplay; fullscreen"></iframe>
    </div>`;
  const wrap = root.querySelector('#m1Wrap');
  const frame = root.querySelector('#m1Frame');
  const loading = root.querySelector('#m1Loading');
  const ac = new AbortController();
  let busy = false;

  frame.addEventListener('load', () => { loading.style.display = 'none'; });

  async function finish(reason) {
    if (busy) return;
    busy = true;
    try {
      const skipToTest = reason === 'skip_to_test';
      await markModule1({ skipped: skipToTest, skipToTest });
      ac.abort();
      wrap.remove();
      document.body.classList.remove('module1-open');
      onDone();
    } catch (e) {
      busy = false;
      toast(e.message || '保存进度失败，请重试');
    }
  }

  window.addEventListener('message', e => {
    if (e.source !== frame.contentWindow) return;
    if (e.data && e.data.type === 'tuantuan:module1-done') {
      finish(e.data.reason === 'skip_to_test' ? 'skip_to_test' : 'completed');
    }
  }, { signal: ac.signal });

  return () => {
    ac.abort();
    wrap.remove();
    document.body.classList.remove('module1-open');
  };
}
