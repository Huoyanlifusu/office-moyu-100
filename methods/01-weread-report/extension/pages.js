/*
 * 办公摸鱼一百法 #01 · 假文档站页面
 * 左侧目录中的每个条目都有对应页面；「项目周报」回到阅读正文，其余条目显示工作文档。
 */
(() => {
  'use strict';

  const BRAND = '研发知识库';

  function table(headers, rows) {
    const head = headers.map((cell) => `<th>${cell}</th>`).join('');
    const body = rows
      .map((row) => `<tr>${row.map((cell) => `<td>${cell}</td>`).join('')}</tr>`)
      .join('');
    return `<table class="moyu01-doc-table"><thead><tr>${head}</tr></thead><tbody>${body}</tbody></table>`;
  }

  const PAGES = {
    weekly: {
      nav: 'weekly',
      tab: '项目周报',
      title: '2026 年 Q4 项目周报',
      badge: '进行中',
      meta: '项目组 · 第 52 周 · 更新于 2026-12-26 · 阅读 87',
      crumbs: ['项目文档', '2026 Q4', '项目周报'],
      reading: true,
    },

    review: {
      nav: 'review',
      tab: '需求评审',
      title: 'Q4 需求评审记录',
      badge: '评审中',
      meta: '项目组 · 更新于 2026-12-24 · 参与 6 人',
      crumbs: ['项目文档', '2026 Q4', '需求评审'],
      html: `
        <p class="moyu01-fake-lead">本次评审确认 Q4 三个方向的交付边界、验证口径和接口责任人。</p>
        <h2>评审范围</h2>
        <ul>
          <li>平台 BSP 适配：补齐外设驱动接口、兼容性矩阵与回归清单。</li>
          <li>车载 AI Box 方案：明确语音、影像与车控数据的联调边界。</li>
          <li>端侧大模型适配：确认量化版本、内存占用和验收指标。</li>
        </ul>
        <h2>待确认项</h2>
        ${table(['编号', '事项', '负责人', '状态'], [
          ['RQ-01', 'BSP 驱动接口版本冻结', '张工', '待确认'],
          ['RQ-02', 'AI Box 语音链路联调顺序', '李工', '已确认'],
          ['RQ-03', '端侧模型量化版本验收口径', '王工', '待确认'],
          ['RQ-04', '回归用例与发布窗口对齐', '陈工', '已确认'],
        ])}
        <h2>评审结论</h2>
        <p>需求拆分为两个迭代推进；接口与测试口径在 12 月 26 日前冻结，后续变更通过评审记录留痕。</p>
      `,
    },

    tech: {
      nav: 'tech',
      tab: '技术方案',
      title: '端侧大模型适配技术方案',
      badge: '评审通过',
      meta: '项目组 · 更新于 2026-12-22 · 版本 v1.2',
      crumbs: ['项目文档', '2026 Q4', '技术方案'],
      html: `
        <p class="moyu01-fake-lead">在不增加内存峰值的前提下，将端侧模型首包时延控制在 800ms 内。</p>
        <h2>方案要点</h2>
        <ul>
          <li>模型量化：采用 4bit 权重量化，保留关键层的精度校准。</li>
          <li>推理调度：按场景拆分预热与按需加载，降低首包等待。</li>
          <li>内存隔离：模型缓存与业务缓存分区管理，避免峰值叠加。</li>
          <li>回退策略：检测到内存不足时自动切换到轻量模型。</li>
        </ul>
        <h2>接口与依赖</h2>
        ${table(['模块', '依赖', '负责人', '状态'], [
          ['模型加载', '平台 BSP 内存接口', '王工', '联调中'],
          ['推理调度', '运行时线程池', '张工', '开发中'],
          ['性能统计', '埋点与日志模块', '李工', '已完成'],
        ])}
        <h2>验证计划</h2>
        <ul>
          <li>首包时延：分别验证冷启动、热启动与低电量模式。</li>
          <li>内存峰值：连续推理 30 分钟，记录 P95 占用。</li>
          <li>稳定性：覆盖断连、重试与模型加载失败场景。</li>
        </ul>
      `,
    },

    meeting: {
      nav: 'meeting',
      tab: '会议纪要',
      title: 'Q4 项目周会纪要',
      badge: '已完成',
      meta: '项目组 · 更新于 2026-12-23 · 参会 8 人',
      crumbs: ['项目文档', '2026 Q4', '会议纪要'],
      html: `
        <p class="moyu01-fake-lead">会议时间：2026-12-23 10:00–11:00 · 地点：线上会议</p>
        <h2>议题</h2>
        <ol>
          <li>各方向本周进展与下周计划。</li>
          <li>Q4 封版前的风险项与依赖项。</li>
          <li>验收环境与回归资源安排。</li>
        </ol>
        <h2>结论</h2>
        <ul>
          <li>平台 BSP 适配按当前节奏推进，兼容性矩阵在 12 月 26 日前补齐。</li>
          <li>车载 AI Box 的语音链路联调提前到本周内完成。</li>
          <li>端侧大模型适配增加一轮低内存场景验证。</li>
        </ul>
        <h2>待办</h2>
        ${table(['事项', '负责人', '截止日期', '状态'], [
          ['补齐 BSP 兼容性矩阵', '张工', '12-26', '进行中'],
          ['完成语音链路联调', '李工', '12-25', '进行中'],
          ['补充低内存验证用例', '王工', '12-27', '未开始'],
          ['准备发布评审材料', '陈工', '12-29', '未开始'],
        ])}
      `,
    },

    version: {
      nav: 'version',
      tab: '版本计划',
      title: 'Q4 版本发布计划',
      badge: '进行中',
      meta: '项目组 · 更新于 2026-12-21 · 发布窗口 12-30',
      crumbs: ['项目文档', '2026 Q4', '版本计划'],
      html: `
        <p class="moyu01-fake-lead">Q4 版本聚焦稳定性、兼容性与交付节奏，12 月 30 日前完成封版。</p>
        <h2>里程碑</h2>
        ${table(['阶段', '内容', '负责人', '日期', '状态'], [
          ['功能冻结', '完成需求与接口确认', '项目组', '12-20', '已完成'],
          ['联调验证', '各模块联调与兼容性回归', '张工', '12-26', '进行中'],
          ['发布评审', '风险项清理与上线检查', '陈工', '12-29', '未开始'],
          ['封版发布', '制品归档与版本说明', '周工', '12-30', '未开始'],
        ])}
        <h2>发布检查项</h2>
        <ul>
          <li>高优先级问题全部闭环，中优先级问题有明确处理计划。</li>
          <li>核心链路完成回归，兼容性矩阵覆盖目标环境。</li>
          <li>发布说明、回滚方案与值班安排准备完成。</li>
        </ul>
        <h2>发布窗口</h2>
        <p>计划 12 月 30 日 20:00 进入发布窗口，次日 02:00 前完成观察；如出现阻断问题，按回滚方案切回上一稳定版本。</p>
      `,
    },

    issues: {
      nav: 'issues',
      tab: '问题跟踪',
      title: '问题跟踪清单',
      badge: '跟进中',
      meta: '项目组 · 更新于 2026-12-25 · 待处理 6 项',
      crumbs: ['项目文档', '2026 Q4', '问题跟踪'],
      html: `
        <p class="moyu01-fake-lead">当前跟踪问题 6 项，其中高优先级 2 项；下面列出的为本周需要闭环的事项。</p>
        <h2>问题列表</h2>
        ${table(['编号', '问题', '负责人', '优先级', '状态'], [
          ['ISS-014', 'BSP 驱动在高并发场景偶发超时', '张工', '高', '处理中'],
          ['ISS-015', 'AI Box 语音链路重连后无输出', '李工', '高', '待验证'],
          ['ISS-016', '端侧模型首包时延波动偏大', '王工', '中', '分析中'],
          ['ISS-017', '机器人 SDK 多机协同偶发丢帧', '陈工', '中', '待复现'],
          ['ISS-018', '回归用例在低内存环境超时', '周工', '低', '已排期'],
          ['ISS-019', '发布文档缺少回滚步骤', '陈工', '低', '已补充'],
        ])}
        <h2>处理进展</h2>
        <ul>
          <li>ISS-014 已定位到驱动重试次数配置问题，修复包待验证。</li>
          <li>ISS-015 复现路径确认，正在补充断连后的状态机处理。</li>
          <li>ISS-016 与 ISS-018 合并分析，重点观察内存回收时机。</li>
        </ul>
        <h2>需要的支持</h2>
        <p>需要测试环境在 12 月 27 日前保留一台低内存样机，并补充一轮夜间稳定性回归。</p>
      `,
    },

    duty: {
      nav: 'duty',
      tab: '值班记录',
      title: '值班记录 · 第 52 周',
      badge: '本周',
      meta: '项目组 · 更新于 2026-12-25 · 值班 2 人',
      crumbs: ['项目文档', '2026 Q4', '值班记录'],
      html: `
        <p class="moyu01-fake-lead">本周值班：张工（周一至周三）、李工（周四至周五）。</p>
        <h2>值班记录</h2>
        ${table(['日期', '事项', '处理结果', '记录人'], [
          ['12-22', '确认测试环境可用性', '已恢复', '张工'],
          ['12-23', '跟进 AI Box 语音链路问题', '待验证', '李工'],
          ['12-24', '整理发布前检查清单', '已完成', '张工'],
          ['12-25', '汇总本周问题与风险', '已完成', '李工'],
        ])}
        <h2>跟进事项</h2>
        <ul>
          <li>下周值班交接时同步发布窗口安排。</li>
          <li>周末如有高优先级问题，先在项目群同步再升级处理。</li>
        </ul>
      `,
    },

    bsp: {
      nav: 'bsp',
      tab: '平台 BSP',
      title: '平台 BSP 适配 · 项目概览',
      badge: '联调中',
      meta: '负责人：张工 · 更新于 2026-12-25',
      crumbs: ['项目空间', '平台 BSP', '项目概览'],
      html: `
        <p class="moyu01-fake-lead">平台 BSP 适配负责外设驱动、系统接口与兼容性验证，当前处于联调阶段。</p>
        <h2>当前进展</h2>
        ${table(['模块', '内容', '状态', '负责人'], [
          ['驱动接口', '完成 3 类外设驱动适配', '已完成', '张工'],
          ['兼容性矩阵', '覆盖 6 组目标环境', '进行中', '周工'],
          ['回归验证', '核心链路回归 42 项', '进行中', '孙工'],
          ['问题闭环', '当前高优先级问题 1 项', '跟进中', '张工'],
        ])}
        <h2>风险与依赖</h2>
        <ul>
          <li>低内存样机排期紧张，可能影响夜间回归安排。</li>
          <li>兼容性矩阵需要测试环境在 12 月 26 日前补齐。</li>
        </ul>
        <h2>交付物</h2>
        <ul>
          <li>驱动接口说明与兼容性矩阵。</li>
          <li>核心链路回归报告与问题清单。</li>
          <li>发布前稳定性验证记录。</li>
        </ul>
      `,
    },

    aibox: {
      nav: 'aibox',
      tab: '车载 AI Box',
      title: '车载 AI Box 方案 · 项目概览',
      badge: '验证中',
      meta: '负责人：李工 · 更新于 2026-12-25',
      crumbs: ['项目空间', '车载 AI Box', '项目概览'],
      html: `
        <p class="moyu01-fake-lead">车载 AI Box 方案覆盖语音、影像与车控数据链路，目标是在 Q4 完成验证用例闭环。</p>
        <h2>当前进展</h2>
        ${table(['方向', '当前状态', '负责人', '下一步'], [
          ['语音链路', '联调完成，待回归', '李工', '补充断连重试验证'],
          ['影像链路', '联调中', '赵工', '确认帧率与内存占用'],
          ['车控数据', '接口已对齐', '陈工', '补充异常场景用例'],
        ])}
        <h2>风险与依赖</h2>
        <ul>
          <li>语音链路重连后的状态同步需要与平台侧一起确认。</li>
          <li>影像链路的资源占用依赖端侧模型的内存释放策略。</li>
        </ul>
        <h2>验证安排</h2>
        <ul>
          <li>12 月 26 日前完成语音与影像链路联调。</li>
          <li>12 月 28 日前完成一轮完整回归并汇总结果。</li>
        </ul>
      `,
    },

    robot: {
      nav: 'robot',
      tab: '机器人 SDK',
      title: '机器人 SDK 联调 · 项目概览',
      badge: '测试中',
      meta: '负责人：陈工 · 更新于 2026-12-24',
      crumbs: ['项目空间', '机器人 SDK', '项目概览'],
      html: `
        <p class="moyu01-fake-lead">机器人 SDK 联调围绕运动控制、视觉识别与多机协同三个模块展开。</p>
        <h2>当前进展</h2>
        ${table(['模块', '内容', '状态', '负责人'], [
          ['运动控制', '完成基础指令联调', '已完成', '陈工'],
          ['视觉识别', '识别链路测试中', '测试中', '孙工'],
          ['多机协同', '完成两机联调，待多机验证', '进行中', '赵工'],
        ])}
        <h2>联调计划</h2>
        <ul>
          <li>本周完成视觉识别链路的稳定性测试。</li>
          <li>下周安排多机协同场景复测，覆盖弱网与重连条件。</li>
          <li>联调结果同步到问题跟踪清单统一闭环。</li>
        </ul>
      `,
    },

    edge: {
      nav: 'edge',
      tab: '端侧大模型',
      title: '端侧大模型适配 · 项目概览',
      badge: '开发中',
      meta: '负责人：王工 · 更新于 2026-12-25',
      crumbs: ['项目空间', '端侧大模型', '项目概览'],
      html: `
        <p class="moyu01-fake-lead">端侧大模型适配聚焦模型体积、推理时延与功耗三个指标。</p>
        <h2>当前进展</h2>
        ${table(['指标', '目标', '当前结果', '状态'], [
          ['模型体积', '小于 1.2GB', '1.08GB', '达标'],
          ['首包时延', '小于 800ms', '742ms', '达标'],
          ['内存峰值', '小于 1.6GB', '1.71GB', '优化中'],
          ['连续推理', '30 分钟无异常', '已验证 20 分钟', '进行中'],
        ])}
        <h2>优化方向</h2>
        <ul>
          <li>调整缓存回收时机，降低长时推理的内存峰值。</li>
          <li>补充低内存环境下的降级路径验证。</li>
          <li>整理不同量化版本的性能对比数据。</li>
        </ul>
      `,
    },

    archive: {
      nav: 'archive',
      tab: '归档',
      title: '归档与回收站',
      badge: '只读',
      meta: '项目组 · 最近整理 2026-12-20',
      crumbs: ['项目文档', '2026 Q4', '归档'],
      html: `
        <p class="moyu01-fake-lead">项目文档与历史版本按季度归档，回收站内容保留 30 天。</p>
        <h2>归档文档</h2>
        ${table(['文档', '版本', '归档时间', '状态'], [
          ['Q3 项目周报合集', 'v1.0', '2026-09-30', '已归档'],
          ['平台 BSP 适配复盘', 'v1.1', '2026-10-12', '已归档'],
          ['历史需求评审记录', 'v1.0', '2026-11-05', '已归档'],
        ])}
        <h2>回收站</h2>
        ${table(['文档', '删除时间', '剩余保留天数', '操作人'], [
          ['旧版技术方案', '2026-12-18', '23 天', '张工'],
          ['临时会议记录', '2026-12-19', '24 天', '李工'],
        ])}
      `,
    },
  };

  let bound = false;
  let currentPage = 'weekly';

  function setActive(pageId) {
    document.querySelectorAll('#moyu01-sidebar [data-page]').forEach((node) => {
      const active = node.dataset.page === pageId;
      node.classList.toggle('active', active);
      if (active) node.setAttribute('aria-current', 'page');
      else node.removeAttribute('aria-current');
    });
  }

  function updateShell(page) {
    const crumbs = document.getElementById('moyu01-crumbs');
    if (crumbs) {
      crumbs.innerHTML = page.crumbs
        .map((item, index) => (index === page.crumbs.length - 1 ? `<b>${item}</b>` : `<span>${item}</span><i>/</i>`))
        .join('');
    }
    const title = document.getElementById('moyu01-dochead-title-text');
    if (title) title.textContent = page.title;
    const badge = document.getElementById('moyu01-dochead-badge');
    if (badge) badge.textContent = page.badge;
    const meta = document.getElementById('moyu01-dochead-meta');
    if (meta) meta.textContent = page.meta;
  }

  function show(pageId) {
    const id = PAGES[pageId] ? pageId : 'weekly';
    const page = PAGES[id];
    currentPage = id;
    setActive(page.nav || id);
    updateShell(page);

    const fake = document.getElementById('moyu01-fake-page');
    if (fake) {
      fake.innerHTML = page.html || '';
      fake.setAttribute('aria-hidden', page.reading ? 'true' : 'false');
    }
    document.documentElement.classList.toggle('moyu01-fake-view', !page.reading);

    window.__moyu01PageTitle = `${page.tab} - ${BRAND}`;
    if (document.documentElement.classList.contains('moyu01-on')) {
      document.title = window.__moyu01PageTitle;
    }
    window.dispatchEvent(new CustomEvent('moyu01:pagechange', { detail: { page: id } }));
  }

  function init() {
    const sidebar = document.getElementById('moyu01-sidebar');
    if (!sidebar) return;
    if (!bound) {
      bound = true;
      sidebar.addEventListener('click', (event) => {
        const item = event.target.closest('[data-page]');
        if (!item) return;
        event.preventDefault();
        event.stopPropagation();
        show(item.dataset.page);
      });
      sidebar.addEventListener('keydown', (event) => {
        if (event.key !== 'Enter' && event.key !== ' ') return;
        const item = event.target.closest('[data-page]');
        if (!item) return;
        event.preventDefault();
        event.stopPropagation();
        show(item.dataset.page);
      });
      setActive('weekly');
      window.__moyu01PageTitle = window.__moyu01PageTitle || `${PAGES.weekly.tab} - ${BRAND}`;
    }
  }

  window.__moyu01Pages = {
    init,
    show,
    get current() {
      return currentPage;
    },
  };
})();
