# 方法 01 · 微信读书 → 项目周报

> 给微信读书网页版套上一层「研发知识库」外壳：版心收窄成宽页边距，字号缩成小字，再配上文档站顶栏与项目周报标题；既能保留阅读的流畅感，也能让屏幕从远处看起来像一份项目周报。

> 同一套扩展附带**通用模式**：打开任意史书或小说的章节页，扩展会自动套用同一套外壳；已适配站点的首页会显示成可点击的资料库首页。按 `Alt+M` 可以关闭，并把该站点记入关闭列表。

## 效果

| 微信读书 · 伪装前 | 微信读书 · 伪装后 |
| --- | --- |
| ![before](../../docs/preview-before.png) | ![after](../../docs/preview-report.png) |

通用模式（任意史书 / 小说网站）：

![generic](../../docs/preview-generic.png)

深色模式：

![dark](../../docs/preview-dark.png)

老板屏（`Alt+Q`）：

![boss](../../docs/preview-boss.png)

## 它做了什么

| 能力 | 做法 |
| --- | --- |
| **文档站外壳** | 顶栏、左侧目录、周报标题、底部状态栏，由 `ui.js` 统一生成 |
| **窄版心 → 宽页边距** | 微信读书调整 `.readerChapterContent` 宽度并派发 `resize`；通用模式直接设置正文区宽度 |
| **小字号** | 微信读书由 `page-hook.js` 缩小 canvas 绘制字号；通用模式按 `fontScale` 设置正文 DOM 字号 |
| **收起阅读痕迹** | 微信读书的顶栏、目录、翻页栏与 AI 面板由 `disguise.css` 收纳 |
| **通用模式** | `generic.js` 从常见正文容器抓取文字，按行转成段落并放进文档外壳 |
| **首页伪装** | 已适配站点和微信读书首页由 `portal.js` 换成资料库首页，只保留站内真实链接，不读取原站页头、页脚和备案信息；国学网书库 / 分类 / 书籍 / 搜索页也同步伪装 |
| **老板屏** | `Alt+Q` 切到「项目进度跟踪表」，再按一次返回 |
| **左侧目录** | 目录项真实可点：需求评审、技术方案、会议纪要、版本计划、问题跟踪、值班记录与四个项目空间各有独立假文档页面；点「项目周报」回到阅读正文，标题、面包屑和侧栏高亮同步切换 |
| **续读缓存** | 微信读书记录上次章节地址；通用模式按书保存上次章节和滚动位置；书页/目录页右下角显示「继续上次阅读」按钮 |
| **登录界面** | 微信读书的登录弹窗改成「研发知识库 · 统一身份认证」；保留微信二维码、关闭按钮与原有登录流程，不绕过登录 |
| **浏览器标签页** | 标题改为「项目周报 - 研发知识库」，favicon 与顶栏 logo 使用同款蓝色文档图标；关闭伪装时恢复原站点标题和图标 |
| **主题与亮度** | 弹窗提供浅色 / 深色主题与 70%–130% 亮度滑杆 |

## 适用站点

通用模式按「正文容器」识别章节内容：先匹配常见小说 / 史书站的容器，命中后就地重排；站点结构特殊时，脚本会退到「页面里文字最多的块」继续识别。章节页的标题包含「第 X 章」「卷」等字样，或者 URL 包含 `/chapter/`、`/read/`、`/reader/`、`/book-read/`、`chapterid=` 等结构时，页面加载后会自动进入伪装；前端渲染的页面会在加载后继续重试识别。

首页则走 `portal.js`：识别到已适配站点或微信读书首页后，把首页内容整理成「研发知识库 / 资料库首页」，保留站内栏目、书籍、文章的真实链接，去掉原站页头、页脚、ICP 备案和广告外壳。微信读书首页会保留一个「登录」入口，原有扫码登录弹窗继续使用；国学网的首页、书库、分类、书籍和搜索结果页使用同一套目录模板；国学网的文章页和章节页仍走正文伪装。站点安全检查页（例如 Cloudflare / Turnstile 验证）保持原样，验证通过后刷新即可自动识别。

| 站点 / 类型 | 正文容器 | 适配情况 |
| --- | --- | --- |
| 微信读书 | canvas（原生适配） | 已验证 |
| 纵横小说（read.zongheng.com） | `.content` | 已核对章节页 |
| 维基文库（zh.wikisource.org） | `#content`、`.mw-parser-output` | 已核对章节页 |
| 中国哲学书电子化计划（ctext.org） | `#content` | 已核对章节页 |
| 笔趣阁系站点 | `#content`、`#chaptercontent` | 常见容器已内置 |
| 起点中文网 | `.read-content`、`.j_readContent` | 已核对章节页 |
| 晋江文学城 | `#paragraph_comment_content`、`#novelbody` | 已核对章节页 |
| QQ 阅读 | `.chapter-content` | 已核对章节页 |
| 17K 小说网 | `#readContent`、`.content` | 常见容器已内置 |
| SF 轻小说（菠萝包） | PC：`#ChapterBody` / `.article-content`；手机：`.read-content` | 已核对 PC 与手机章节页 |
| 番茄小说 | `.muye-reader-content` | 已核对章节页（沿用站点字体） |
| 古诗文网 / 古文岛 | `.left`（可见的诗文、译文、注释、背景等段落） | 已核对诗文、名句与古籍章节页 |
| 国学网 | `#container > .entry`（清理 `.fw` 水印与尾部导航/版权） | 已核对章节页；请用 `guoxue.com` |
| 识典古籍 | `article.chapter-reader` | 已核对章节页；书页支持续读 |
| 太极书馆（8bei8.com） | `div.zhengwen` | 站点当前整站 410；按 2026 年 8 月历史快照适配，暂无法在线验证 |
| 一般文章页 | `article`、`main`、文字最多的块 | 通用兜底 |

「已核对章节页」表示已对照该站公开章节页的结构与容器；「常见容器已内置」表示对应选择器已写进 `generic.js`，站点改版时按下面的方法补一条即可。

首页伪装目前覆盖上表中的全部站点（含微信读书首页）：纵横、维基文库、ctext、起点、晋江、QQ 阅读、17K、SF 轻小说（PC / 手机）、番茄、古诗文网 / 古文岛、国学网、识典古籍、太极书馆、微信读书以及可识别的笔趣阁系站点。ctext 的 Turnstile 验证页、国学网的 `www` 滑块页保持原样；识典古籍首页需要站点自身的脚本加载出内容后才会生成资料索引，太极书馆则要等站点恢复访问。微信读书首页会保留「登录」入口，阅读器仍使用独立的阅读伪装与扫码登录流程。

SF 轻小说与菠萝包轻小说是同一家；PC 端 `book.sfacg.com` 和手机端 `m.sfacg.com` 的章节页、书页续读都已支持，PC 端按 `/Novel/<书号>/...` 归属到同一本书。

古诗文网已经启用「古文岛」新域名 `guwendao.net`，旧域名 `gushiwen.cn` 会跳转过去；扩展同时识别两者。诗文页、名句页与古籍章节页按 `.left` 内可见段落提取；古籍书页支持续读。国学网请优先打开 `http://guoxue.com`（不要带 `www`），`www.guoxue.com` 会触发阿里云滑块；Chrome / Edge 的 HTTPS-First（「始终使用安全连接」）还会把国学网自动升级到失效的 HTTPS，需要关闭这个设置后再访问。识典古籍按书籍 ID 保存章节进度。

太极书馆当前整站 HTTP 返回 410，HTTPS 端口也无法完成 TLS 握手，多个境外节点复核一致；扩展已按 2026 年 8 月的历史快照补上 `div.zhengwen` 正文与 `/book/<slug>_<页号>.html` 分页识别，但站点恢复前无法做在线回归验证。

### 试用页面

下面这些章节页可直接用来验证通用模式；打开后会自动识别，`Alt+M` 可以关闭。

| 站点 | 章节页 | 预期命中的容器 |
| --- | --- | --- |
| 纵横小说 | <https://read.zongheng.com/chapter/1670725/111840943.html> | `.content` |
| 晋江文学城 | <https://www.jjwxc.net/onebook.php?novelid=9512527&chapterid=1> | `#paragraph_comment_content` |
| QQ 阅读 | <https://book.qq.com/book-read/27326003/1> | `.chapter-content` |
| 维基文库（史书） | <https://zh.wikisource.org/wiki/史記/卷007> | `#content`、`.mw-parser-output` |
| 中国哲学书电子化计划（史书） | <https://ctext.org/shiji/xiang-yu-ben-ji/zh> | `#content` |
| 番茄小说 | <https://fanqienovel.com/reader/7516118858063675929> | `.muye-reader-content` |
| 起点中文网 | <https://read.qidian.com/chapter/15cBisHRfyMvLUkaWbCIdw2/vqCcaN7IUppp4rPq4Fd4KQ2/> | `.read-content` |
| SF 轻小说（菠萝包）PC | <https://book.sfacg.com/Novel/785982/1052984/10087828/> | `#ChapterBody` |
| 古诗文网 / 古文岛（诗文） | <https://so.gushiwen.cn/shiwenv_3e6f87654d3b.aspx> | `.left` |
| 古诗文网 / 古文岛（古籍） | <https://www.guwendao.net/guwen/bookv_79b2839729c0.aspx> | `.left` |
| 国学网 | <http://guoxue.com/book/shiji/0089.htm> | `#container > .entry` |
| 识典古籍 | <https://www.shidianguji.com/zh/book/SK0541/chapter/1m0wgra7xmbd5> | `article.chapter-reader` |

番茄小说使用站点自定义字体，通用模式会沿用正文容器字体；起点使用 `.read-content`。前端渲染页面会在加载后继续重试识别，欢迎把实际效果反馈回来。

### 首页试用

下面这些已适配首页可以直接打开，查看「资料库首页」和可点击的站内栏目：

| 站点 | 首页 |
| --- | --- |
| 国学网 | <http://guoxue.com/> |
| 古诗文网 / 古文岛 | <https://www.guwendao.net/> |
| 纵横小说 | <https://www.zongheng.com/> |
| 起点中文网 | <https://www.qidian.com/> |
| 晋江文学城 | <https://www.jjwxc.net/> |
| QQ 阅读 | <https://book.qq.com/> |
| SF 轻小说（PC / 手机） | <https://book.sfacg.com/> / <https://m.sfacg.com/> |
| 维基文库 | <https://zh.wikisource.org/wiki/Wikisource:首页> |
| 识典古籍书库 | <https://www.shidianguji.com/library> |
| 微信读书 | <https://weread.qq.com/> |

识典古籍首页和书库依赖站点自身的脚本加载内容；如果页面仍处于验证或空白状态，扩展会等站点内容出现后再套用资料索引。

### 搜索栏

- **微信读书阅读器**：顶栏搜索框输入书名回车，结果直接显示在当前伪装页面里，点击进入阅读；`Esc` 关闭。
- **通用模式**：顶栏搜索框输入书名回车，在新标签打开当前站点的搜索页。纵横、晋江、起点、QQ 阅读、番茄、SF 轻小说（菠萝包）、维基文库、ctext、国学网使用各自的搜索入口；其他站点优先复用页面自带的搜索表单，找不到时用 Bing 站内搜索。古文岛的站内搜索当前需要登录；识典古籍章节页没有搜索表单，会走 Bing 站内搜索；微信读书首页没有独立搜索页，也会走 Bing 站内搜索。
- **首页 / 目录 / 搜索页**：已适配站点首页会自动变成资料库索引；国学网的书库、分类、书籍和搜索结果页也使用同一个目录模板。其余站点的目录页、详情页和搜索页仍保持原站，方便查看简介和点选章节。

仍按原站展示的目录页、详情页和搜索页包括：晋江目录页，QQ 阅读目录页和详情页，起点书籍页，纵横目录页，SF 轻小说目录页，番茄搜索结果页，晋江、纵横、QQ 阅读搜索页，古文岛目录页与古籍书页，识典古籍书籍页。它们不会被通用模式的正文或首页逻辑覆盖。

### 续读缓存

- **微信读书**：阅读时自动记录当前章节地址；下次打开微信读书首页、书城或书籍详情页时，右下角出现「继续上次阅读」按钮，点击回到上次章节。章内具体页码由微信读书自己的进度同步负责，扩展的本地缓存作为章节级补充。
- **通用模式**：在纵横、晋江、QQ 阅读、起点、SF 轻小说（菠萝包）、古文岛古籍、国学网、识典古籍等站点按书保存上次章节和正文滚动位置；书的目录页或详情页显示同一个按钮；重新打开同一章节时自动恢复上次滚动位置。
- 按钮可以点 `×` 关闭；数据只写浏览器本地 `chrome.storage.local`，保存阅读地址、标题和滚动位置，不保存正文，也不上传。
- 微信读书自带的账号同步进度继续生效；这个缓存不会修改站点原有进度。

### 登录界面

- 首页 / 书城的快捷登录遮罩，以及阅读器内的 `wr_dialog → login_dialog_container` 登录弹窗，都会重排成「研发知识库 · 统一身份认证」页面：顶部仍是文档站导航，中间是登录标题和扫码卡片；
- 弹窗内的「微信读书」字样会替换成「研发知识库」；二维码、扫码登录轮询、关闭按钮和登录成功后的跳转都保持原样；
- 阅读器登录卡片直接展示站点生成的静态二维码（仍走 `/web/login/getuid` + `/web/login/getinfo` 轮询），不依赖微信 iframe，避免 iframe 渲染成黑底时把二维码和文案盖住；
- 阅读器顶栏右侧会保留一个可点击的「登录」入口；带 `#login` 的阅读页会自动拉起登录弹窗。首页登录时标签页标题改为「登录 - 研发知识库」，阅读页则沿用阅读伪装的标题和图标；
- 登录页固定使用浅色，确保微信二维码保持可识别；阅读页的深色主题仍照常生效；
- 登录界面伪装只改外观，不会跳过或绕过微信读书登录；关闭总开关后显示原登录界面。

### 给新站点补一条选择器

1. 打开该站的章节页，按 `F12` 选中正文；
2. 记下正文区域的 `id` 或 `class`（例如 `#content`、`.novelbody`）；
3. 把它加到 `generic.js` 顶部的 `CANDIDATE_SELECTORS`；
4. 到 `chrome://extensions` 刷新扩展，回到章节页按 `Alt+M`；
5. 该站点写入 `genericSites`，之后再打开章节页会自动套用。
6. 如果还想让该站点首页也变成资料库，在 `portal.js` 的 `HOME_HOST_RULES` 加站点域名，在 `PORTAL_ROOTS` 指定首页内容容器；栏目标题不规则的站点再补一条 `SITE_GROUP_HEADINGS`；
7. 首页不在根路径时（例如维基文库的 `Wikisource:首页`），还需要在 `portal.js` 的 `isSupportedHome` 里补上路径判断。

## 原理

微信读书网页版的正文画在 `<canvas>` 上，字号缩放由 `page-hook.js` 完成：

- `manifest.json` 用 `"world": "MAIN"` 把 `page-hook.js` 放进页面主环境；
- `page-hook.js` 在 `fillText` / `strokeText` 执行前按比例缩小 `ctx.font`，绘制完成后恢复原值；
- 排版与分页按原字号计算，视觉字号变小，行尾留白略大，观感接近小字号文档；
- 版心宽度交给 `.readerChapterContent`，配合 `window.dispatchEvent(new Event('resize'))` 触发阅读器重新分页；
- 外壳、老板屏和快捷键集中在 `content.js` 与 `ui.js`，样式集中在 `disguise.css`。
- 微信读书的登录弹窗由 `login.js` 监听，`login.css` 只作用于登录遮罩；二维码与登录事件仍由原页面处理。

通用模式的处理流程：

- `generic.js` 按 `CANDIDATE_SELECTORS` 查找正文容器，优先内部正文，跳过 header / nav / aside / footer；
- 正文按行拆成段落，渲染进 `.moyu01-generic-doc`；
- 站点原内容通过 `visibility` 收起，文档外壳与正文区占用整个视口；
- 页面里的「上一章」「下一章」等链接会保留在正文末尾，阅读节奏与原站一致。
- 首页 / 目录页由 `portal.js` 从原站 DOM 提取真实链接，再按站点栏目选择器分组渲染为「资料库首页」；原站页头、页脚、ICP 备案与脚本不会复制进资料库；
- 国学网的书库、分类、书籍、搜索页使用同一套目录模板，并会把 `www.guoxue.com` 链接改写成 `guoxue.com`，避免跳到滑块验证页；书籍页仍保留续读按钮。

## 安装

1. 打开 `chrome://extensions`（Edge 对应 `edge://extensions`）；
2. 打开右上角「开发者模式」；
3. 点「加载已解压的扩展程序」，选择 `methods/01-weread-report/extension/`；
4. 打开微信读书网页版阅读页（`https://weread.qq.com/web/reader/...`），打开任意一本书。

适用 Chrome / Edge 111 及以上版本；`content_scripts.world: "MAIN"` 用到新版 Chromium 的能力。

通用模式通过 `content_scripts` 覆盖 `http://*/*` 与 `https://*/*`；安装时 Chrome 会提示读取和更改网站数据，实际作用范围由 `Alt+M` 选定的站点决定。

## 使用

### 微信读书模式

| 操作 | 效果 |
| --- | --- |
| 打开首页 | 自动显示资料库首页；保留「登录」入口，点击后仍是原有的扫码登录弹窗 |
| 打开阅读页 | 自动启用伪装 |
| `Alt+M` | 开关伪装；关闭后页面恢复原样 |
| `Alt+Q` | 老板屏：项目进度跟踪表，再按一次关闭 |
| `Esc` | 关闭老板屏 |
| 扩展图标 | 打开设置面板 |

### 通用模式（任意史书 / 小说网站）

1. 打开目标章节页，扩展按标题与 URL 自动识别阅读页，套用同一份文档外壳；
2. 打开已适配站点的首页，扩展会改用资料库首页，保留真实站内链接；
3. 按 `Alt+M` 关闭伪装，站点记入 `genericDisabled`，之后打开不再自动套用；
4. 再按 `Alt+M` 开启伪装，站点记入 `genericSites`，之后自动套用；
5. 站点结构特殊时，把正文容器选择器补进 `generic.js` 的 `CANDIDATE_SELECTORS` 即可适配。

通用模式覆盖 `http/https` 页面并接收 `Alt+M` 指令，按站点启用；书籍内容全程留在浏览器本地。

### 设置项

| 项 | 默认 | 说明 |
| --- | --- | --- |
| 伪装模式 | 开 | 总开关 |
| 版心宽度 | 760 px | 数值越小，两侧留白越宽（页边距越宽） |
| 字号缩放 | 88% | 相对微信读书当前字号再缩放，范围 70%–105% |
| 页面亮度 | 100% | 正文区亮度，范围 70%–130% |
| 页面主题 | 浅色 | 浅色 / 深色自由切换，外壳、正文、老板屏一起生效 |
| 显示文档外壳 | 开 | 顶栏 / 侧栏 / 周报标题 / 状态栏 |
| 失焦自动老板屏 | 关 | 窗口失去焦点时自动显示老板屏 |

### 微信读书自身的设置建议

在阅读器里打开 `Aa`：

- 主题选**浅色**，与文档站的配色保持一致；
- 字号选默认或「小」，扩展会在当前字号基础上再缩 88%；
- 页面宽度由扩展接管，保持默认即可；
- 翻页方式沿用微信读书默认。

## 关于 Chrome 的「强制暗黑网页」

Chrome 的 `chrome://flags/#enable-force-dark` 会把网页统一反成深色。扩展在启用伪装时会临时声明 `color-scheme: only light`，让当前页面保持浅色；关闭伪装时恢复原状态。全局观感仍偏暗时，把该 flag 设为 Disabled 即可。

## 限制与适配

- 微信读书改版时，更新 `disguise.css` 与 `content.js` 里的选择器即可适配；
- 通用模式依赖正文容器启发式，站点结构特殊时，在 `generic.js` 的 `CANDIDATE_SELECTORS` 或站点专用 `SITE_CONTENT_SELECTORS` 里补一条选择器即可；首页 / 目录页依赖 `portal.js` 的站点识别与栏目分组，站点改版时同步更新 `HOME_HOST_RULES`、`PORTAL_ROOTS` 与 `SITE_GROUP_HEADINGS`；
- 首页伪装覆盖已适配站点和微信读书首页；除国学网外，其他站点的目录、书籍详情和搜索页仍保持原站，方便点选章节；
- ctext 的 Turnstile 验证页和国学网的 `www` 滑块页保持原样；识典古籍首页 / 书库需要站点自身的脚本加载出内容后才会生成资料索引；
- canvas 字号在绘制阶段缩小，排版按原字号，行尾留白会略大，属于预期观感；
- 书里的大幅插画与特殊排版会削弱文档感；
- 老板屏里的项目名、进度、日期均为演示数据；
- 登录界面伪装依赖微信读书 `.wr_login_modal_*`、`.login_dialog_*` 和 `.wr_mask` 这几组类名；站点改版时需要同步更新 `login.js` 与 `login.css`。它只改外观，不会跳过登录；
- 古诗文网 / 古文岛的站内搜索目前需要登录；国学网请用 `guoxue.com`（不带 `www`），并在 Chrome / Edge 关闭 HTTPS-First 自动升级，否则国学网会被浏览器升级到失效的 HTTPS；
- 扩展适配 Chrome / Edge 111 及以上版本，其他浏览器按各自的扩展规范移植。

## 本地演示 / 复现截图

安装扩展前，可以直接打开本地模拟页查看效果：

```bash
# 根目录
python3 -m http.server 8000
# 微信读书模拟页
http://localhost:8000/methods/01-weread-report/demo/weread-mock.html
# 通用模式模拟页（自动按一次 Alt+M）
http://localhost:8000/methods/01-weread-report/demo/novel-mock.html
```

- 微信读书模拟页支持 `?moyu=off`、`?boss=1`、`?theme=dark`、`?brightness=110`；
- 重拍截图：`bash demo/screenshot.sh`（需要本机安装 Chrome）；
- 模拟页正文取自公有领域的《史记·项羽本纪》节选，仅作演示。

## 目录

```text
01-weread-report/
├── README.md
├── extension/
│   ├── manifest.json
│   ├── ui.js            # 共享的文档外壳（顶栏 / 侧栏 / 老板屏）
│   ├── content.js       # 微信读书模式
│   ├── page-hook.js     # MAIN world：缩小 canvas 字号
│   ├── pages.js         # 假文档站页面与左侧目录切换
│   ├── weread-resume.js # 微信读书书页续读按钮
│   ├── login.js         # 微信读书登录界面伪装
│   ├── login.css        # 登录遮罩与认证卡片样式
│   ├── generic.js       # 通用模式
│   ├── portal.js        # 通用模式首页 / 目录页索引
│   ├── resume.js        # 公共续读按钮
│   ├── disguise.css     # 文档外壳样式
│   ├── generic.css      # 通用模式正文样式
│   ├── portal.css       # 资料库首页样式
│   ├── resume.css       # 续读按钮样式
│   └── popup.*          # 设置面板
└── demo/
    ├── weread-mock.html # 微信读书模拟页
    ├── novel-mock.html  # 通用模式模拟页
    ├── mock.css / mock.js / novel-mock.css
    └── screenshot.sh    # 重拍 README 截图
```
