/*
 * 办公摸鱼一百法 #01 · 微信读书登录界面伪装
 *
 * 微信读书的登录弹窗会盖住阅读页，原本会直接暴露“微信读书”字样。
 * 这里只调整登录弹窗的外观：保留微信二维码、关闭按钮和原有登录流程，
 * 把弹窗所在的全屏遮罩改成研发知识库的统一身份认证页。
 */
(() => {
  'use strict';

  if (window.top !== window.self) return;
  if (window.__moyu01LoginLoaded) return;
  window.__moyu01LoginLoaded = true;

  const DEFAULTS = Object.freeze({ enabled: true, theme: 'light' });
  const LOGIN_TITLE = '登录 - 研发知识库';
  const FAVICON =
    'data:image/svg+xml,' +
    encodeURIComponent(
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32">' +
        '<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#4f8ef7"/><stop offset="1" stop-color="#2563eb"/></linearGradient></defs>' +
        '<rect width="32" height="32" rx="7" fill="url(#g)"/>' +
        '<path d="M10.5 7.5h7.2L22 11.8V23a1.5 1.5 0 0 1-1.5 1.5h-10A1.5 1.5 0 0 1 9 23V9a1.5 1.5 0 0 1 1.5-1.5z" fill="#ffffff"/>' +
        '<path d="M17.7 7.5V11.8H22" fill="#cfe0ff"/>' +
        '<rect x="12" y="15" width="8" height="1.6" rx="0.8" fill="#93b4f5"/>' +
        '<rect x="12" y="18.5" width="5.5" height="1.6" rx="0.8" fill="#93b4f5"/>' +
        '</svg>'
    );

  const root = document.documentElement;
  const TOPBAR_HTML =
    '<div class="moyu01-login-brand">' +
      '<span class="moyu01-login-logo" aria-hidden="true">' +
        '<svg viewBox="0 0 32 32"><path d="M10.5 7.5h7.2L22 11.8V23a1.5 1.5 0 0 1-1.5 1.5h-10A1.5 1.5 0 0 1 9 23V9a1.5 1.5 0 0 1 1.5-1.5z" fill="#ffffff"/><path d="M17.7 7.5V11.8H22" fill="#cfe0ff"/><rect x="12" y="15" width="8" height="1.6" rx="0.8" fill="#93b4f5"/><rect x="12" y="18.5" width="5.5" height="1.6" rx="0.8" fill="#93b4f5"/></svg>' +
      '</span>' +
      '<span class="moyu01-login-brand-name">研发知识库</span>' +
    '</div>' +
    '<div class="moyu01-login-crumb"><span>账号中心</span><i>/</i><b>统一身份认证</b></div>' +
    '<div class="moyu01-login-topright">内部文档平台</div>';

  const INTRO_HTML =
    '<div class="moyu01-login-kicker">统一身份认证</div>' +
    '<h1>登录研发知识库</h1>' +
    '<p>项目文档、需求与周报的统一入口</p>';

  let cfg = { ...DEFAULTS };
  let activeMask = null;
  let activeDialog = null;
  let injectedTopbar = null;
  let injectedIntro = null;
  let copyModified = false;
  let identityManaged = false;
  let originalTitle = '';
  let originalIcons = null;
  let applyTimer = 0;
  let readerLoginAttempts = 0;
  let readerLoginLastAttempt = 0;
  let readerLoginOpened = false;

  const hasChromeStorage = (() => {
    try {
      return typeof chrome !== 'undefined' && !!chrome.storage && !!chrome.storage.local;
    } catch (_) {
      return false;
    }
  })();

  function loadConfig() {
    if (hasChromeStorage) {
      return new Promise((resolve) => {
        chrome.storage.local.get(DEFAULTS, (got) => resolve({ ...DEFAULTS, ...got }));
      });
    }
    let saved = {};
    try {
      saved = JSON.parse(localStorage.getItem('moyu01:config') || '{}');
    } catch (_) {
      /* ignore */
    }
    return Promise.resolve({ ...DEFAULTS, ...saved });
  }

  function watchConfig() {
    if (!hasChromeStorage || !chrome.storage.onChanged) return;
    chrome.storage.onChanged.addListener((changes, area) => {
      if (area !== 'local') return;
      let changed = false;
      for (const key of Object.keys(DEFAULTS)) {
        if (changes[key]) {
          cfg[key] = changes[key].newValue;
          changed = true;
        }
      }
      if (changed) apply();
    });
  }

  function findActiveLogin() {
    // 首页 / 书城使用的快捷登录遮罩。
    for (const wrapper of document.querySelectorAll('.wr_login_modal_wrapper')) {
      const mask = wrapper.closest('.wr_mask');
      if (!mask) continue;
      const style = getComputedStyle(mask);
      if (style.display === 'none' || style.visibility === 'hidden' || Number(style.opacity) === 0) continue;
      const wrapperStyle = getComputedStyle(wrapper);
      if (wrapperStyle.display === 'none' || wrapperStyle.visibility === 'hidden') continue;
      return { kind: 'quick', mask, wrapper };
    }

    // 阅读器内的登录弹窗。关闭时站点会保留节点并用内联 display:none 隐藏；
    // content.js 的 .wr_dialog 规则也会隐藏它，所以这里只能看内联状态。
    for (const container of document.querySelectorAll('.login_dialog_container')) {
      const dialog = container.closest('.wr_dialog');
      if (!dialog) continue;
      if (dialog.style.display === 'none') continue;
      return { kind: 'reader', dialog, container };
    }
    return null;
  }

  function ensureOverlay(modal) {
    const quick = modal.kind === 'quick';
    const host = quick ? modal.mask : modal.dialog;
    const reference = quick ? modal.wrapper : modal.container;
    const content = quick
      ? modal.mask.querySelector('.wr_modal_content_wrapper') || modal.wrapper.parentElement
      : modal.dialog;
    if (!content) return;

    if (!injectedTopbar || !document.contains(injectedTopbar)) {
      injectedTopbar = host.querySelector('.moyu01-login-topbar');
      if (!injectedTopbar) {
        injectedTopbar = document.createElement('div');
        injectedTopbar.className = 'moyu01-login-topbar';
        injectedTopbar.setAttribute('aria-hidden', 'true');
        injectedTopbar.innerHTML = TOPBAR_HTML;
        host.appendChild(injectedTopbar);
      }
    }

    if (!injectedIntro || !document.contains(injectedIntro)) {
      injectedIntro = content.querySelector('.moyu01-login-intro');
      if (!injectedIntro) {
        injectedIntro = document.createElement('div');
        injectedIntro.className = 'moyu01-login-intro';
        injectedIntro.innerHTML = INTRO_HTML;
        content.insertBefore(injectedIntro, reference);
      }
    }
  }

  function disguiseCopy(rootNode) {
    for (const label of rootNode.querySelectorAll('.wr_login_modal_lang, .login_dialog_weChat_text')) {
      const raw = label.textContent || '';
      if (label.dataset.moyuApplied === raw) continue;
      if (label.dataset.moyuOriginal !== raw) label.dataset.moyuOriginal = raw;
      if (!raw.includes('微信')) {
        delete label.dataset.moyuApplied;
        continue;
      }
      const next = raw
        .replace(/微信读书/g, '研发知识库')
        .replace(/微信扫一扫/g, '微信扫码');
      if (next === raw) {
        delete label.dataset.moyuApplied;
        continue;
      }
      label.textContent = next;
      label.dataset.moyuApplied = next;
      copyModified = true;
    }
  }

  function restoreCopy() {
    if (!copyModified) return;
    for (const label of document.querySelectorAll(
      '.wr_login_modal_lang[data-moyu-original], .login_dialog_weChat_text[data-moyu-original]'
    )) {
      label.textContent = label.dataset.moyuOriginal;
      delete label.dataset.moyuOriginal;
      delete label.dataset.moyuApplied;
    }
    copyModified = false;
  }

  function isReaderPage() {
    return /^\/web\/reader\//.test(location.pathname);
  }

  function findReaderLoginLink() {
    if (!isReaderPage()) return null;
    return (
      Array.from(document.querySelectorAll('.readerTopBar_link')).find(
        (link) => (link.textContent || '').trim() === '登录'
      ) || null
    );
  }

  function syncReaderLoginEntry(enable) {
    const link = enable ? findReaderLoginLink() : null;
    for (const entry of document.querySelectorAll('.moyu01-login-entry')) {
      if (entry !== link) entry.classList.remove('moyu01-login-entry');
    }
    if (link) {
      link.classList.add('moyu01-login-entry');
      root.classList.add('moyu01-reader-logged-out');
    } else {
      root.classList.remove('moyu01-reader-logged-out');
    }
  }

  function maybeOpenReaderLogin() {
    if (!cfg.enabled || !isReaderPage() || location.hash !== '#login') return;
    if (readerLoginOpened || readerLoginAttempts >= 6) return;
    const now = Date.now();
    if (now - readerLoginLastAttempt < 1000) return;

    const link = findReaderLoginLink();
    if (!link) return;
    const style = getComputedStyle(link);
    const rect = link.getBoundingClientRect();
    if (
      style.display === 'none' ||
      style.visibility === 'hidden' ||
      Number(style.opacity) === 0 ||
      rect.width < 1 ||
      rect.height < 1
    ) {
      return;
    }

    readerLoginLastAttempt = now;
    readerLoginAttempts += 1;
    const opts = {
      bubbles: true,
      cancelable: true,
      view: window,
      button: 0,
      clientX: rect.left + rect.width / 2,
      clientY: rect.top + rect.height / 2,
    };

    // 站点的登录入口要走真实 pointer / mouse 事件序列，单纯 .click() 不会弹出登录框。
    try {
      link.dispatchEvent(new MouseEvent('pointerdown', opts));
      link.dispatchEvent(new MouseEvent('mousedown', opts));
      link.dispatchEvent(new MouseEvent('pointerup', opts));
      link.dispatchEvent(new MouseEvent('mouseup', opts));
      link.dispatchEvent(new MouseEvent('click', opts));
    } catch (_) {
      /* 失败时保留可见的登录入口，让用户手动点击 */
    }
  }

  function applyFavicon() {
    let links = Array.from(document.querySelectorAll('link[rel~="icon"]'));
    if (!links.length) {
      const link = document.createElement('link');
      link.rel = 'icon';
      (document.head || root).appendChild(link);
      links = [link];
    }
    if (!Array.isArray(originalIcons)) {
      originalIcons = links.map((link) => ({ link, href: link.getAttribute('href') }));
    }
    for (const { link } of originalIcons) {
      if (document.contains(link)) link.setAttribute('href', FAVICON);
    }
    for (const link of links) {
      if (!originalIcons.some((item) => item.link === link)) {
        link.setAttribute('href', FAVICON);
      }
    }
  }

  function restoreFavicon() {
    if (!Array.isArray(originalIcons)) return;
    for (const { link, href } of originalIcons) {
      if (!document.contains(link)) continue;
      if (href === null) link.removeAttribute('href');
      else link.setAttribute('href', href);
    }
    originalIcons = null;
  }

  function managePageIdentity(active) {
    // 阅读页的标题、图标已由 content.js 接管，这里不要抢。
    if (isReaderPage()) return;
    if (active) {
      if (!identityManaged) {
        originalTitle = document.title;
        identityManaged = true;
      }
      if (document.title !== LOGIN_TITLE) document.title = LOGIN_TITLE;
      applyFavicon();
      return;
    }
    if (!identityManaged) return;
    document.title = originalTitle;
    restoreFavicon();
    identityManaged = false;
    originalTitle = '';
  }

  function cleanup() {
    if (activeMask) activeMask.classList.remove('moyu01-login-mask');
    if (activeDialog) activeDialog.classList.remove('moyu01-login-dialog');
    activeMask = null;
    activeDialog = null;
    root.classList.remove('moyu01-login-on');
    if (injectedTopbar) {
      injectedTopbar.remove();
      injectedTopbar = null;
    }
    if (injectedIntro) {
      injectedIntro.remove();
      injectedIntro = null;
    }
    restoreCopy();
    managePageIdentity(false);
  }

  function apply() {
    const modal = findActiveLogin();
    syncReaderLoginEntry(cfg.enabled);
    if (!cfg.enabled || !modal) {
      cleanup();
      maybeOpenReaderLogin();
      return;
    }
    if (
      (activeMask && activeMask !== (modal.mask || null)) ||
      (activeDialog && activeDialog !== (modal.dialog || null))
    ) {
      cleanup();
    }

    root.classList.add('moyu01-login-on');
    if (modal.kind === 'quick') {
      activeMask = modal.mask;
      modal.mask.classList.add('moyu01-login-mask');
    } else {
      activeDialog = modal.dialog;
      modal.dialog.classList.add('moyu01-login-dialog');
    }
    ensureOverlay(modal);
    disguiseCopy(modal.wrapper || modal.container);
    if (isReaderPage()) readerLoginOpened = true;
    managePageIdentity(true);
  }

  function scheduleApply() {
    clearTimeout(applyTimer);
    applyTimer = setTimeout(apply, 60);
  }

  async function start() {
    setInterval(apply, 500);
    document.addEventListener('click', scheduleApply, true);
    window.addEventListener('hashchange', () => {
      readerLoginAttempts = 0;
      readerLoginLastAttempt = 0;
      readerLoginOpened = false;
      scheduleApply();
    });
    window.addEventListener('popstate', scheduleApply);
    cfg = await loadConfig();
    watchConfig();
    apply();

    // 仅用于本地调试
    window.Moyu01Login = {
      refresh: apply,
      get active() {
        return !!(activeMask || activeDialog);
      },
      get config() {
        return { ...cfg };
      },
    };
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', start, { once: true });
  } else {
    start();
  }
})();
