/*
 * 办公摸鱼一百法 #01 · 微信读书 → 项目周报
 *
 * 只改变页面外观，不读取、不保存、不上传书的内容。
 * 微信读书网页版把正文画在 canvas 上，字号缩放由 page-hook.js 完成。
 *
 * 快捷键：
 *   Alt+M  开启 / 关闭伪装
 *   Alt+Q  老板屏（项目进度跟踪表），再按关闭
 *   Esc    关闭老板屏
 */
(() => {
  'use strict';

  if (window.top !== window.self) return;

  const DEFAULTS = Object.freeze({
    enabled: true,
    docWidth: 760,
    fontScale: 0.88,
    showChrome: true,
    autoBoss: false,
    brightness: 1,
    theme: 'light',
  });
  const STORE_KEY = 'moyu01:config';
  const TITLE = '项目周报 - 研发知识库';
  const PROGRESS_KEY = 'moyu01:progress:weread';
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
  let cfg = { ...DEFAULTS };
  let bossOpen = false;
  let bossByBlur = false;
  let reflowTimer = 0;
  let originalTitle = '';
  let originalFavicon = null;
  let searchPanel = null;
  let searchOpen = false;
  let searchSeq = 0;
  let lastProgressSaved = '';

  const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
  const hasChromeStorage = (() => {
    try {
      return typeof chrome !== 'undefined' && !!chrome.storage && !!chrome.storage.local;
    } catch (_) {
      return false;
    }
  })();

  /* ---------- 配置读写（扩展内用 chrome.storage；demo 里退回 localStorage） ---------- */

  function loadConfig() {
    if (hasChromeStorage) {
      return new Promise((resolve) => {
        chrome.storage.local.get(DEFAULTS, (got) => resolve({ ...DEFAULTS, ...got }));
      });
    }
    let saved = {};
    try {
      saved = JSON.parse(localStorage.getItem(STORE_KEY) || '{}');
    } catch (_) {
      /* ignore */
    }
    return Promise.resolve({ ...DEFAULTS, ...saved });
  }

  function persist(patch) {
    Object.assign(cfg, patch);
    if (hasChromeStorage) {
      chrome.storage.local.set(patch);
    } else {
      let saved = {};
      try {
        saved = JSON.parse(localStorage.getItem(STORE_KEY) || '{}');
      } catch (_) {
        /* ignore */
      }
      try {
        localStorage.setItem(STORE_KEY, JSON.stringify({ ...saved, ...cfg }));
      } catch (_) {
        /* ignore */
      }
    }
    apply();
  }

  function watchStorage() {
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

  /* ---------- 阅读进度缓存（微信读书章节地址） ---------- */

  function getReaderBookTitle() {
    const link = document.querySelector('.readerTopBar_title_link');
    const title = link && link.textContent ? link.textContent.trim() : '';
    if (title) return title.slice(0, 80);
    return String(originalTitle || document.title || '微信读书').replace(/\s*-\s*微信读书\s*$/, '').slice(0, 80);
  }

  function saveReaderProgress() {
    if (!hasChromeStorage) return;
    if (!/^https:\/\/weread\.qq\.com\/web\/reader\//.test(location.href)) return;
    if (location.hash === '#login') return;
    const record = {
      url: location.href,
      title: getReaderBookTitle(),
      updated: Date.now(),
    };
    const signature = `${record.url}|${record.title}`;
    if (signature === lastProgressSaved) return;
    lastProgressSaved = signature;
    chrome.storage.local.set({ [PROGRESS_KEY]: record });
  }

  /* ---------- 假文档外壳 ---------- */

  function ensureDom() {
    if (!document.body || document.getElementById('moyu01-topbar')) return;
    if (window.__moyu01ShellHtml) {
      document.body.insertAdjacentHTML('beforeend', window.__moyu01ShellHtml);
    }
    if (window.__moyu01Pages) window.__moyu01Pages.init();
  }

  /* ---------- 文档搜索（微信读书书名搜索） ---------- */

  function ensureSearchPanel() {
    if (searchPanel && document.body.contains(searchPanel)) return searchPanel;
    if (!document.body) return null;
    searchPanel = document.createElement('div');
    searchPanel.id = 'moyu01-search-panel';
    searchPanel.className = 'moyu01-search-panel';
    searchPanel.setAttribute('aria-hidden', 'true');
    searchPanel.innerHTML =
      '<div class="moyu01-search-panel-head">' +
        '<span class="moyu01-search-panel-heading">搜索结果</span>' +
        '<span class="moyu01-search-query"></span>' +
        '<button type="button" class="moyu01-search-close" aria-label="关闭搜索">×</button>' +
      '</div>' +
      '<div class="moyu01-search-list"></div>';
    document.body.appendChild(searchPanel);
    searchPanel.querySelector('.moyu01-search-close').addEventListener('click', closeSearch);
    return searchPanel;
  }

  function closeSearch() {
    searchOpen = false;
    if (searchPanel) searchPanel.setAttribute('aria-hidden', 'true');
    root.classList.remove('moyu01-search-open');
  }

  function setSearchOpen(open) {
    if (!open) {
      closeSearch();
      return;
    }
    if (!ensureSearchPanel()) return;
    searchOpen = true;
    searchPanel.setAttribute('aria-hidden', 'false');
    root.classList.add('moyu01-search-open');
  }

  function renderSearchResults(query, items) {
    const panel = ensureSearchPanel();
    if (!panel) return;
    const list = panel.querySelector('.moyu01-search-list');
    const queryEl = panel.querySelector('.moyu01-search-query');
    if (queryEl) queryEl.textContent = query ? `· ${query}` : '';
    list.textContent = '';
    if (!items.length) {
      const empty = document.createElement('div');
      empty.className = 'moyu01-search-empty';
      empty.textContent = '未找到匹配内容';
      list.appendChild(empty);
      return;
    }
    for (const item of items) {
      const info = item.bookInfo || item;
      const a = document.createElement('a');
      a.className = 'moyu01-search-item';
      a.href = info.readerLink || info.deepLink || '#';
      a.rel = 'noopener';
      const title = document.createElement('span');
      title.className = 'moyu01-search-title';
      title.textContent = info.title || '未命名文档';
      const meta = document.createElement('span');
      meta.className = 'moyu01-search-meta';
      meta.textContent = info.author || '';
      a.appendChild(title);
      a.appendChild(meta);
      list.appendChild(a);
    }
  }

  async function searchWeRead(query) {
    if (!query) return;
    const panel = ensureSearchPanel();
    if (!panel) return;
    const list = panel.querySelector('.moyu01-search-list');
    const queryEl = panel.querySelector('.moyu01-search-query');
    if (queryEl) queryEl.textContent = `· ${query}`;
    list.textContent = '';
    const loading = document.createElement('div');
    loading.className = 'moyu01-search-empty';
    loading.textContent = '正在搜索…';
    list.appendChild(loading);
    setSearchOpen(true);

    const seq = ++searchSeq;
    try {
      const response = await fetch(`https://weread.qq.com/web/search/global?keyword=${encodeURIComponent(query)}`, {
        credentials: 'include',
      });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const data = await response.json();
      if (seq !== searchSeq) return;
      const books = Array.isArray(data.books) ? data.books.slice(0, 12) : [];
      renderSearchResults(query, books);
    } catch (_) {
      if (seq !== searchSeq) return;
      const failed = document.createElement('div');
      failed.className = 'moyu01-search-empty';
      failed.textContent = '搜索失败，请稍后重试';
      list.textContent = '';
      list.appendChild(failed);
    }
  }

  function bindSearch() {
    const input = document.getElementById('moyu01-search-input');
    if (!input || input.dataset.moyuBound) return;
    input.dataset.moyuBound = '1';
    input.addEventListener('keydown', (event) => {
      if (event.key !== 'Enter' || event.isComposing) return;
      event.preventDefault();
      event.stopPropagation();
      const query = input.value.trim();
      if (query) searchWeRead(query);
    });
  }

  /* ---------- 标题 / 图标 / 时间 ---------- */

  function setFavicon() {
    const links = Array.from(document.querySelectorAll('link[rel~="icon"]'));
    if (!links.length) {
      const link = document.createElement('link');
      link.rel = 'icon';
      (document.head || document.documentElement).appendChild(link);
      links.push(link);
    }
    if (originalFavicon === null) {
      originalFavicon = links.map((link) => ({ link, href: link.getAttribute('href') }));
    }
    for (const { link } of originalFavicon) {
      if (document.contains(link)) link.setAttribute('href', FAVICON);
    }
  }

  function restoreFavicon() {
    if (!Array.isArray(originalFavicon)) return;
    for (const { link, href } of originalFavicon) {
      if (!document.contains(link)) continue;
      if (href === null) link.removeAttribute('href');
      else link.setAttribute('href', href);
    }
  }

  function watchTitle() {
    const title = document.querySelector('title');
    if (!title || title.dataset.moyuWatch) return;
    title.dataset.moyuWatch = '1';
    new MutationObserver(() => {
      const target = window.__moyu01PageTitle || TITLE;
      if (cfg.enabled && document.title !== target) document.title = target;
    }).observe(title, { childList: true, characterData: true, subtree: true });
  }

  function stamp() {
    const now = new Date();
    const text = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
    document.querySelectorAll('[data-moyu-time]').forEach((node) => {
      node.textContent = text;
    });
  }

  /* ---------- 老板屏 ---------- */

  function setBoss(open) {
    if (open) closeSearch();
    bossOpen = !!open && !!cfg.enabled;
    root.classList.toggle('moyu01-boss-open', bossOpen);
  }

  /* ---------- 对抗 Chrome 的「强制暗黑网页」 (chrome://flags/#enable-force-dark) ----------
   * 白底页面会被 Force Dark 自动反成黑色。给页面声明 color-scheme: only light，
   * 让 Chrome 不要对当前站点做自动暗黑（只影响本页，关掉伪装时还原）。
   */
  let schemeOriginal;
  function setLightScheme(on) {
    const existing = document.querySelector('meta[name="color-scheme"]');
    if (existing) {
      if (schemeOriginal === undefined) schemeOriginal = existing.getAttribute('content');
      if (on) {
        existing.setAttribute('content', 'only light');
      } else if (schemeOriginal !== undefined) {
        existing.setAttribute('content', schemeOriginal);
      }
      return;
    }
    let meta = document.getElementById('moyu01-color-scheme');
    if (on) {
      if (!meta) {
        meta = document.createElement('meta');
        meta.id = 'moyu01-color-scheme';
        meta.name = 'color-scheme';
        (document.head || document.documentElement).appendChild(meta);
      }
      meta.setAttribute('content', 'only light');
    } else if (meta) {
      meta.remove();
    }
  }

  /* ---------- 应用配置 ---------- */

  function scheduleReflow(delay) {
    clearTimeout(reflowTimer);
    reflowTimer = setTimeout(() => {
      window.dispatchEvent(new Event('resize'));
    }, delay);
  }

  function apply() {
    if (!document.body) return;
    ensureDom();

    const on = !!cfg.enabled;
    root.classList.toggle('moyu01-on', on);
    root.classList.toggle('moyu01-nochrome', !cfg.showChrome);
    root.classList.toggle('moyu01-dark', on && cfg.theme === 'dark');
    setLightScheme(on);

    const width = clamp(Number(cfg.docWidth) || DEFAULTS.docWidth, 420, 1200);
    root.style.setProperty('--moyu01-doc-width', `${width}px`);

    const scale = on ? clamp(Number(cfg.fontScale) || DEFAULTS.fontScale, 0.6, 1.2) : 1;
    window.dispatchEvent(new CustomEvent('moyu01:fontscale', { detail: scale }));

    const brightness = clamp(Number(cfg.brightness) || 1, 0.5, 1.5);
    root.style.setProperty('--moyu01-brightness', String(brightness));

    if (!on) {
      setBoss(false);
      closeSearch();
      if (originalTitle) document.title = originalTitle;
      restoreFavicon();
    } else {
      if (!originalTitle) originalTitle = document.title;
      document.title = window.__moyu01PageTitle || TITLE;
      setFavicon();
      stamp();
    }

    // 微信读书按 .readerChapterContent 的尺寸重新分页
    scheduleReflow(on ? 90 : 0);
  }

  /* ---------- 快捷键 / 失焦 ---------- */

  function onKeyDown(event) {
    if (event.key === 'Escape' && searchOpen) {
      event.preventDefault();
      closeSearch();
      return;
    }
    if (event.key === 'Escape' && bossOpen) {
      event.preventDefault();
      setBoss(false);
      return;
    }
    if (!event.altKey || event.ctrlKey || event.metaKey) return;

    if (event.code === 'KeyM') {
      event.preventDefault();
      event.stopPropagation();
      persist({ enabled: !cfg.enabled });
    } else if (event.code === 'KeyQ') {
      if (!cfg.enabled) return;
      event.preventDefault();
      event.stopPropagation();
      setBoss(!bossOpen);
    }
  }

  function onBlur() {
    if (!cfg.enabled || !cfg.autoBoss) return;
    bossByBlur = true;
    setBoss(true);
  }

  function onFocus() {
    if (!bossByBlur) return;
    bossByBlur = false;
    setBoss(false);
  }

  async function init() {
    ensureDom();
    ensureSearchPanel();
    bindSearch();
    cfg = await loadConfig();
    watchStorage();
    watchTitle();
    saveReaderProgress();
    setInterval(saveReaderProgress, 1500);
    window.addEventListener('pagehide', saveReaderProgress);
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) saveReaderProgress();
    });
    window.addEventListener('keydown', onKeyDown, true);
    window.addEventListener('moyu01:pagechange', closeSearch);
    window.addEventListener('blur', onBlur);
    window.addEventListener('focus', onFocus);
    setInterval(stamp, 60 * 1000);
    apply();

    // 仅用于本地 demo / 调试
    window.Moyu01 = {
      get config() {
        return { ...cfg };
      },
      setConfig: (patch) => persist(patch),
      showBoss: () => setBoss(true),
      hideBoss: () => setBoss(false),
      toggle: () => persist({ enabled: !cfg.enabled }),
    };
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init, { once: true });
  } else {
    init();
  }
})();
