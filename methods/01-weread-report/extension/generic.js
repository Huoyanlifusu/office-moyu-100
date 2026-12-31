/*
 * 办公摸鱼一百法 #01 · 通用模式：任意史书 / 小说网站 → 项目周报
 *
 * 启用：在阅读页按 Alt+M。脚本会记住这个站点，下次打开时自动套用。
 * 关闭：再按 Alt+M，同时从记忆里移除该站点。
 * 快捷键沿用 #01：Alt+M 开关、Alt+Q 老板屏、Esc 关闭老板屏。
 * 已适配站点首页和国学网目录页会改由 portal.js 渲染成可点击的资料库索引。
 */
(() => {
  'use strict';

  if (window.top !== window.self) return;
  const IS_WEREAD_PAGE = /(^|\.)weread\.qq\.com$/i.test(location.hostname);
  if (IS_WEREAD_PAGE && location.pathname !== '/') return;

  const HOST = location.hostname;
  const IS_GSW = /(^|\.)(gushiwen\.cn|guwendao\.net)$/i.test(HOST);
  const IS_GUOXUE = /(^|\.)guoxue\.com$/i.test(HOST);
  const IS_SHIDIAN = /(^|\.)shidianguji\.com$/i.test(HOST);
  const IS_TAIJI = /(^|\.)8bei8\.(com|net)$/i.test(HOST);
  const HAS_DYNAMIC_PORTAL = /(?:^|\.)(?:shidianguji|fanqienovel|weread\.qq)\.com$/i.test(HOST);
  const portalApi = window.__moyu01Portal || null;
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
  const PROGRESS_KEY = 'moyu01:progress:sites';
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

  // 常见小说 / 史书站的正文容器。站点结构特殊时，在这里补一条选择器即可。
  const CANDIDATE_SELECTORS = [
    '#content',
    '#chaptercontent',
    '#chapterContent',
    '#chapter_content',
    '#paragraph_comment_content',
    '#novelbody',
    '#mw-content-text',
    '#read-content',
    '#readContent',
    '#txtContent',
    '#txtcontent',
    '#nr1',
    '#nr',
    '#booktxt',
    '#booktext',
    '#BookText',
    '#ChapterBody',
    '#text',
    '.read-content',
    '.chapter-content',
    '.chapter_content',
    '.chapterContent',
    '.novelbody',
    '.mw-parser-output',
    '.j_readContent',
    '.article-content',
    '.entry-content',
    '.txt-content',
    '.read-text',
    '.showtxt',
    '.book-content',
    '.muye-reader-content',
    '.content',
    'article',
    'main',
  ];

  // 不同站点内容结构差异较大，优先用站点自己的正文容器，再走通用候选。
  const SITE_CONTENT_SELECTORS = [
    { test: /(^|\.)(gushiwen\.cn|guwendao\.net)$/i, selectors: ['.left'] },
    { test: /(^|\.)guoxue\.com$/i, selectors: ['#container > .entry'] },
    { test: /(^|\.)shidianguji\.com$/i, selectors: ['article.chapter-reader'] },
    { test: /(^|\.)8bei8\.(com|net)$/i, selectors: ['div.zhengwen'] },
  ];

  const NAV_WORDS = /^(上一篇|下一篇|上一章|下一章|上一页|下一页|上页|下页|上一頁|下一頁|上一节|下一节|上一節|下一節|上一回|下一回|上一卷|下一卷|前一章|后一章|前一卷|后一卷|前卷|后卷|目录|目錄|回目录|回目錄|加入书架|加入书架|加入书签|加入書籤|推荐本书|章节报错|报错|收藏|月票|推荐票)$/;
  const cleanNavText = (text) => String(text || '').replace(/[\s→←▶◀»«<>＜＞›‹]/g, '');

  const root = document.documentElement;
  const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
  const hasChromeStorage = (() => {
    try {
      return typeof chrome !== 'undefined' && !!chrome.storage && !!chrome.storage.local;
    } catch (_) {
      return false;
    }
  })();

  let cfg = { ...DEFAULTS };
  let sites = [];
  let disabledSites = [];
  let active = false;
  let portalActive = false;
  let bossOpen = false;
  let bossByBlur = false;
  let originalTitle = '';
  let originalFavicon = null;
  let currentBookInfo = null;
  let progressScrollTimer = 0;
  let lastSiteProgressSignature = '';
  let schemeOriginal;
  let portalRefreshTimer = 0;
  let portalAnchorCount = 0;
  let initialized = false;

  /* ---------- 存储 ---------- */

  function loadState() {
    if (hasChromeStorage) {
      return new Promise((resolve) => {
        chrome.storage.local.get({ ...DEFAULTS, genericSites: [], genericDisabled: [] }, (got) => {
          const { genericSites = [], genericDisabled = [], ...rest } = got;
          sites = Array.isArray(genericSites) ? genericSites.slice() : [];
          disabledSites = Array.isArray(genericDisabled) ? genericDisabled.slice() : [];
          resolve({ ...DEFAULTS, ...rest });
        });
      });
    }
    let saved = {};
    try {
      saved = JSON.parse(localStorage.getItem(STORE_KEY) || '{}');
    } catch (_) {
      /* ignore */
    }
    const { genericSites = [], genericDisabled = [], ...rest } = saved;
    sites = Array.isArray(genericSites) ? genericSites.slice() : [];
    disabledSites = Array.isArray(genericDisabled) ? genericDisabled.slice() : [];
    return Promise.resolve({ ...DEFAULTS, ...rest });
  }

  function saveSites(next, extra) {
    sites = next.slice();
    if (hasChromeStorage) {
      chrome.storage.local.set({ genericSites: sites, ...(extra || {}) });
    } else {
      let saved = {};
      try {
        saved = JSON.parse(localStorage.getItem(STORE_KEY) || '{}');
      } catch (_) {
        /* ignore */
      }
      try {
        localStorage.setItem(STORE_KEY, JSON.stringify({ ...saved, genericSites: sites, ...(extra || {}) }));
      } catch (_) {
        /* ignore */
      }
    }
    if (extra) Object.assign(cfg, extra);
  }

  function saveDisabled(next, extra) {
    disabledSites = next.slice();
    if (hasChromeStorage) {
      chrome.storage.local.set({ genericDisabled: disabledSites, ...(extra || {}) });
    } else {
      let saved = {};
      try {
        saved = JSON.parse(localStorage.getItem(STORE_KEY) || '{}');
      } catch (_) {
        /* ignore */
      }
      try {
        localStorage.setItem(STORE_KEY, JSON.stringify({ ...saved, genericDisabled: disabledSites, ...(extra || {}) }));
      } catch (_) {
        /* ignore */
      }
    }
    if (extra) Object.assign(cfg, extra);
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
      if (changes.genericSites) {
        sites = Array.isArray(changes.genericSites.newValue) ? changes.genericSites.newValue.slice() : [];
        changed = true;
      }
      if (changes.genericDisabled) {
        disabledSites = Array.isArray(changes.genericDisabled.newValue) ? changes.genericDisabled.newValue.slice() : [];
        changed = true;
      }
      if (!changed) return;

      if (active && (!cfg.enabled || (HOST && disabledSites.includes(HOST)))) {
        active = false;
        apply();
        return;
      }
      if (active) {
        apply();
        return;
      }
      if (!cfg.enabled || !HOST) return;
      if (canAutoActivate() && render()) {
        active = true;
        apply();
      }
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

  function setTitle() {
    if (root.classList.contains('moyu01-login-on')) return;
    if (!originalTitle) originalTitle = document.title;
    document.title = window.__moyu01PageTitle || TITLE;
  }

  function restoreTitle() {
    if (originalTitle) document.title = originalTitle;
  }

  function watchTitle() {
    const title = document.querySelector('title');
    if (!title || title.dataset.moyuWatch) return;
    title.dataset.moyuWatch = '1';
    new MutationObserver(() => {
      if (root.classList.contains('moyu01-login-on')) return;
      const target = window.__moyu01PageTitle || TITLE;
      if (active && cfg.enabled && document.title !== target) document.title = target;
    }).observe(title, { childList: true, characterData: true, subtree: true });
  }

  function stamp() {
    const now = new Date();
    const text = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
    document.querySelectorAll('[data-moyu-time]').forEach((node) => {
      node.textContent = text;
    });
  }

  /* ---------- 让当前页不被 Chrome 的强制暗色反转 ---------- */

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

  /* ---------- 取正文 ---------- */

  function ensureDom() {
    if (!document.body) return;
    if (!document.getElementById('moyu01-topbar') && window.__moyu01ShellHtml) {
      document.body.insertAdjacentHTML('beforeend', window.__moyu01ShellHtml);
    }
    if (!document.getElementById('moyu01-generic-doc')) {
      const doc = document.createElement('div');
      doc.className = 'moyu01-generic-doc';
      doc.id = 'moyu01-generic-doc';
      document.body.appendChild(doc);
    }
    const readerDoc = document.getElementById('moyu01-generic-doc');
    if (readerDoc && !readerDoc.dataset.moyuScrollBound) {
      readerDoc.dataset.moyuScrollBound = '1';
      readerDoc.addEventListener('scroll', () => {
        clearTimeout(progressScrollTimer);
        progressScrollTimer = setTimeout(saveCurrentSiteProgress, 180);
      }, { passive: true });
    }
    if (window.__moyu01Pages) window.__moyu01Pages.init();
  }

  const BLOCK_TAGS = new Set(['P', 'DIV', 'SECTION', 'ARTICLE', 'LI', 'UL', 'OL', 'H1', 'H2', 'H3', 'H4', 'H5', 'H6', 'TR', 'TABLE', 'BLOCKQUOTE', 'PRE', 'FIGURE', 'FIGCAPTION']);
  const SKIP_TAGS = new Set(['SCRIPT', 'STYLE', 'NOSCRIPT', 'FORM', 'BUTTON', 'INPUT', 'SELECT', 'TEXTAREA', 'NAV', 'HEADER', 'FOOTER', 'ASIDE', 'SVG', 'CANVAS', 'IFRAME']);
  const SKIP_CLASS = /(?:^|\s)(review-count|mw-editsection|mw-jump-link|mw-references-wrap|catlinks|printfooter|noprint|toolbar|chapter-nav|read-nav|bottem|bookmark|recommend|ad|ads|advert)(?:\s|$)/i;

  function shouldSkip(element) {
    if (SKIP_TAGS.has(element.tagName)) return true;
    if (element.getAttribute && element.getAttribute('role') === 'navigation') return true;
    const className = typeof element.className === 'string' ? element.className : '';
    if (className && SKIP_CLASS.test(className)) return true;
    if (IS_GUOXUE) {
      if (className && /(?:^|\s)fw(?:\s|$)/.test(className)) return true;
      const text = element.textContent || '';
      if (element.tagName === 'H2' && /上一页|下一页|返回/.test(text)) return true;
      if (element.tagName === 'H3' && /版权声明|版权所有|联系我们/.test(text)) return true;
    }
    if (IS_TAIJI && element.closest && element.closest('#chapter')) return true;
    const id = element.id || '';
    if (id && SKIP_CLASS.test(id)) return true;
    return false;
  }

  function collectText(node, parts) {
    if (node.nodeType === 3) {
      parts.push(node.nodeValue || '');
      return;
    }
    if (node.nodeType !== 1) return;
    const element = node;
    if (IS_GSW) {
      const style = getComputedStyle(element);
      if (style.display === 'none' || style.visibility === 'hidden') return;
    }
    if (shouldSkip(element)) return;
    if (element.tagName === 'BR') {
      parts.push('\n');
      return;
    }
    const block = BLOCK_TAGS.has(element.tagName);
    if (block) parts.push('\n');
    for (const child of element.childNodes) collectText(child, parts);
    if (block) parts.push('\n');
  }

  function getTextLines(container) {
    const parts = [];
    collectText(container, parts);
    return parts
      .join('')
      .replace(/\r/g, '')
      .split('\n')
      .map((line) => line.trim())
      .filter((line) => line && !NAV_WORDS.test(cleanNavText(line)));
  }

  function collectCandidates(selectorList) {
    const candidates = [];
    for (const selector of selectorList) {
      let list;
      try {
        list = document.querySelectorAll(selector);
      } catch (_) {
        continue;
      }
      for (const element of list) {
        if (element.closest('.moyu01-topbar, .moyu01-sidebar, .moyu01-dochead, .moyu01-statusbar, .moyu01-boss, .moyu01-generic-doc')) continue;
        if (element.closest('header, nav, footer, aside')) continue;
        const length = (element.innerText || '').trim().length;
        if (length >= 80) candidates.push({ element, length });
      }
    }
    return candidates;
  }

  function chooseInnermost(candidates) {
    if (!candidates.length) return null;
    candidates.sort((a, b) => b.length - a.length);
    let best = candidates[0].element;
    let bestLength = candidates[0].length;

    // 外层容器（main / article）通常还包含标题和导航，能找到内部正文时优先内部。
    let narrowed = true;
    while (narrowed) {
      narrowed = false;
      for (const { element, length } of candidates) {
        if (length < bestLength && length >= bestLength * 0.6 && best.contains(element)) {
          best = element;
          bestLength = length;
          narrowed = true;
          break;
        }
      }
    }
    return { element: best, length: bestLength };
  }

  function findContent() {
    for (const site of SITE_CONTENT_SELECTORS) {
      if (!site.test.test(HOST)) continue;
      const preferred = chooseInnermost(collectCandidates(site.selectors));
      if (preferred && preferred.length >= 300) return preferred.element;
    }

    const named = chooseInnermost(collectCandidates(CANDIDATE_SELECTORS));
    if (named && named.length >= 300) return named.element;

    // 站点没有命中常见选择器时，再从 div / article / section / td 里找文字最多的块。
    const fallback = chooseInnermost(collectCandidates(['div', 'article', 'section', 'td']));
    if (fallback && (!named || fallback.length > named.length)) return fallback.element;
    return named ? named.element : null;
  }

  function findNav() {
    const result = [];
    const seen = new Set();
    for (const element of document.querySelectorAll('a, button, [role="button"], [onclick]')) {
      if (element.closest('.moyu01-topbar, .moyu01-sidebar, .moyu01-dochead, .moyu01-statusbar, .moyu01-boss, .moyu01-generic-doc')) continue;
      const text = cleanNavText(element.textContent || '');
      if (!NAV_WORDS.test(text) || seen.has(text)) continue;
      if (element.tagName === 'A') {
        const rawHref = element.getAttribute('href') || '';
        if (!rawHref || rawHref === '#' || /^javascript:/i.test(rawHref)) continue;
        seen.add(text);
        result.push({ text, href: element.href });
      } else if (!element.disabled) {
        seen.add(text);
        result.push({ text, click: element });
      }
    }
    return result;
  }

  function isReadingPage() {
    const title = document.title || '';
    const url = location.href || '';
    const path = `${location.pathname}${location.search}`;
    if (IS_GUOXUE) {
      if (portalApi && portalApi.isGuoxueListPage(HOST, location.pathname, location.search)) return false;
      if (/^\/book\/[^/]+\/\d+\.html?$/i.test(location.pathname)) return true;
      return !!(document.querySelector('#container > .entry'));
    }
    if (IS_SHIDIAN) return /\/book\/[^/]+\/chapter\//i.test(location.pathname);
    if (IS_TAIJI) return /^\/book\/[^/]+_\d+\.html?$/i.test(location.pathname);
    if (IS_GSW) {
      if (/^\/guwen\/book_[a-f0-9]+\.aspx$/i.test(location.pathname)) return false;
      return !!document.querySelector('.left .sons');
    }
    // SF 轻小说（菠萝包）PC 的书页也会命中 /Novel/，这里把书页排除在正文伪装之外。
    if (/(^|\.)sfacg\.com$/i.test(HOST) && /^\/Novel\/\d+\/?$/i.test(location.pathname)) return false;
    if (/(?:^|\/)(search|soushu|book-search|book-chapter|book-detail|bookbase|search\.php|so|catalog|catalogue|mulu|chapterlist)(?:\/|\.|\?|$)/i.test(path)) return false;
    if (/第\s*[0-9零〇一二三四五六七八九十百千万两]+\s*[章节回卷篇]/.test(title)) return true;
    if (/chapter\s*\d+/i.test(title)) return true;
    if (/(史記|史记|漢書|汉书|后汉书|三国志|资治通鉴|二十四史|维基文库|ctext|中国哲学书电子化计划|古籍|国学|古诗文)/i.test(`${title} ${url}`)) return true;
    if (/(^|\.)(wikisource\.org|ctext\.org)$/i.test(HOST)) return true;
    if (/(?:^|\/)(book-read|chapter|read|reader|novel)(?:\/|$)/i.test(location.pathname)) return true;
    if (/chapterid=\d+/i.test(location.search)) return true;
    return false;
  }

  function hasReadingContent() {
    const container = findContent();
    if (!container) return false;
    return getTextLines(container).join('').length >= 600;
  }

  function isChallengePage() {
    const body = document.body ? (document.body.innerText || '').slice(0, 2000) : '';
    return /Checking the security of your connection|Attention researchers|Just a moment|Checking your browser|安全验证|访问验证|滑动验证|请完成以下操作|阿里云ESA/.test(`${document.title || ''} ${body}`);
  }

  function canAutoActivate() {
    if (!cfg.enabled || !HOST || disabledSites.includes(HOST)) return false;
    if (isChallengePage()) return false;
    if (portalPageInfo()) return true;
    return isReadingPage() && hasReadingContent();
  }

  function portalPageInfo() {
    if (!portalApi) return null;
    return portalApi.detectPage({ allowAny: sites.includes(HOST) });
  }

  function findSearchTarget(query) {
    const q = encodeURIComponent(query);
    if (/(^|\.)zongheng\.com$/i.test(HOST)) return `https://search.zongheng.com/s?keyword=${q}`;
    if (/(^|\.)jjwxc\.net$/i.test(HOST)) return `https://www.jjwxc.net/search.php?kw=${q}`;
    if (/(^|\.)qidian\.com$/i.test(HOST)) return `https://www.qidian.com/search?kw=${q}`;
    if (/(^|\.)fanqienovel\.com$/i.test(HOST)) return `https://fanqienovel.com/search/${q}`;
    if (/(^|\.)book\.qq\.com$/i.test(HOST)) return `https://book.qq.com/book-search?keyword=${q}`;
    if (/(^|\.)sfacg\.com$/i.test(HOST)) return `https://m.sfacg.com/search.html?keyword=${q}`;
    if (/(^|\.)wikisource\.org$/i.test(HOST)) return `https://zh.wikisource.org/w/index.php?search=${q}`;
    if (/(^|\.)ctext\.org$/i.test(HOST)) return `https://ctext.org/searchbooks.pl?if=gb&searchu=${q}`;
    if (IS_GUOXUE) return `http://guoxue.com/?s=${q}`;
    if (IS_WEREAD_PAGE) return `https://www.bing.com/search?q=${encodeURIComponent(`site:weread.qq.com ${query}`)}`;

    for (const input of document.querySelectorAll('input')) {
      if (input.closest('.moyu01-topbar, .moyu01-search-panel')) continue;
      if (input.type === 'hidden' || input.type === 'submit' || input.type === 'button') continue;
      const hint = `${input.type} ${input.name} ${input.id} ${input.className} ${input.placeholder || ''} ${input.getAttribute('aria-label') || ''}`;
      if (!/search|搜|kw|keyword|key/i.test(hint)) continue;
      const form = input.closest('form');
      if (!form) continue;
      if ((form.method || 'get').toLowerCase() !== 'get') return null;
      const url = new URL(form.getAttribute('action') || location.href, location.href);
      const params = new URLSearchParams();
      const data = new FormData(form);
      for (const [key, value] of data.entries()) {
        if (typeof value === 'string') params.append(key, value);
      }
      if (input.name) params.set(input.name, query);
      else params.append('keyword', query);
      url.search = params.toString();
      return url.href;
    }

    if (HOST) return `https://www.bing.com/search?q=${encodeURIComponent(`site:${HOST} ${query}`)}`;
    return null;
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
      if (!query) return;
      const target = findSearchTarget(query);
      if (target) window.open(target, '_blank', 'noopener');
    });
  }

  /* ---------- 阅读进度缓存（按书保存章节和滚动位置） ---------- */

  function readSiteProgress(callback) {
    if (!hasChromeStorage) {
      callback({});
      return;
    }
    chrome.storage.local.get({ [PROGRESS_KEY]: {} }, (got) => {
      const map = got[PROGRESS_KEY];
      callback(map && typeof map === 'object' ? map : {});
    });
  }

  function writeSiteProgress(key, record) {
    if (!hasChromeStorage || !key) return;
    chrome.storage.local.get({ [PROGRESS_KEY]: {} }, (got) => {
      const map = got[PROGRESS_KEY] && typeof got[PROGRESS_KEY] === 'object' ? got[PROGRESS_KEY] : {};
      map[key] = record;
      chrome.storage.local.set({ [PROGRESS_KEY]: map });
    });
  }

  function keyFromDirectoryLink(href) {
    if (!href) return null;
    let url;
    try {
      url = new URL(href, location.href);
    } catch (_) {
      return null;
    }
    const host = url.hostname;
    const path = url.pathname;
    const params = new URLSearchParams(url.search);
    let match;
    if (/(^|\.)jjwxc\.net$/i.test(host)) {
      const novelId = params.get('novelid');
      if (novelId) return `jjwxc:${novelId}`;
    }
    if (/(^|\.)zongheng\.com$/i.test(host)) {
      match = path.match(/^\/(?:detail|book)\/(\d+)/);
      if (match) return `zongheng:${match[1]}`;
    }
    if (/(^|\.)book\.qq\.com$/i.test(host)) {
      match = path.match(/^\/book-(?:chapter|detail)\/(\d+)/);
      if (match) return `qq:${match[1]}`;
    }
    if (/(^|\.)qidian\.com$/i.test(host)) {
      match = path.match(/^\/book\/(\d+)/);
      if (match) return `qidian:${match[1]}`;
    }
    if (/(^|\.)sfacg\.com$/i.test(host)) {
      match = path.match(/^\/i\/(\d+)/);
      if (match) return `sf:${match[1]}`;
      match = path.match(/^\/Novel\/(\d+)(?:\/|$)/i);
      if (match) return `sf:${match[1]}`;
    }
    if (/(^|\.)guoxue\.com$/i.test(host)) {
      const book = params.get('book');
      if (book) return `guoxue:${book}`;
      match = path.match(/^\/book\/([^/]+)\//);
      if (match) return `guoxue:${match[1]}`;
    }
    if (/(^|\.)shidianguji\.com$/i.test(host)) {
      match = path.match(/\/(?:[a-z]{2}\/)?book\/([^/]+)(?:\/chapter\/|$)/i);
      if (match) return `shidian:${match[1]}`;
    }
    if (/(^|\.)(gushiwen\.cn|guwendao\.net)$/i.test(host)) {
      match = path.match(/^\/guwen\/book_([a-f0-9]+)\.aspx$/i);
      if (match) return `gsw:${match[1]}`;
    }
    if (/(^|\.)8bei8\.(com|net)$/i.test(host)) {
      match = path.match(/^\/book\/([^/]+?)(?:_\d+)?\.html?$/i);
      if (match) return `taiji:${match[1]}`;
    }
    return null;
  }

  function guoxueSlugFromChapterLinks() {
    if (!IS_GUOXUE) return null;
    for (const link of document.querySelectorAll('a[href*="/book/"]')) {
      let url;
      try {
        url = new URL(link.getAttribute('href') || '', location.href);
      } catch (_) {
        continue;
      }
      const match = url.pathname.match(/^\/book\/([^/]+)\/\d+\.html?$/i);
      if (match) return match[1];
    }
    return null;
  }

  function detectBookInfo(nav) {
    const host = HOST;
    const path = location.pathname;
    const params = new URLSearchParams(location.search);
    let key = null;
    let chapter = false;
    let bookPage = false;
    let match;

    if (/(^|\.)jjwxc\.net$/i.test(host)) {
      const novelId = params.get('novelid');
      if (novelId) {
        key = `jjwxc:${novelId}`;
        chapter = params.has('chapterid');
        bookPage = !chapter;
      }
    } else if (/(^|\.)zongheng\.com$/i.test(host)) {
      match = path.match(/^\/chapter\/(\d+)/);
      if (match) {
        key = `zongheng:${match[1]}`;
        chapter = true;
      } else {
        match = path.match(/^\/detail\/(\d+)/);
        if (match) {
          key = `zongheng:${match[1]}`;
          bookPage = true;
        }
      }
    } else if (/(^|\.)book\.qq\.com$/i.test(host)) {
      match = path.match(/^\/book-(read|chapter|detail)\/(\d+)/);
      if (match) {
        key = `qq:${match[2]}`;
        chapter = match[1] === 'read';
        bookPage = match[1] !== 'read';
      }
    } else if (/(^|\.)qidian\.com$/i.test(host)) {
      match = path.match(/^\/book\/(\d+)/);
      if (match) {
        key = `qidian:${match[1]}`;
        bookPage = true;
      } else {
        match = path.match(/^\/chapter\/(\d+)\//);
        if (match) {
          key = `qidian:${match[1]}`;
          chapter = true;
        }
      }
    } else if (/(^|\.)sfacg\.com$/i.test(host)) {
      match = path.match(/^\/Novel\/(\d+)(?:\/|$)/i);
      if (match) {
        key = `sf:${match[1]}`;
        chapter = /^\/Novel\/\d+\/\d+\/\d+(?:\/|$)/i.test(path);
        bookPage = !chapter;
      } else {
        match = path.match(/^\/i\/(\d+)/);
        if (match) {
          key = `sf:${match[1]}`;
          bookPage = true;
        } else if (/^\/c\//.test(path)) {
          chapter = true;
        }
      }
    } else if (/(^|\.)guoxue\.com$/i.test(host)) {
      match = path.match(/^\/book\/([^/]+)\/\d+\.html?$/i);
      if (match) {
        key = `guoxue:${match[1]}`;
        chapter = true;
      } else if (params.get('book')) {
        const slug = guoxueSlugFromChapterLinks() || params.get('book');
        key = `guoxue:${slug}`;
        bookPage = true;
      }
    } else if (/(^|\.)shidianguji\.com$/i.test(host)) {
      match = path.match(/\/(?:[a-z]{2}\/)?book\/([^/]+)(?:\/chapter\/([^/]+))?/i);
      if (match) {
        key = `shidian:${match[1]}`;
        chapter = !!match[2];
        bookPage = !chapter;
      }
    } else if (/(^|\.)(gushiwen\.cn|guwendao\.net)$/i.test(host)) {
      match = path.match(/^\/guwen\/book_([a-f0-9]+)\.aspx$/i);
      if (match) {
        key = `gsw:${match[1]}`;
        bookPage = true;
      }
    } else if (/(^|\.)8bei8\.(com|net)$/i.test(host)) {
      match = path.match(/^\/book\/([^/]+?)(?:_(\d+))?\.html?$/i);
      if (match) {
        key = `taiji:${match[1]}`;
        chapter = !!match[2];
        bookPage = !chapter;
      }
    }

    if (!key) {
      const dir = (nav || []).find((item) => (item.text === '目录' || item.text === '回目录') && item.href);
      key = keyFromDirectoryLink(dir && dir.href);
      if (key) chapter = isReadingPage();
    }
    if (!key && isReadingPage()) {
      key = `page:${location.href}`;
      chapter = true;
    }
    return { key, chapter, bookPage };
  }

  function saveCurrentSiteProgress() {
    if (!hasChromeStorage || !active || !currentBookInfo || !currentBookInfo.key || !currentBookInfo.chapter) return;
    const doc = document.getElementById('moyu01-generic-doc');
    if (!doc) return;
    const record = {
      url: location.href,
      title: originalTitle || document.title,
      scrollTop: Math.round(doc.scrollTop || 0),
      updated: Date.now(),
    };
    const signature = `${currentBookInfo.key}|${record.url}|${record.scrollTop}`;
    if (signature === lastSiteProgressSignature) return;
    lastSiteProgressSignature = signature;
    writeSiteProgress(currentBookInfo.key, record);
  }

  function finishRenderProgress(info) {
    if (!info || !info.key || !info.chapter || !hasChromeStorage) return;
    const doc = document.getElementById('moyu01-generic-doc');
    if (!doc) return;
    readSiteProgress((map) => {
      const saved = map[info.key];
      if (!saved || saved.url !== location.href) {
        writeSiteProgress(info.key, {
          url: location.href,
          title: originalTitle || document.title,
          scrollTop: 0,
          updated: Date.now(),
        });
        return;
      }
      const scroll = Math.max(0, Number(saved.scrollTop) || 0);
      if (scroll > 0) {
        requestAnimationFrame(() => {
          if (location.href === saved.url) doc.scrollTop = scroll;
        });
      }
      lastSiteProgressSignature = `${info.key}|${location.href}|${Math.round(scroll)}`;
      writeSiteProgress(info.key, { ...saved, scrollTop: scroll, updated: Date.now() });
    });
  }

  function initSiteResume() {
    if (!hasChromeStorage || !window.__moyu01Resume) return;
    const info = detectBookInfo();
    if (!info.key || !info.bookPage) return;
    readSiteProgress((map) => {
      const saved = map[info.key];
      if (!saved || !saved.url || saved.url === location.href) return;
      window.__moyu01Resume.show({
        label: '继续上次阅读',
        title: saved.title || '上次阅读',
        onClick: () => {
          location.href = saved.url;
        },
      });
    });
  }

  function renderPortal(info) {
    const doc = document.getElementById('moyu01-generic-doc');
    if (!doc || !portalApi) return false;
    portalActive = false;
    if (!portalApi.render(doc, info)) return false;
    portalActive = true;
    currentBookInfo = null;
    doc.dataset.moyuMode = 'portal';
    if (HAS_DYNAMIC_PORTAL) startPortalRefresh();
    return true;
  }

  function countSiteAnchors() {
    let count = 0;
    for (const anchor of document.querySelectorAll('a[href]')) {
      if (anchor.closest('.moyu01-topbar, .moyu01-sidebar, .moyu01-dochead, .moyu01-statusbar, .moyu01-boss, .moyu01-generic-doc, .moyu01-fake-page, .moyu01-search-panel')) continue;
      count += 1;
    }
    return count;
  }

  function stopPortalRefresh() {
    if (!portalRefreshTimer) return;
    clearInterval(portalRefreshTimer);
    portalRefreshTimer = 0;
  }

  function startPortalRefresh() {
    stopPortalRefresh();
    portalAnchorCount = countSiteAnchors();
    let checks = 0;
    const timer = setInterval(() => {
      checks += 1;
      if (!active || !portalActive || timer !== portalRefreshTimer || checks > 20) {
        if (timer === portalRefreshTimer) stopPortalRefresh();
        return;
      }
      const info = portalPageInfo();
      if (!info) return;
      const count = countSiteAnchors();
      if (count <= portalAnchorCount) return;
      const doc = document.getElementById('moyu01-generic-doc');
      if (!doc || !portalApi) return;
      if (portalApi.render(doc, info)) {
        portalAnchorCount = count;
        doc.dataset.moyuMode = 'portal';
      }
    }, 1500);
    portalRefreshTimer = timer;
  }

  function render() {
    ensureDom();
    if (!document.body) return false;
    const portalInfo = portalPageInfo();
    if (portalInfo) return renderPortal(portalInfo);
    portalActive = false;
    const container = findContent();
    if (!container) return false;

    const lines = getTextLines(container);
    if (!lines.length) return false;

    const doc = document.getElementById('moyu01-generic-doc');
    if (!doc) return false;
    doc.textContent = '';

    // 番茄小说等站点用自定义字体显示乱码占位符，沿用正文容器的字体即可正确显示。
    if (lines.some((line) => /[\uE000-\uF8FF]/.test(line))) {
      const family = getComputedStyle(container).fontFamily;
      if (family) doc.style.setProperty('font-family', family, 'important');
    } else {
      doc.style.removeProperty('font-family');
    }

    const fragment = document.createDocumentFragment();
    for (const line of lines) {
      const paragraph = document.createElement('p');
      paragraph.textContent = line;
      fragment.appendChild(paragraph);
    }

    const nav = findNav();
    if (nav.length) {
      const navBox = document.createElement('div');
      navBox.className = 'moyu01-generic-nav';
      for (const item of nav) {
        const a = document.createElement('a');
        a.textContent = item.text;
        if (item.href) {
          a.href = item.href;
          a.rel = 'noopener';
        } else if (item.click) {
          a.href = '#';
          a.addEventListener('click', (event) => {
            event.preventDefault();
            try {
              item.click.click();
            } catch (_) {
              /* ignore */
            }
          });
        }
        navBox.appendChild(a);
      }
      fragment.appendChild(navBox);
    }

    doc.appendChild(fragment);
    currentBookInfo = detectBookInfo(nav);
    doc.dataset.moyuMode = 'reading';
    finishRenderProgress(currentBookInfo);
    return true;
  }

  /* ---------- 应用状态 ---------- */

  function setBoss(open) {
    bossOpen = !!open && !!cfg.enabled && active;
    root.classList.toggle('moyu01-boss-open', bossOpen);
  }

  function apply() {
    const on = active && cfg.enabled;
    root.classList.toggle('moyu01-on', on);
    root.classList.toggle('moyu01-generic-on', on);
    root.classList.toggle('moyu01-nochrome', !cfg.showChrome);
    root.classList.toggle('moyu01-dark', on && cfg.theme === 'dark');

    const width = clamp(Number(cfg.docWidth) || DEFAULTS.docWidth, 420, 1200);
    root.style.setProperty('--moyu01-doc-width', `${width}px`);

    const brightness = clamp(Number(cfg.brightness) || 1, 0.5, 1.5);
    root.style.setProperty('--moyu01-brightness', String(brightness));

    const fontScale = clamp(Number(cfg.fontScale) || DEFAULTS.fontScale, 0.6, 1.2);
    root.style.setProperty('--moyu01-generic-font-size', `${(14 * (fontScale / 0.88)).toFixed(1)}px`);

    setLightScheme(on);

    if (on) {
      setTitle();
      if (document.body) ensureDom();
      bindSearch();
      stamp();
    } else {
      setBoss(false);
      restoreTitle();
      restoreFavicon();
    }
  }

  function toggleActive() {
    if (active) {
      active = false;
      if (HOST) {
        saveSites(sites.filter((item) => item !== HOST));
        saveDisabled([...new Set([...disabledSites, HOST])]);
      }
      apply();
      return;
    }
    if (!render()) return;
    active = true;
    if (cfg.enabled === false) {
      cfg.enabled = true;
      if (hasChromeStorage) chrome.storage.local.set({ enabled: true });
    }
    if (HOST) {
      saveSites([...new Set([...sites, HOST])]);
      saveDisabled(disabledSites.filter((item) => item !== HOST));
    }
    apply();
  }

  /* ---------- 快捷键 / 失焦 ---------- */

  function onKeyDown(event) {
    if (event.key === 'Escape' && bossOpen) {
      event.preventDefault();
      setBoss(false);
      return;
    }
    if (!event.altKey || event.ctrlKey || event.metaKey) return;

    if (event.code === 'KeyM') {
      event.preventDefault();
      event.stopPropagation();
      toggleActive();
    } else if (event.code === 'KeyQ') {
      if (!active) return;
      event.preventDefault();
      event.stopPropagation();
      setBoss(!bossOpen);
    }
  }

  function onBlur() {
    if (!cfg.enabled || !cfg.autoBoss || !active) return;
    bossByBlur = true;
    setBoss(true);
  }

  function onFocus() {
    if (!bossByBlur) return;
    bossByBlur = false;
    setBoss(false);
  }

  function startAutoRetry() {
    if (active || !cfg.enabled) return;
    let attempts = 0;
    const limit = portalPageInfo() ? 60 : 15;
    const timer = setInterval(() => {
      attempts += 1;
      if (active || !cfg.enabled || attempts > limit) {
        clearInterval(timer);
        return;
      }
      if (canAutoActivate() && render()) {
        active = true;
        apply();
        clearInterval(timer);
      }
    }, 1000);
  }

  async function init() {
    if (initialized) return;
    initialized = true;
    cfg = await loadState();
    watchStorage();
    watchTitle();
    window.addEventListener('keydown', onKeyDown, true);
    window.addEventListener('blur', onBlur);
    window.addEventListener('focus', onFocus);
    if (IS_WEREAD_PAGE) {
      const route = location.pathname;
      setInterval(() => {
        if (location.pathname !== route) location.reload();
      }, 1200);
    }
    setInterval(stamp, 60 * 1000);
    if (canAutoActivate() && render()) {
      active = true;
    }
    apply();
    initSiteResume();
    if (!active) startAutoRetry();

    // 仅用于本地 demo / 调试
    window.Moyu01Generic = {
      toggle: toggleActive,
      showBoss: () => setBoss(true),
      hideBoss: () => setBoss(false),
      get active() {
        return active;
      },
      get mode() {
        return portalActive ? 'portal' : 'reading';
      },
    };
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init, { once: true });
    setTimeout(init, 1500);
  } else {
    init();
  }
})();
