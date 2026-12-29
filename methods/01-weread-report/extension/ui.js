/*
 * 办公摸鱼一百法 #01 · 共享的「研发知识库」假文档外壳
 * 由 content.js（微信读书）与 generic.js（通用模式）共用，保证两种模式的观感一致。
 */
(() => {
  'use strict';
  if (window.__moyu01ShellHtml) return;

    const projects = [
      ['平台 BSP 适配', '张工', '联调', 86, '低', '12-30'],
      ['车载 AI Box 方案', '李工', '验证', 72, '中', '01-08'],
      ['端侧大模型适配', '王工', '开发', 64, '低', '01-15'],
      ['客户样机支持', '赵工', '交付', 91, '低', '12-28'],
      ['机器人 SDK 联调', '陈工', '测试', 58, '中', '01-10'],
      ['量产导入准备', '周工', '评审', 45, '高', '01-20'],
      ['测试用例回归', '吴工', '执行', 78, '低', '12-29'],
      ['驱动兼容性验证', '孙工', '验证', 82, '低', '12-31'],
      ['客户问题闭环', '钱工', '跟踪', 69, '中', '01-06'],
      ['版本发布准备', '郑工', '准备', 55, '低', '01-12'],
    ];

    const rows = projects
      .map(([name, owner, phase, pct, risk, due]) => {
        const riskClass = risk === '低' ? 'low' : risk === '中' ? 'mid' : 'high';
        return (
          '<tr>' +
          `<td>${name}</td>` +
          `<td>${owner}</td>` +
          `<td><span class="moyu01-phase">${phase}</span></td>` +
          `<td><div class="moyu01-progress"><i style="width:${pct}%"></i></div><span>${pct}%</span></td>` +
          `<td><span class="moyu01-risk ${riskClass}">${risk}</span></td>` +
          `<td>${due}</td>` +
          '</tr>'
        );
      })
      .join('');

    const html = `
      <div class="moyu01-topbar" id="moyu01-topbar" aria-hidden="true">
        <div class="moyu01-brand">
          <span class="moyu01-logo" aria-hidden="true"><svg viewBox="0 0 32 32"><path d="M10.5 7.5h7.2L22 11.8V23a1.5 1.5 0 0 1-1.5 1.5h-10A1.5 1.5 0 0 1 9 23V9a1.5 1.5 0 0 1 1.5-1.5z" fill="#ffffff"/><path d="M17.7 7.5V11.8H22" fill="#cfe0ff"/><rect x="12" y="15" width="8" height="1.6" rx="0.8" fill="#93b4f5"/><rect x="12" y="18.5" width="5.5" height="1.6" rx="0.8" fill="#93b4f5"/></svg></span>
          <span class="moyu01-brand-name">研发知识库</span>
        </div>
        <div class="moyu01-crumbs" id="moyu01-crumbs">
          <span>项目文档</span><i>/</i><span>2026 Q4</span><i>/</i><b>项目周报</b>
        </div>
        <div class="moyu01-search">
          <span class="moyu01-search-icon" aria-hidden="true">
            <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="7"></circle><path d="M20 20l-3.4-3.4"></path></svg>
          </span>
          <input id="moyu01-search-input" type="search" placeholder="搜索文档、项目或成员" autocomplete="off" spellcheck="false" aria-label="搜索文档">
        </div>
        <div class="moyu01-topright">
          <span class="moyu01-save"><i></i>已保存 <span data-moyu-time>--:--</span></span>
          <span class="moyu01-avatar">P</span>
          <span class="moyu01-user">项目组</span>
        </div>
      </div>

      <aside class="moyu01-sidebar" id="moyu01-sidebar" aria-hidden="true">
        <div class="moyu01-sb-head">文档空间</div>
        <div class="moyu01-nav active" data-page="weekly" role="button" tabindex="0">项目周报</div>
        <div class="moyu01-nav" data-page="review" role="button" tabindex="0">需求评审</div>
        <div class="moyu01-nav" data-page="tech" role="button" tabindex="0">技术方案</div>
        <div class="moyu01-nav" data-page="meeting" role="button" tabindex="0">会议纪要</div>
        <div class="moyu01-nav" data-page="version" role="button" tabindex="0">版本计划</div>
        <div class="moyu01-nav" data-page="issues" role="button" tabindex="0">问题跟踪</div>
        <div class="moyu01-nav" data-page="duty" role="button" tabindex="0">值班记录</div>
        <div class="moyu01-sb-sep"></div>
        <div class="moyu01-sb-head">项目空间</div>
        <div class="moyu01-nav" data-page="bsp" role="button" tabindex="0">平台 BSP</div>
        <div class="moyu01-nav" data-page="aibox" role="button" tabindex="0">车载 AI Box</div>
        <div class="moyu01-nav" data-page="robot" role="button" tabindex="0">机器人 SDK</div>
        <div class="moyu01-nav" data-page="edge" role="button" tabindex="0">端侧大模型</div>
        <div class="moyu01-sb-foot" data-page="archive" role="button" tabindex="0">归档 · 回收站</div>
      </aside>

      <div class="moyu01-dochead" id="moyu01-dochead" aria-hidden="true">
        <div class="moyu01-dochead-title"><span id="moyu01-dochead-title-text">2026 年 Q4 项目周报</span> <span class="moyu01-badge" id="moyu01-dochead-badge">进行中</span></div>
        <div class="moyu01-dochead-meta" id="moyu01-dochead-meta">项目组 · 第 52 周 · 更新于 2026-12-26 · 阅读 87</div>
      </div>

      <div class="moyu01-fake-page" id="moyu01-fake-page" aria-hidden="true"></div>

      <div class="moyu01-statusbar" id="moyu01-statusbar" aria-hidden="true">
        <span class="moyu01-status-left"><i></i>云端已保存 <span data-moyu-time>--:--</span></span>
        <span class="moyu01-status-right">字数 12,438 · 内部资料，请勿外传</span>
      </div>

      <div class="moyu01-boss" id="moyu01-boss" role="dialog" aria-label="项目进度跟踪表">
        <div class="moyu01-boss-top">
          <div class="moyu01-boss-crumb">
            <span>项目空间</span><i>/</i><span>2026 Q4</span><i>/</i><b>项目进度跟踪表</b>
          </div>
          <div class="moyu01-boss-actions">
            <span>筛选</span><span>排序</span><span>分享</span><span class="moyu01-boss-av">P</span>
          </div>
        </div>
        <div class="moyu01-boss-body">
          <div class="moyu01-boss-title">项目进度跟踪表 <span class="moyu01-boss-tag">进行中</span></div>
          <div class="moyu01-boss-sub">2026 Q4 · 项目组 · 最近更新 <span data-moyu-time>--:--</span></div>
          <div class="moyu01-boss-chips">
            <span class="on">全部 10</span><span>进行中 8</span><span>有风险 2</span><span>本周到期 4</span>
          </div>
          <table class="moyu01-table">
            <thead>
              <tr><th>项目</th><th>负责人</th><th>阶段</th><th>进度</th><th>风险</th><th>截止日期</th></tr>
            </thead>
            <tbody>${rows}</tbody>
          </table>
          <div class="moyu01-boss-foot">共 10 条记录 · 季度目标完成度 76%</div>
        </div>
      </div>
    `;

  window.__moyu01ShellHtml = html;
})();
