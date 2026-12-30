/*
 * 办公摸鱼一百法 #01 · 公共续读按钮
 * 微信读书书页与通用小说目录页共用；按钮固定右下角，点击打开上次阅读地址。
 */
(() => {
  'use strict';
  if (window.__moyu01Resume) return;

  function show({ label = '继续上次阅读', title = '', onClick } = {}) {
    if (!document.body) return null;
    const old = document.getElementById('moyu01-resume-chip');
    if (old) old.remove();

    const chip = document.createElement('div');
    chip.id = 'moyu01-resume-chip';
    chip.className = 'moyu01-resume-chip';
    chip.setAttribute('role', 'button');
    chip.tabIndex = 0;
    chip.title = title ? `继续上次阅读：${title}` : label;

    const text = document.createElement('span');
    text.className = 'moyu01-resume-chip-text';
    text.textContent = title ? `${label} · ${title}` : label;
    chip.appendChild(text);

    const close = document.createElement('button');
    close.type = 'button';
    close.className = 'moyu01-resume-chip-close';
    close.setAttribute('aria-label', '关闭续读按钮');
    close.textContent = '×';
    close.addEventListener('click', (event) => {
      event.preventDefault();
      event.stopPropagation();
      chip.remove();
    });
    chip.appendChild(close);

    const activate = () => {
      if (typeof onClick === 'function') onClick();
    };
    chip.addEventListener('click', activate);
    chip.addEventListener('keydown', (event) => {
      if (event.key !== 'Enter' && event.key !== ' ') return;
      event.preventDefault();
      activate();
    });

    document.body.appendChild(chip);
    return chip;
  }

  window.__moyu01Resume = { show };
})();
