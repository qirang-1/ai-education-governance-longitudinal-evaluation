'use strict';

// Small progressive enhancements. The app works without this file (except the
// node-picker assist), because all pages are rendered on the server and every
// action is a normal form submission.
document.addEventListener('DOMContentLoaded', () => {
  // Mode selector in the left rail.
  document.querySelectorAll('select[data-autosubmit]').forEach(sel => {
    sel.addEventListener('change', () => {
      if (sel.form) sel.form.submit();
    });
  });

  // Ordered node picker for chain/loop forms.
  document.querySelectorAll('[data-sequence-form]').forEach(form => {
    const input = form.querySelector('input[name="nodes"]');
    const preview = form.querySelector('[data-sequence-preview]');
    if (!input) return;
    const read = () => (input.value || '').split(/[,\s，、]+/).map(x => x.trim()).filter(Boolean);
    const paint = (items) => {
      input.value = items.join(',');
      if (preview) preview.textContent = items.length ? items.join(' → ') : '尚未填写节点顺序';
    };
    form.querySelectorAll('[data-node-append]').forEach(btn => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-node-append');
        const items = read();
        if (!items.includes(id)) {
          items.push(id);
          paint(items);
        }
      });
    });
    input.addEventListener('input', () => {
      if (preview) preview.textContent = read().join(' → ') || '尚未填写节点顺序';
    });
  });

  // Avoid accidental double submits and show a quiet busy state.
  document.querySelectorAll('form').forEach(form => {
    form.addEventListener('submit', () => {
      const button = form.querySelector('button[type="submit"][data-busy]') ||
        (form.hasAttribute('data-busy-form') ? form.querySelector('button[type="submit"]') : null);
      if (!button) return;
      button.disabled = true;
      button.textContent = '处理中…';
    });
  });
});
