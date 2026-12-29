/*
 * 办公摸鱼一百法 #01 · 页面主世界（MAIN world）小钩子
 *
 * 微信读书网页版的正文不是 DOM 文字，而是画在 canvas 上。
 * CSS 改不了 canvas 里的字号，所以这里在绘制文字前，按比例缩小 ctx.font。
 * 只改「画出来的字号」，不改布局用的 measureText，因此不会让阅读器分页错乱。
 *
 * 通过 window 上的自定义事件接收缩放比例：
 *   window.dispatchEvent(new CustomEvent('moyu01:fontscale', { detail: 0.88 }))
 */
(() => {
  'use strict';
  if (window.__moyu01Hook) return;
  window.__moyu01Hook = true;

  let scale = 1;

  window.addEventListener('moyu01:fontscale', (event) => {
    const value = Number(event && event.detail);
    scale = Number.isFinite(value) && value > 0.3 && value < 2 ? value : 1;
  });

  const protos = [];
  if (typeof CanvasRenderingContext2D !== 'undefined') {
    protos.push(CanvasRenderingContext2D.prototype);
  }
  if (typeof OffscreenCanvasRenderingContext2D !== 'undefined') {
    protos.push(OffscreenCanvasRenderingContext2D.prototype);
  }

  const FONT_SIZE = /(\d+(?:\.\d+)?)px/;

  for (const proto of protos) {
    for (const method of ['fillText', 'strokeText']) {
      const original = proto[method];
      if (typeof original !== 'function') continue;

      proto[method] = function patched(...args) {
        if (scale === 1) return original.apply(this, args);
        const font = this.font;
        if (typeof font !== 'string') return original.apply(this, args);
        const match = font.match(FONT_SIZE);
        if (!match) return original.apply(this, args);

        const scaled = parseFloat(match[1]) * scale;
        this.font = font.replace(match[0], `${scaled.toFixed(2)}px`);
        try {
          return original.apply(this, args);
        } finally {
          this.font = font;
        }
      };
    }
  }
})();
