/*
 * 办公摸鱼一百法 #01 · 微信读书续读按钮
 * 微信读书阅读页由 content.js 记录当前章节地址；这里在书城/书籍详情等页面显示「继续上次阅读」。
 */
(() => {
  'use strict';

  const PROGRESS_KEY = 'moyu01:progress:weread';

  if (!/^https:\/\/weread\.qq\.com\//.test(location.href)) return;
  if (location.pathname.indexOf('/web/reader/') === 0) return;
  if (typeof chrome === 'undefined' || !chrome.storage || !chrome.storage.local) return;
  if (!window.__moyu01Resume) return;

  chrome.storage.local.get({ [PROGRESS_KEY]: null }, (got) => {
    const record = got[PROGRESS_KEY];
    if (!record || !record.url) return;
    if (!/^https:\/\/weread\.qq\.com\/web\/reader\//.test(record.url)) return;
    if (record.url.indexOf('#login') !== -1) return;

    window.__moyu01Resume.show({
      label: '继续上次阅读',
      title: record.title || '上次阅读',
      onClick: () => {
        location.href = record.url;
      },
    });
  });
})();
