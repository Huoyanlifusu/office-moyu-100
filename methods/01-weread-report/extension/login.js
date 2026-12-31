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
  let injectedTopbar = null;
  let injectedIntro = null;
  let copyModified = false;
  let identityManaged = false;
  let originalTitle = '';
  let originalIcons = null;
  let applyTimer = 0;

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

  function findVisibleLogin() {
    for (const wrapper of document.querySelectorAll('.wr_login_modal_wrapper')) {
      const mask = wrapper.closest('.wr_mask');
      if (!mask) continue;
      const style = getComputedStyle(mask);
      if (style.display === 'none' || style.visibility === 'hidden' || Number(style.opacity) === 0) continue;
      const wrapperStyle = getComputedStyle(wrapper);
      if (wrapperStyle.display === 'none' || wrapperStyle.visibility === 'hidden') continue;
      return { mask, wrapper };
    }
    return null;
  }

  function ensureOverlay(modal) {
    const { mask, wrapper } = modal;
    const content = mask.querySelector('.wr_modal_content_wrapper') || wrapper.parentElement;
    if (!content) return;

    if (!injectedTopbar || !document.contains(injectedTopbar)) {
      injectedTopbar = mask.querySelector('.moyu01-login-topbar');
      if (!injectedTopbar) {
        injectedTopbar = document.createElement('div');
        injectedTopbar.className = 'moyu01-login-topbar';
        injectedTopbar.setAttribute('aria-hidden', 'true');
        injectedTopbar.innerHTML = TOPBAR_HTML;
        mask.appendChild(injectedTopbar);
      }
    }

    if (!injectedIntro || !document.contains(injectedIntro)) {
      injectedIntro = content.querySelector('.moyu01-login-intro');
      if (!injectedIntro) {
        injectedIntro = document.createElement('div');
        injectedIntro.className = 'moyu01-login-intro';
        injectedIntro.innerHTML = INTRO_HTML;
        content.insertBefore(injectedIntro, wrapper);
      }
    }
  }

  function disguiseCopy(wrapper) {
    const label = wrapper.querySelector('.wr_login_modal_lang');
    if (!label) return;
    const raw = label.textContent || '';
    if (label.dataset.moyuApplied === raw) return;
    if (label.dataset.moyuOriginal !== raw) label.dataset.moyuOriginal = raw;
    if (!raw.includes('微信')) {
      delete label.dataset.moyuApplied;
      return;
    }
    const next = raw
      .replace(/微信读书/g, '研发知识库')
      .replace(/微信扫一扫/g, '微信扫码');
    if (next === raw) {
      delete label.dataset.moyuApplied;
      return;
    }
    label.textContent = next;
    label.dataset.moyuApplied = next;
    copyModified = true;
  }

  function restoreCopy() {
    if (!copyModified) return;
    for (const label of document.querySelectorAll('.wr_login_modal_lang[data-moyu-original]')) {
      label.textContent = label.dataset.moyuOriginal;
      delete label.dataset.moyuOriginal;
      delete label.dataset.moyuApplied;
    }
    copyModified = false;
  }

  function isReaderPage() {
    return /^\/web\/reader\//.test(location.pathname);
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
    activeMask = null;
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
    const modal = findVisibleLogin();
    if (!cfg.enabled || !modal) {
      cleanup();
      return;
    }
    if (activeMask && activeMask !== modal.mask) cleanup();

    activeMask = modal.mask;
    root.classList.add('moyu01-login-on');
    modal.mask.classList.add('moyu01-login-mask');
    ensureOverlay(modal);
    disguiseCopy(modal.wrapper);
    managePageIdentity(true);
  }

  function scheduleApply() {
    clearTimeout(applyTimer);
    applyTimer = setTimeout(apply, 60);
  }

  async function start() {
    setInterval(apply, 500);
    document.addEventListener('click', scheduleApply, true);
    window.addEventListener('hashchange', scheduleApply);
    window.addEventListener('popstate', scheduleApply);
    cfg = await loadConfig();
    watchConfig();
    apply();

    // 仅用于本地调试
    window.Moyu01Login = {
      refresh: apply,
      get active() {
        return !!activeMask;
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
