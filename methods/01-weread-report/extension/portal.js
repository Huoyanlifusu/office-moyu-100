/*
 * 办公摸鱼一百法 #01 · 通用模式的首页 / 目录页伪装
 *
 * 章节页仍由 generic.js 取正文；首页和目录页改成知识库资料索引：
 * - 不渲染原站页头、页脚、ICP 备案；
 * - 保留站内真实链接，点击后继续进入书籍 / 章节；
 * - 不直接使用 innerHTML，避免原站脚本或样式混入伪装的资料库。
 */
(() => {
  'use strict';

  if (window.__moyu01Portal) return;

  const HOME_HOST_RULES = [
    /^(?:www\.|m\.)?qidian\.com$/i,
    /^(?:www\.|m\.)?jjwxc\.net$/i,
    /^(?:www\.)?zongheng\.com$/i,
    /^book\.qq\.com$/i,
    /^(?:www\.|m\.)?17k\.com$/i,
    /^(?:www\.|book\.|m\.)?sfacg\.com$/i,
    /^(?:www\.|m\.)?fanqienovel\.com$/i,
    /^(?:www\.|m\.|so\.)?(?:gushiwen\.cn|guwendao\.net)$/i,
    /^(?:www\.)?guoxue\.com$/i,
    /^(?:www\.|m\.)?shidianguji\.com$/i,
    /^(?:www\.)?8bei8\.(?:com|net)$/i,
    /^(?:[a-z0-9-]+\.)*wikisource\.org$/i,
    /^(?:www\.)?ctext\.org$/i,
    /^weread\.qq\.com$/i,
  ];

  const PORTAL_ROOTS = [
    {
      test: /wikisource\.org$/i,
      selectors: ['#mw-content-text .mw-parser-output', '.mw-parser-output', '#mw-content-text', '#content'],
    },
    { test: /ctext\.org$/i, selectors: ['#content'] },
    { test: /book\.qq\.com$/i, selectors: ['.main.index', '.main', 'body'] },
    { test: /jjwxc\.net$/i, selectors: ['#main', 'body'] },
    { test: /^m\.sfacg\.com$/i, selectors: ['body'] },
    { test: /sfacg\.com$/i, selectors: ['.container', 'body'] },
    { test: /fanqienovel\.com$/i, selectors: ['.muye-home-wrapper', '.muye-bottom', '#app', 'body'] },
    { test: /(gushiwen\.cn|guwendao\.net)$/i, selectors: ['main', 'body'] },
    { test: /shidianguji\.com$/i, selectors: ['.semi-tabs-content', '.semi-tree-wrapper', '#root', 'body'] },
    { test: /zongheng\.com$/i, selectors: ['.home-index--content', '.home-index', 'body'] },
    { test: /qidian\.com$/i, selectors: ['.wrap', 'body'] },
    { test: /17k\.com$/i, selectors: ['body'] },
    { test: /8bei8\.(com|net)$/i, selectors: ['body'] },
    { test: /guoxue\.com$/i, selectors: ['#wrapper'] },
    { test: /(?:^|\.)(?:xbiquge|biquge|bqg)/i, selectors: ['body'] },
    { test: /weread\.qq\.com$/i, selectors: ['.wr_index_page_content_wrapper'] },
  ];

  const GUOXUE_NAV = [
    ['国学资讯', 'http://guoxue.com/?category_name=news'],
    ['国学人物', 'http://guoxue.com/?category_name=people'],
    ['国学书苑', 'http://guoxue.com/?category_name=book'],
    ['古籍备览', 'http://guoxue.com/?category_name=book1'],
    ['国学投稿', 'http://guoxue.com/?category_name=post'],
    ['国学入门', 'http://guoxue.com/?category_name=study'],
    ['国学专题', 'http://guoxue.com/?category_name=topic'],
    ['诗词清话', 'http://guoxue.com/?category_name=poetry'],
    ['海外汉学', 'http://guoxue.com/?category_name=sinology'],
  ];

  const GUOXUE_CHANNEL_LABELS = new Set([
    '国学资讯',
    '国学人物',
    '国学书苑',
    '古籍备览',
    '国学投稿',
    '国学入门',
    '国学专题',
    '诗词清话',
    '海外汉学',
    '经济史论',
    '学术期刊',
    '国学产品',
    '国学出品',
    '国学宝典',
  ]);

  const MORE_LABEL = /^(?:更多(?:>>|>)?|查看更多|查看全部|more)$/i;
  const UTILITY_LABEL = /^(?:登录|登陆|注册|退出|注销|设为首页|加为收藏|加入收藏|收藏本站|我的书架|书架|消息|看过|充值|写书|作者专区|作家专区|我要写书|APP|App|手机版|电脑版|网页版|客户端|下载|下载APP|下载客户端|English|简体|繁體|繁体|简体中文|繁體中文|帮助|帮助中心|关于|关于我们|联系我们|联系方式|律师声明|进入旧版|投诉|举报|客服|合作|商务|招聘|网站导航|版权声明|隐私政策|用户协议|服务条款|收起|展开|返回|上一页|下一页|上一章|下一章|目录|首页|免费注册|找回密码|立即登录|立即下载|搜索|登录\/注册|试读|加入书架|加入书签|推荐本书|章节报错|报错|收藏|月票|推荐票|封面|cover|image|图片|详细|欢迎投稿|请您留言|查看邮箱|首次使用[?？]点我注册|点我注册|首次使用|页游|作家助手|阅读记录|会员书架|作品详情|书籍详情|开始阅读|免费阅读)$/i;

  const EXCLUDED_AREA = [
    'header',
    'footer',
    'aside',
    'nav',
    'form',
    '[role="navigation"]',
    '#header',
    '#footer',
    '#footer1',
    '.header',
    '.footer',
    '.site-header',
    '.site-footer',
    '.topbar',
    '.top-bar',
    '.top-nav',
    '.main-nav-wrap',
    '.pin-nav-wrap',
    '.home-tap-link',
    '.book_top',
    '.maintopbc',
    '.Header',
    '.Nav',
    '.Footer',
    '.zone-footer',
    '.main4',
    '.bottom_menu',
    '.Banner_ad',
    '.Link',
    '.nav',
    '.nav-bar',
    '.navbar',
    '.navigation',
    '.menu',
    '.sidebar',
    '#sidebar',
    '.pagination',
    '.pager',
    '.breadcrumb',
    '.breadcrumbs',
    '.login',
    '.register',
    '.passport',
    '.ad',
    '.ads',
    '.advert',
    '.advertisement',
    '.moyu01-topbar',
    '.moyu01-sidebar',
    '.moyu01-dochead',
    '.moyu01-statusbar',
    '.moyu01-boss',
    '.moyu01-generic-doc',
    '.moyu01-fake-page',
    '.moyu01-search-panel',
  ].join(', ');

  const NAV_SCOPE_SELECTOR = [
    'header a[href]',
    '#header a[href]',
    '.header a[href]',
    '.header-wrap a[href]',
    '.maintopbc a[href]',
    'nav a[href]',
    '[role="navigation"] a[href]',
    '.Nav a[href]',
    '.nav a[href]',
    '.navbar a[href]',
    '.navigation a[href]',
    '.topnav a[href]',
    '.top-nav a[href]',
    '.header-nav a[href]',
    '.main-nav a[href]',
    '.main-nav-wrap a[href]',
    '.home-tap-link a[href]',
    'a.home-tap-link[href]',
    '.book_top a[href]',
    '#top a[href]',
    '.site-nav a[href]',
    '.menu a[href]',
  ].join(', ');

  const SITE_NAV_SCOPES = [
    {
      test: /(^|\.)qidian\.com$/i,
      selector: '.main-nav-wrap a[href]',
      allowHost: /^(?:www\.)?qidian\.com$/i,
    },
  ];

  const SITE_GROUP_HEADINGS = [
    { test: /(^|\.)zongheng\.com$/i, selector: '.common-module__title' },
    { test: /(^|\.)qidian\.com$/i, selector: '.wrap-title' },
    { test: /(^|\.)17k\.com$/i, selector: 'h2.tit' },
    { test: /(^|\.)book\.qq\.com$/i, selector: '.ypc-column-name' },
    { test: /^m\.sfacg\.com$/i, selector: '.book_Content_title' },
    { test: /(^|\.)(gushiwen\.cn|guwendao\.net)$/i, selector: '.sons > .title' },
    { test: /(^|\.)xbiquge\./i, selector: '.phb_title' },
    {
      test: /weread\.qq\.com$/i,
      selector: '.wr_index_page_top_section_header_title_lang, .wr_index_page_rank_list_title, .wr_index_page_category_list_title_lang',
    },
  ];

  const CHAPTER_PATH = /^\/book\/[^/]+\/\d+\.html?$/i;

  let lastData = null;

  /* ---------- 文本与链接 ---------- */

  function collapse(value) {
    return String(value == null ? '' : value)
      .replace(/\u00a0/g, ' ')
      .replace(/[\uE000-\uF8FF]/g, '')
      .replace(/\s+/g, ' ')
      .trim();
  }

  function textLines(element) {
    const raw = String((element && (element.innerText || element.textContent)) || '');
    return raw
      .split(/\r?\n/)
      .map(collapse)
      .filter(Boolean);
  }

  function isMoreLabel(label) {
    return MORE_LABEL.test(String(label || '').replace(/\s+/g, ''));
  }

  function isUtilityLabel(label) {
    const text = collapse(label);
    if (!text) return true;
    if (isMoreLabel(text)) return true;
    if (/logo/i.test(text)) return true;
    if (/(?:备案|ICP|Copyright|版权所有|公网安备|违法和不良信息)/i.test(text)) return true;
    const compact = text.replace(/(?:^|\s)[|｜](?:\s|$)/g, '/').replace(/[()（）【】\[\]]/g, '').replace(/\s+/g, '');
    if (/^(?:\d{1,4}|第?\d+页|[<‹«»>›]+)$/.test(compact)) return true;
    return UTILITY_LABEL.test(compact);
  }

  function linkLabel(anchor) {
    if (!anchor) return '';
    const lines = textLines(anchor);
    let label = lines.find((line) => !/^[0-9０-９]+$/.test(line)) || lines[0] || '';
    const title = collapse(anchor.getAttribute('title') || '');
    const aria = collapse(anchor.getAttribute('aria-label') || '');
    const image = anchor.querySelector && anchor.querySelector('img[alt]');
    const alt = image ? collapse(image.getAttribute('alt') || '') : '';

    if (!label || /^详细$/.test(label.replace(/[()（）\s]/g, ''))) {
      if (title && !isUtilityLabel(title)) label = title;
      else if (alt && !isUtilityLabel(alt)) label = alt;
    }
    if (!label) {
      if (title) label = title;
      else if (aria) label = aria;
    }
    return label.replace(/^[\s·•▪◦●■◆◇►▶»«>》]+/, '').replace(/\s*>>\s*$/, '').trim();
  }

  function headingLabel(element) {
    if (!element) return '';
    let label = textLines(element)[0] || '';
    label = collapse(label)
      .replace(/\s*更多\s*(?:>>|>)?\s*$/, '')
      .replace(/\s*>>\s*$/, '')
      .replace(/[.．…]+$/, '')
      .replace(/^[\s·•▪◦●■◆◇►▶»«>》]+/, '')
      .trim();
    return isUtilityLabel(label) ? '' : label;
  }

  function truncate(value, max) {
    const text = String(value == null ? '' : value);
    if (text.length <= max) return text;
    return `${text.slice(0, Math.max(0, max - 1))}…`;
  }

  /* ---------- URL ---------- */

  function baseDomain(hostname) {
    const host = String(hostname || '').toLowerCase().replace(/^www\./, '');
    const parts = host.split('.');
    if (parts.length <= 2) return host;
    const suffix = parts.slice(-2).join('.');
    if (/^(?:com|net|org|gov|edu|ac)\.(?:cn|hk|tw|jp|uk)$/.test(suffix)) return parts.slice(-3).join('.');
    return suffix;
  }

  function relatedSites(hostname) {
    const host = String(hostname || '').toLowerCase();
    if (/(?:^|\.)(?:gushiwen\.cn|guwendao\.net)$/.test(host)) return ['gushiwen.cn', 'guwendao.net'];
    if (/(?:^|\.)8bei8\.(?:com|net)$/.test(host)) return ['8bei8.com', '8bei8.net'];
    return [baseDomain(host)];
  }

  function isSameSite(url, hostname) {
    const target = String(url && url.hostname ? url.hostname : '').toLowerCase();
    if (!target) return false;
    return relatedSites(hostname).some((base) => target === base || target.endsWith(`.${base}`));
  }

  function absoluteUrl(raw, hostname) {
    const value = String(raw == null ? '' : raw).trim();
    if (!value || value === '#' || /^#/.test(value)) return null;
    if (/^(?:javascript:|mailto:|tel:|data:)/i.test(value)) return null;
    let url;
    try {
      url = new URL(value, location.href);
    } catch (_) {
      return null;
    }
    if (!/^https?:$/i.test(url.protocol)) return null;
    if (/(?:^|\.)guoxue\.com$/i.test(hostname)) {
      if (/^www\.guoxue\.com$/i.test(url.hostname)) url.hostname = 'guoxue.com';
      if (/(?:^|\.)guoxue\.com$/i.test(url.hostname)) url.protocol = 'http:';
    }
    url.hash = '';
    return url.href;
  }

  function isUtilityHref(href) {
    if (!href) return true;
    let url;
    try {
      url = new URL(href);
    } catch (_) {
      return true;
    }
    if (/(?:^|\/)(?:login|logout|register|signup|signin|passport|account|user|member|help|about|contact|privacy|terms|agreement|download|app|guestbook|bookcase|bookshelf)(?:\/|\.|$)/i.test(url.pathname)) {
      return true;
    }
    if (/\/beian(?:[/.?]|$)/i.test(url.pathname)) return true;
    if (/\.(?:jpe?g|png|gif|webp|svg|bmp|ico|mp3|wav|mp4|avi|mov|zip|rar|7z|apk|exe)(?:[?#]|$)/i.test(url.href)) {
      return true;
    }
    return false;
  }

  /* ---------- 页面类型 ---------- */

  function normalizedPath(pathname) {
    let path = String(pathname || '/');
    try {
      path = decodeURIComponent(path);
    } catch (_) {
      /* 保留编码不正确的路径 */
    }
    const trimmed = path.replace(/\/+$/, '');
    return trimmed || '/';
  }

  function isRootPath(pathname) {
    const path = normalizedPath(pathname);
    return path === '/' || /^\/index\.(?:html?|php|aspx?)$/i.test(path);
  }

  function isWikiHomePath(pathname, search) {
    const path = normalizedPath(pathname);
    if (path === '/') return true;
    if (/^\/wiki\/Wikisource:(?:首页|首頁|Main_Page|Main Page)$/i.test(path)) return true;
    try {
      const title = new URLSearchParams(search || '').get('title');
      if (title && /^Wikisource:(?:首页|首頁|Main_Page|Main Page)$/i.test(title)) return true;
    } catch (_) {
      /* ignore */
    }
    return false;
  }

  function guoxueKind(hostname, pathname, search) {
    const host = String(hostname || '').toLowerCase();
    if (!/(?:^|\.)guoxue\.com$/i.test(host)) return null;
    let params;
    try {
      params = new URLSearchParams(search || '');
    } catch (_) {
      params = new URLSearchParams();
    }
    const path = normalizedPath(pathname);
    if (params.has('s')) return 'search';
    if (params.has('book')) return 'book';
    if (params.has('category_name') || params.has('cat') || params.has('tag')) return 'category';
    if (/^\/365(?:\/|$)/i.test(path)) return 'list';
    if (isRootPath(path) && !search) return 'home';
    if (/^\/category\//i.test(path)) return 'category';
    return null;
  }

  function isGuoxueListPage(hostname, pathname, search) {
    return !!guoxueKind(
      hostname == null ? location.hostname : hostname,
      pathname == null ? location.pathname : pathname,
      search == null ? location.search : search
    );
  }

  function looksLikeBiquge(hostname, title) {
    const host = String(hostname || '').toLowerCase();
    const text = `${host} ${collapse(title || '')}`;
    return /biquge|bqg|biqo|xbiqg|ibiquge/i.test(text) || /笔趣阁|顶点小说/.test(text);
  }

  function isSupportedHome(hostname, pathname, search, allowAny) {
    const host = String(hostname || '').toLowerCase();
    const path = normalizedPath(pathname);
    if (/(?:^|\.)wikisource\.org$/i.test(host)) return isWikiHomePath(pathname, search);
    if (/(?:^|\.)ctext\.org$/i.test(host)) return path === '/' || path === '/zh';
    if (/(?:^|\.)shidianguji\.com$/i.test(host)) {
      return path === '/' || path === '/zh' || /^\/library(?:\/|$)/i.test(path);
    }
    if (!isRootPath(path)) return false;
    if (allowAny) return true;
    if (HOME_HOST_RULES.some((rule) => rule.test(host))) return true;
    return looksLikeBiquge(host, document.title);
  }

  function detectPage(options) {
    const opts = options || {};
    const host = String(opts.hostname || location.hostname || '').toLowerCase();
    const pathname = opts.pathname || location.pathname || '/';
    const search = opts.search || location.search || '';
    if (/(?:^|\.)guoxue\.com$/i.test(host)) {
      const kind = guoxueKind(host, pathname, search);
      return kind ? { type: 'guoxue', kind, hostname: host, pathname, search } : null;
    }
    if (isSupportedHome(host, pathname, search, !!opts.allowAny)) {
      return { type: 'home', hostname: host, pathname, search };
    }
    return null;
  }

  /* ---------- DOM 过滤 ---------- */

  function isChrome(element) {
    return !!(element && element.closest && element.closest(EXCLUDED_AREA));
  }

  function isFooterOrShell(element) {
    return !!(element && element.closest && element.closest(
      'footer, #footer, .footer, .site-footer, .moyu01-topbar, .moyu01-sidebar, .moyu01-dochead, .moyu01-statusbar, .moyu01-boss, .moyu01-generic-doc, .moyu01-fake-page, .moyu01-search-panel'
    ));
  }

  function selectPortalRoot(hostname) {
    const host = String(hostname || '').toLowerCase();
    const rules = PORTAL_ROOTS.filter((rule) => rule.test.test(host));
    for (const rule of rules) {
      for (const selector of rule.selectors) {
        const element = document.querySelector(selector);
        if (element && element.querySelector('a[href]')) return element;
      }
    }
    const fallback = ['main', '#content', '.content', '#wrapper'];
    for (const selector of fallback) {
      const element = document.querySelector(selector);
      if (element && element.querySelector('a[href]')) return element;
    }
    const body = document.body;
    return body && body.querySelector('a[href]') ? body : null;
  }

  /* ---------- 站内入口 ---------- */

  function guoxueNav() {
    return GUOXUE_NAV.map(([label, href]) => ({ label, href }));
  }

  function collectSiteNav(hostname) {
    const host = String(hostname || '').toLowerCase();
    const result = [];
    const seen = new Set();
    const siteScope = SITE_NAV_SCOPES.find((rule) => rule.test.test(host));

    function add(anchor, maxLength) {
      if (!anchor || isFooterOrShell(anchor)) return false;
      const label = linkLabel(anchor);
      if (!label || label.length > maxLength || isUtilityLabel(label)) return false;
      const href = absoluteUrl(anchor.getAttribute('href'), host);
      if (!href || !isSameSite(new URL(href), host) || isUtilityHref(href)) return false;
      if (siteScope && siteScope.allowHost && !siteScope.allowHost.test(new URL(href).hostname)) return false;
      if (seen.has(href)) return false;
      seen.add(href);
      result.push({ label, href });
      return result.length >= 10;
    }

    const scopeSelector = siteScope ? siteScope.selector : NAV_SCOPE_SELECTOR;
    for (const anchor of document.querySelectorAll(scopeSelector)) {
      if (add(anchor, 30)) break;
    }

    return result;
  }

  /* ---------- 链接提取 ---------- */

  function collectContentLinks(block, hostname, options) {
    const opts = options || {};
    const host = String(hostname || '').toLowerCase();
    const seen = opts.seen || new Set();
    const excludeHrefs = opts.excludeHrefs || new Set();
    const max = Math.max(1, Number(opts.max) || 80);
    const result = [];

    for (const anchor of block.querySelectorAll('a[href]')) {
      if (isChrome(anchor)) continue;
      if (!opts.includeHeadingLinks && anchor.closest('h1, h2, h3, h4, h5, h6')) continue;
      const label = linkLabel(anchor);
      if (!label || isUtilityLabel(label)) continue;
      const href = absoluteUrl(anchor.getAttribute('href'), host);
      if (!href || !isSameSite(new URL(href), host) || isUtilityHref(href)) continue;
      if (excludeHrefs.has(href) || seen.has(href)) continue;
      seen.add(href);
      result.push({ label, href });
      if (result.length >= max) break;
    }
    return result;
  }

  function headingCounts(root) {
    const counts = { 2: 0, 3: 0, 4: 0 };
    for (const heading of root.querySelectorAll('h2, h3, h4')) {
      if (isChrome(heading)) continue;
      if (!headingLabel(heading)) continue;
      const level = Number(heading.tagName.slice(1));
      if (counts[level] != null) counts[level] += 1;
    }
    return counts;
  }

  function headingLevelFor(root, hostname) {
    if (/(?:^|\.)qidian\.com$/i.test(String(hostname || ''))) return 0;
    if (/(^|\.)xbiquge\./i.test(String(hostname || ''))) return 0;
    const counts = headingCounts(root);
    if (counts[2] >= 2) return 2;
    if (counts[3] >= 2) return 3;
    if (counts[4] >= 2) return 4;
    if (counts[2]) return 2;
    if (counts[3]) return 3;
    if (counts[4]) return 4;
    return 0;
  }

  function collectGroupsByHeadingSelector(root, hostname, selector, seen) {
    const host = String(hostname || '').toLowerCase();
    const groups = [];
    let current = null;

    function finish() {
      if (!current || !current.links.length) {
        current = null;
        return;
      }
      groups.push({
        title: current.title,
        href: current.href || current.moreHref || null,
        links: current.links,
      });
      current = null;
    }

    for (const node of root.querySelectorAll(`${selector}, a[href]`)) {
      if (node.matches(selector)) {
        if (isChrome(node)) continue;
        finish();
        const title = node.matches('a[href]') ? linkLabel(node) : headingLabel(node);
        if (!title) continue;
        let href = null;
        const anchor = node.matches('a[href]') ? node : node.querySelector('a[href]');
        if (anchor) {
          const resolved = absoluteUrl(anchor.getAttribute('href'), host);
          if (resolved && isSameSite(new URL(resolved), host) && !isUtilityHref(resolved)) href = resolved;
        }
        current = { title, href, moreHref: null, links: [] };
        continue;
      }

      if (node.tagName === 'A') {
        if (!current) continue;
        if (isChrome(node) || node.closest(selector)) continue;
        const label = linkLabel(node);
        if (!label) continue;
        if (isMoreLabel(label)) {
          const href = absoluteUrl(node.getAttribute('href'), host);
          if (href && isSameSite(new URL(href), host) && !current.moreHref) current.moreHref = href;
          continue;
        }
        if (isUtilityLabel(label)) continue;
        const href = absoluteUrl(node.getAttribute('href'), host);
        if (!href || !isSameSite(new URL(href), host) || isUtilityHref(href) || seen.has(href)) continue;
        seen.add(href);
        current.links.push({ label, href });
        continue;
      }
    }
    finish();
    return groups;
  }

  function collectHeadingGroups(root, hostname, level, seen) {
    return collectGroupsByHeadingSelector(root, hostname, `h${level}`, seen);
  }

  function collectMoreGroups(root, hostname, seen) {
    const host = String(hostname || '').toLowerCase();
    const groups = [];
    const used = new Set();

    for (const moreAnchor of root.querySelectorAll('a[href]')) {
      if (isChrome(moreAnchor)) continue;
      const moreLabel = linkLabel(moreAnchor);
      if (!isMoreLabel(moreLabel)) continue;
      const moreHref = absoluteUrl(moreAnchor.getAttribute('href'), host);
      if (!moreHref || !isSameSite(new URL(moreHref), host)) continue;

      let node = moreAnchor.parentElement;
      let fallback = null;
      let chosen = null;
      while (node && node !== root && node !== document.body) {
        if (!isChrome(node)) {
          const anchors = Array.from(node.querySelectorAll('a[href]')).filter((anchor) => !isChrome(anchor));
          const contentAnchors = anchors.filter((anchor) => {
            const label = linkLabel(anchor);
            return label && !isMoreLabel(label) && !isUtilityLabel(label);
          });
          const moreCount = anchors.filter((anchor) => isMoreLabel(linkLabel(anchor))).length;
          if (moreCount > 1) break;
          if (contentAnchors.length >= 3) {
            if (!fallback) fallback = node;
            const sameHref = contentAnchors.find((anchor) => absoluteUrl(anchor.getAttribute('href'), host) === moreHref);
            if (sameHref) {
              chosen = node;
              break;
            }
            const titleNode = node.querySelector('h1, h2, h3, h4, .title, .module-title, .common-module__title, .list-title');
            if (titleNode && !isChrome(titleNode) && collapse(titleNode.innerText || titleNode.textContent || '')) {
              chosen = node;
              break;
            }
          }
        }
        node = node.parentElement;
      }
      const block = chosen || fallback;
      if (!block || used.has(block)) continue;
      used.add(block);

      const heading = Array.from(block.querySelectorAll('h1, h2, h3, h4')).find((item) => {
        return !isChrome(item) && headingLabel(item);
      });
      let title = heading ? headingLabel(heading) : '';
      let titleAnchor = null;
      if (!title) {
        for (const anchor of block.querySelectorAll('a[href]')) {
          if (isChrome(anchor) || anchor.closest('h1, h2, h3, h4')) continue;
          const label = linkLabel(anchor);
          if (!label || isMoreLabel(label) || isUtilityLabel(label)) continue;
          if (absoluteUrl(anchor.getAttribute('href'), host) === moreHref) {
            title = label;
            titleAnchor = anchor;
            break;
          }
        }
      }
      if (!title) {
        const titleElement = block.querySelector('.title, .module-title, .common-module__title, .list-title, .name');
        if (titleElement && !isChrome(titleElement)) {
          const text = collapse(titleElement.innerText || titleElement.textContent || '');
          if (text && text.length <= 40 && !isUtilityLabel(text)) title = text;
        }
      }
      if (!title) {
        const firstLine = textLines(block)[0] || '';
        if (firstLine && firstLine.length <= 30 && !isUtilityLabel(firstLine)) title = firstLine;
      }
      if (!title) title = '推荐资料';

      const excludeHrefs = new Set([moreHref]);
      if (titleAnchor) excludeHrefs.add(moreHref);
      const links = collectContentLinks(block, host, { seen, excludeHrefs, max: 80 });
      if (!links.length) continue;
      groups.push({ title, href: moreHref, links });
    }
    return groups;
  }

  function limitGroups(groups, maxGroups, maxLinks) {
    return groups
      .filter((group) => group && group.links && group.links.length)
      .slice(0, maxGroups)
      .map((group) => ({
        title: group.title,
        href: group.href || null,
        links: group.links.slice(0, maxLinks),
      }));
  }

  function collectGenericGroups(root, hostname, nav) {
    const seen = new Set(nav.map((item) => item.href));
    const host = String(hostname || '').toLowerCase();
    let groups = [];

    const siteHeadings = SITE_GROUP_HEADINGS.find((rule) => rule.test.test(host));
    if (siteHeadings) {
      groups = collectGroupsByHeadingSelector(root, host, siteHeadings.selector, seen);
    }
    if (!groups.length) {
      const level = headingLevelFor(root, host);
      if (level) groups = collectHeadingGroups(root, host, level, seen);
    }
    if (!groups.length) groups = collectMoreGroups(root, host, seen);

    if (groups.length) {
      const titleHrefs = new Set(groups.map((group) => group.href).filter(Boolean));
      const leftover = collectContentLinks(root, host, {
        seen,
        max: 24,
        includeHeadingLinks: true,
        excludeHrefs: titleHrefs,
      });
      if (leftover.length >= 2) groups.push({ title: '更多资料', href: null, links: leftover });
    } else {
      const flat = collectContentLinks(root, host, { seen, max: 80, includeHeadingLinks: true });
      if (flat.length) groups.push({ title: '资料索引', href: null, links: flat });
    }
    return limitGroups(groups, 14, 30);
  }

  /* ---------- 通用站点首页 ---------- */

  function todayStamp() {
    const now = new Date();
    const pad = (value) => String(value).padStart(2, '0');
    return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
  }

  function buildGenericHomeData(info) {
    const host = String(info.hostname || '').toLowerCase();
    const root = selectPortalRoot(host);
    if (!root) return null;
    const nav = collectSiteNav(host);
    if (/weread\.qq\.com$/i.test(host)) {
      const login = Array.from(document.querySelectorAll('.wr_index_page_top_section_header_action_link')).find((anchor) => {
        if (!/^登录$/i.test(linkLabel(anchor))) return false;
        const style = getComputedStyle(anchor);
        return style.display !== 'none' && style.visibility !== 'hidden' && anchor.getClientRects().length > 0;
      });
      if (login) nav.unshift({ label: '登录', click: () => login.click() });
    }
    const groups = collectGenericGroups(root, host, nav);
    if (!groups.length && !nav.length) return null;
    return {
      kicker: '研发知识库',
      heading: '资料库首页',
      meta: `内部资料索引 · 更新于 ${todayStamp()}`,
      intro: [],
      nav,
      groups,
    };
  }

  /* ---------- 国学网专用首页 / 目录 ---------- */

  function guoxueHomeInfo() {
    return {
      kicker: '研发知识库',
      heading: '资料库首页',
      meta: `内部资料索引 · 更新于 ${todayStamp()}`,
    };
  }

  function cleanGuoxueTitle() {
    return collapse(document.title || '')
      .replace(/\s*[-–—|]\s*国学网\s*$/i, '')
      .trim();
  }

  function guoxueHomeBlocks() {
    const root = document.querySelector('#wrapper');
    if (!root) return [];
    const blocks = [];
    for (const child of root.children) {
      if (!child || !child.querySelectorAll) continue;
      if (child.id === 'header' || child.id === 'footer') continue;
      if (child.matches && child.matches('header, footer, .header, .footer')) continue;
      if (child.tagName === 'TABLE') {
        for (const row of child.querySelectorAll('tr')) {
          for (const cell of row.children) {
            if (cell.querySelectorAll('a[href]').length && collapse(cell.innerText)) blocks.push(cell);
          }
        }
      } else if (child.querySelectorAll('a[href]').length) {
        blocks.push(child);
      }
    }
    return blocks;
  }

  function guoxueCategoryLink(block) {
    for (const anchor of block.querySelectorAll('a[href]')) {
      if (isChrome(anchor)) continue;
      const label = linkLabel(anchor);
      if (!label || isUtilityLabel(label)) continue;
      const href = absoluteUrl(anchor.getAttribute('href'), 'guoxue.com');
      if (!href || !isSameSite(new URL(href), 'guoxue.com')) continue;
      if (GUOXUE_CHANNEL_LABELS.has(label) || /[?&](?:category_name|cat)=/i.test(href) || /^https?:\/\/economy\.guoxue\.com\/?$/i.test(href)) {
        return { label, href, anchor };
      }
    }
    return null;
  }

  function guoxueMoreLink(block) {
    for (const anchor of block.querySelectorAll('a[href]')) {
      if (isChrome(anchor)) continue;
      const label = linkLabel(anchor);
      if (!isMoreLabel(label)) continue;
      const href = absoluteUrl(anchor.getAttribute('href'), 'guoxue.com');
      if (href && isSameSite(new URL(href), 'guoxue.com')) return { label, href, anchor };
    }
    return null;
  }

  function buildGuoxueHomeGroups(nav) {
    const groups = [];
    const navHrefs = new Set(nav.map((item) => item.href));

    for (const block of guoxueHomeBlocks()) {
      const heading = guoxueCategoryLink(block);
      const more = guoxueMoreLink(block);
      let title = heading ? heading.label : '';
      if (!title && block.querySelectorAll('a[href*="/365/"]').length) title = '每日诗词';
      if (!title) {
        const element = block.querySelector('h1, h2, h3, h4');
        if (element) title = headingLabel(element);
      }
      if (!title) title = '推荐资料';

      const excludeHrefs = new Set(navHrefs);
      if (heading) excludeHrefs.add(heading.href);
      if (more) excludeHrefs.add(more.href);
      const links = collectContentLinks(block, 'guoxue.com', {
        excludeHrefs,
        max: 50,
      });
      const filtered = title === '每日诗词' ? links.filter((item) => /\/365\//i.test(item.href)) : links;
      if (!filtered.length) continue;
      groups.push({
        title,
        href: heading ? heading.href : more ? more.href : null,
        links: filtered,
      });
    }
    return limitGroups(groups, 12, 50);
  }

  function buildGuoxueBookData(info) {
    const root = document.querySelector('#container > .entry');
    if (!root) return null;
    const titleElement = root.querySelector('.entry-front h1, h1');
    const heading = collapse(titleElement ? titleElement.textContent : '') || cleanGuoxueTitle() || '书籍资料';
    const chapterLinks = [];
    let slug = null;

    for (const anchor of root.querySelectorAll('a[href]')) {
      if (isChrome(anchor)) continue;
      const href = absoluteUrl(anchor.getAttribute('href'), 'guoxue.com');
      if (!href) continue;
      let url;
      try {
        url = new URL(href);
      } catch (_) {
        continue;
      }
      const match = url.pathname.match(CHAPTER_PATH);
      if (!match) continue;
      const chapterSlug = url.pathname.match(/^\/book\/([^/]+)\//i);
      if (!chapterSlug) continue;
      if (!slug) slug = chapterSlug[1];
      if (chapterSlug[1] !== slug) continue;
      const label = linkLabel(anchor);
      if (!label) continue;
      chapterLinks.push({ label, href });
    }

    const intro = [];
    const content = root.querySelector('.entry-content');
    if (content) {
      for (const paragraph of content.querySelectorAll('p')) {
        if (paragraph.querySelector('a[href*="/book/"]')) continue;
        const text = collapse(paragraph.innerText || paragraph.textContent || '');
        if (!text || /^内容提要$|^本书目录$/.test(text)) continue;
        intro.push(text);
        if (intro.length >= 2) break;
      }
    }

    const front = root.querySelector('.entry-front p');
    const metaParts = [];
    if (front) {
      for (const line of textLines(front)) {
        if (/整理|国学网|分类|发布时间/.test(line)) continue;
        if (!/作\s*者|成书年代/.test(line)) continue;
        metaParts.push(line.replace(/作\s*者\s*[:：]\s*/, '作者：').replace(/成书年代\s*[:：]\s*/, '成书年代：'));
      }
    }

    if (!chapterLinks.length) return null;
    return {
      kicker: '研发知识库',
      heading,
      meta: metaParts.length ? metaParts.join(' · ') : '内部资料',
      intro,
      nav: guoxueNav(),
      groups: [{ title: '章节目录', href: null, links: chapterLinks.slice(0, 400) }],
      back: { label: '资料首页', href: 'http://guoxue.com/' },
    };
  }

  function buildGuoxueListData(info) {
    const isSearch = info.kind === 'search';
    let params;
    try {
      params = new URLSearchParams(info.search || '');
    } catch (_) {
      params = new URLSearchParams();
    }
    const pageTitle = cleanGuoxueTitle();
    let heading = pageTitle || (isSearch ? '搜索结果' : '资料目录');
    if (isSearch) {
      const query = collapse(params.get('s') || '');
      heading = query ? `搜索结果：${query}` : '搜索结果';
    }
    const nav = guoxueNav();
    const seen = new Set(nav.map((item) => item.href));
    const mainBlocks = Array.from(document.querySelectorAll('#wrapper [class*="mbox"]'));
    const sideBlocks = Array.from(document.querySelectorAll('#wrapper [class*="lbox"]'));
    const groups = [];

    if (mainBlocks.length) {
      const links = [];
      for (const block of mainBlocks) {
        if (links.length >= 240) break;
        links.push(...collectContentLinks(block, 'guoxue.com', { seen, max: 240 - links.length }));
      }
      if (links.length) groups.push({ title: isSearch ? '搜索结果' : '目录', href: null, links });
    }

    if (sideBlocks.length) {
      const links = [];
      for (const block of sideBlocks) {
        if (links.length >= 40) break;
        links.push(...collectContentLinks(block, 'guoxue.com', { seen, max: 40 - links.length }));
      }
      if (links.length) {
        let sideTitle = isSearch ? '相关标签' : '快速索引';
        if (!isSearch && links.every((item) => /[?&]book=/.test(item.href))) sideTitle = '书库目录';
        else if (!isSearch && links.every((item) => /[?&](?:category_name|cat)=/.test(item.href))) sideTitle = '相关分类';
        groups.push({
          title: sideTitle,
          href: null,
          links,
        });
      }
    }

    if (!groups.length) {
      const root = document.querySelector('#wrapper') || document.querySelector('#container > .entry') || document.querySelector('.wrap');
      if (root) {
        const links = collectContentLinks(root, 'guoxue.com', { seen, max: 240 });
        if (links.length) groups.push({ title: '目录', href: null, links });
      }
    }

    return {
      kicker: '研发知识库',
      heading,
      meta: `资料目录 · 更新于 ${todayStamp()}`,
      intro: [],
      nav,
      groups,
      back: { label: '资料首页', href: 'http://guoxue.com/' },
    };
  }

  function buildGuoxueData(info) {
    if (info.kind === 'home') {
      const base = guoxueHomeInfo();
      return {
        ...base,
        intro: [],
        nav: guoxueNav(),
        groups: buildGuoxueHomeGroups(guoxueNav()),
      };
    }
    if (info.kind === 'book') {
      const data = buildGuoxueBookData(info);
      if (data) return data;
    }
    return buildGuoxueListData(info);
  }

  /* ---------- 渲染 ---------- */

  function createEl(tag, className, text) {
    const element = document.createElement(tag);
    if (className) element.className = className;
    if (text != null) element.textContent = text;
    return element;
  }

  function appendLink(parent, item, maxLength) {
    const anchor = createEl('a', 'moyu01-portal-link', truncate(item.label, maxLength));
    anchor.href = item.href;
    if (item.label.length > maxLength) anchor.title = item.label;
    parent.appendChild(anchor);
    return anchor;
  }

  function paintPortal(doc, data) {
    doc.textContent = '';
    if (doc.style) doc.style.removeProperty('font-family');
    doc.scrollTop = 0;

    const page = createEl('div', 'moyu01-portal');
    const hero = createEl('div', 'moyu01-portal-hero');
    if (data.back && data.back.href) {
      const back = createEl('a', 'moyu01-portal-back', data.back.label || '资料首页');
      back.href = data.back.href;
      hero.appendChild(back);
    }
    hero.appendChild(createEl('div', 'moyu01-portal-kicker', data.kicker || '研发知识库'));
    hero.appendChild(createEl('h1', 'moyu01-portal-title', data.heading || '资料库首页'));
    if (data.meta) hero.appendChild(createEl('div', 'moyu01-portal-meta', data.meta));
    if (data.intro && data.intro.length) {
      const intro = createEl('div', 'moyu01-portal-intro');
      for (const paragraph of data.intro) intro.appendChild(createEl('p', 'moyu01-portal-lead', paragraph));
      hero.appendChild(intro);
    }
    page.appendChild(hero);

    if (data.nav && data.nav.length) {
      const nav = createEl('section', 'moyu01-portal-nav-section');
      nav.appendChild(createEl('h2', 'moyu01-portal-section-title', '常用入口'));
      const chips = createEl('div', 'moyu01-portal-nav');
      for (const item of data.nav) {
        const chip = createEl('a', 'moyu01-portal-chip', truncate(item.label, 30));
        if (item.href) {
          chip.href = item.href;
        } else if (typeof item.click === 'function') {
          chip.href = '#';
          chip.addEventListener('click', (event) => {
            event.preventDefault();
            try {
              item.click();
            } catch (_) {
              /* ignore */
            }
          });
        }
        if (item.label.length > 30) chip.title = item.label;
        chips.appendChild(chip);
      }
      nav.appendChild(chips);
      page.appendChild(nav);
    }

    if (data.groups && data.groups.length) {
      const groups = createEl('div', 'moyu01-portal-groups');
      for (const group of data.groups) {
        const section = createEl('section', 'moyu01-portal-group');
        const head = createEl('div', 'moyu01-portal-group-head');
        const title = createEl('h2', 'moyu01-portal-group-title');
        if (group.href) {
          const titleLink = createEl('a', '', truncate(group.title || '资料', 60));
          titleLink.href = group.href;
          title.appendChild(titleLink);
        } else {
          title.textContent = truncate(group.title || '资料', 60);
        }
        head.appendChild(title);
        section.appendChild(head);

        const list = createEl('ul', 'moyu01-portal-links');
        for (const item of group.links) {
          const row = createEl('li');
          appendLink(row, item, 90);
          list.appendChild(row);
        }
        section.appendChild(list);
        groups.appendChild(section);
      }
      page.appendChild(groups);
    }

    doc.appendChild(page);
  }

  function buildPortalData(info) {
    if (info.type === 'guoxue') return buildGuoxueData(info);
    return buildGenericHomeData(info);
  }

  function render(doc, info) {
    const page = info || detectPage();
    if (!page || !doc) return false;
    const data = buildPortalData(page);
    if (!data || !data.groups) return false;
    const hasGroups = data.groups.length > 0;
    const hasNav = data.nav && data.nav.length >= 4;
    if (!hasGroups && !hasNav) return false;
    lastData = data;
    paintPortal(doc, data);
    return true;
  }

  window.__moyu01Portal = {
    detectPage,
    isGuoxueListPage,
    isSupportedHome,
    render,
    get lastData() {
      return lastData;
    },
  };
})();
