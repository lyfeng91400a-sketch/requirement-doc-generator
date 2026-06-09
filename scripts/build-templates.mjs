#!/usr/bin/env node
/**
 * 从 doc-types 配置生成各类型 HTML 模板。
 * 运行：node scripts/build-templates.mjs
 */
import { writeFileSync, mkdirSync, readFileSync } from 'fs';
import { dirname, join } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = join(__dirname, '..');
const OUT = join(ROOT, 'templates');

const DEFAULT_GRADIENT = 'linear-gradient(to right bottom, #7dd3fc, #38bdf8, #0ea5e9, #0284c7, #0369a1)';

const DOC_TYPES = [
  {
    id: 'requirement-confirm',
    file: 'requirement-confirm.template.html',
    titleSuffix: '需求确认',
    barLabel: '需求确认与讨论阶段',
    backLabel: '返回需求确认书',
    demo: 'required',
    chapters: [
      { n: 1, title: '项目概述' },
      { n: 2, title: '需求范围与功能规划' },
      { n: 3, title: '界面交互与体验要求' },
      { n: 4, title: '原型演示与确认事项', demo: true },
    ],
  },
  {
    id: 'business-proposal',
    file: 'business-proposal.template.html',
    titleSuffix: '方案建议书',
    barLabel: '方案建议与讨论',
    backLabel: '返回方案建议书',
    demo: 'optional',
    chapters: [
      { n: 1, title: '方案概述' },
      { n: 2, title: '需求理解与现状分析' },
      { n: 3, title: '解决方案' },
      { n: 4, title: '实施与服务保障' },
      { n: 5, title: '公司优势与成功案例' },
    ],
    appendix: { title: '商务说明' },
  },
  {
    id: 'bid-response',
    file: 'bid-response.template.html',
    titleSuffix: '投标技术方案',
    barLabel: '投标方案编制',
    backLabel: '返回投标方案',
    demo: 'optional',
    chapters: [
      { n: 1, title: '项目理解与建设目标' },
      { n: 2, title: '总体设计方案' },
      { n: 3, title: '功能与性能响应' },
      { n: 4, title: '实施方案与进度' },
      { n: 5, title: '项目组织与保障' },
      { n: 6, title: '公司资质与业绩' },
    ],
  },
  {
    id: 'prd',
    file: 'prd.template.html',
    titleSuffix: '产品需求说明书',
    barLabel: '产品需求文档',
    backLabel: '返回需求说明书',
    demo: 'optional',
    chapters: [
      { n: 1, title: '文档说明' },
      { n: 2, title: '产品概述' },
      { n: 3, title: '需求分析' },
      { n: 4, title: '功能需求详述' },
      { n: 5, title: '非功能需求' },
      { n: 6, title: '验收标准' },
    ],
  },
  {
    id: 'tech-proposal',
    file: 'tech-proposal.template.html',
    titleSuffix: '技术方案书',
    barLabel: '技术方案编制',
    backLabel: '返回技术方案',
    demo: 'optional',
    chapters: [
      { n: 1, title: '概述' },
      { n: 2, title: '需求分析' },
      { n: 3, title: '总体架构设计' },
      { n: 4, title: '详细设计方案' },
      { n: 5, title: '实施与运维方案' },
      { n: 6, title: '风险与效益分析' },
    ],
  },
  {
    id: 'project-charter',
    file: 'project-charter.template.html',
    titleSuffix: '项目立项书',
    barLabel: '项目立项材料',
    backLabel: '返回立项书',
    demo: 'none',
    chapters: [
      { n: 1, title: '项目概况' },
      { n: 2, title: '建设背景与必要性' },
      { n: 3, title: '建设内容与规模' },
      { n: 4, title: '实施方案' },
      { n: 5, title: '投资估算与资金筹措' },
      { n: 6, title: '风险分析与结论' },
    ],
  },
  {
    id: 'project-report',
    file: 'project-report.template.html',
    titleSuffix: '项目阶段汇报',
    barLabel: '项目阶段汇报',
    backLabel: '返回汇报材料',
    demo: 'none',
    chapters: [
      { n: 1, title: '项目概况' },
      { n: 2, title: '本期工作完成情况' },
      { n: 3, title: '下期工作计划' },
      { n: 4, title: '风险与问题' },
      { n: 5, title: '数据与指标' },
    ],
  },
  {
    id: 'sow',
    file: 'sow.template.html',
    titleSuffix: '工作说明书',
    barLabel: '工作说明书（SOW）',
    backLabel: '返回工作说明书',
    demo: 'none',
    chapters: [
      { n: 1, title: '项目概述' },
      { n: 2, title: '工作范围' },
      { n: 3, title: '交付物与验收标准' },
      { n: 4, title: '时间计划与里程碑' },
      { n: 5, title: '角色与职责' },
      { n: 6, title: '变更与商务条款' },
    ],
  },
  {
    id: 'acceptance',
    file: 'acceptance.template.html',
    titleSuffix: '项目验收报告',
    barLabel: '项目验收材料',
    backLabel: '返回验收报告',
    demo: 'required',
    chapters: [
      { n: 1, title: '项目基本信息' },
      { n: 2, title: '交付物清单' },
      { n: 3, title: '测试与试运行情况' },
      { n: 4, title: '功能确认与符合性', demo: true },
      { n: 5, title: '验收结论' },
    ],
  },
];

function chapterBlock(ch, doc) {
  const ph = ch.demo ? `{{sections.${ch.n}}}` : `{{sections.${ch.n}}}`;
  const demoBlock = ch.demo ? renderDemoInChapter(ch.n) : '';
  return `
                <div class="html2pdf__page-break"></div>
                <section class="pdf-section" data-chapter="${ch.n}">
                    <div class="chapter-heading">
                        <span class="chapter-num">${ch.n}.</span>
                        <h2 class="chapter-title">${ch.title}</h2>
                    </div>
                    ${ph}
                    ${demoBlock}
                </section>`;
}

function renderDemoInChapter(chapterNum) {
  return `
                    <div class="demo-block mt-8">
                        <p class="text-slate-600 mb-4 text-lg text-justify">
                            {{sections.demo_intro}}
                            <a href="{{demo.url}}" target="_blank" rel="noopener noreferrer" class="text-sky-600 underline font-medium hover:text-sky-800">直接访问演示链接</a>
                            进行体验。
                        </p>
                        <div class="bg-sky-50 border border-sky-200 text-sky-800 px-5 py-4 rounded-md mb-8 flex items-start gap-3 shadow-sm">
                            <svg class="h-6 w-6 text-sky-500 shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                            <div class="text-[15px] leading-relaxed">{{sections.demo_hint}}</div>
                        </div>
                        <p class="text-slate-500 mb-6 text-center tracking-[0.4em] text-sm uppercase font-bold">— D E M O 演 示 （Web 版） —</p>
                        <div class="flex justify-center screen-only">
                            <div class="demo-web-container">
                                <div class="demo-web-header">
                                    <div class="demo-web-controls"><span></span><span></span><span></span></div>
                                    <div class="demo-web-title">{{demo.label}} - Demo演示</div>
                                </div>
                                <iframe id="inline-demo-iframe" class="demo-iframe" loading="lazy" src="about:blank" data-src="{{demo.url}}" title="{{demo.label}}演示"></iframe>
                            </div>
                        </div>
                        <div id="pdf-demo-static" class="hidden pdf-only-demo">
                            <div class="flex justify-center">
                                <div class="demo-web-container" style="height:auto;">
                                    <div class="demo-web-header">
                                        <div class="demo-web-controls"><span></span><span></span><span></span></div>
                                        <div class="demo-web-title">{{demo.label}} - Demo演示（静态预览）</div>
                                    </div>
                                    <a href="{{demo.url}}" class="pdf-demo-link block">
                                        <img src="demo-screenshot.png" alt="演示截图" crossorigin="anonymous" class="w-full block">
                                    </a>
                                </div>
                            </div>
                            <p class="text-center mt-4 text-sm text-slate-600">
                                点击上图或下方链接，访问在线交互演示：<br>
                                <a href="{{demo.url}}" class="text-sky-600 underline break-all">{{demo.url}}</a>
                            </p>
                        </div>
                        <p class="text-center mt-4 text-sm text-slate-500 screen-only">
                            若 Demo 无法加载（503），请
                            <a href="{{demo.url}}" target="_blank" rel="noopener noreferrer" class="text-sky-600 underline font-medium">新窗口打开</a>
                            或
                            <button type="button" onclick="document.getElementById('inline-demo-iframe').src = document.getElementById('inline-demo-iframe').dataset.src + '?t=' + Date.now()" class="text-sky-600 underline font-medium">重新加载</button>
                        </p>
                    </div>`;
}

function optionalDemoComment(doc) {
  if (doc.demo !== 'optional') return '';
  return `
                <!-- modules.demo=true 时：在合适章节末插入 templates/partials/demo-section.html -->
                {{sections.demo_optional}}`;
}

function appendixBlock(doc) {
  if (!doc.appendix) return '';
  return `
                <div class="html2pdf__page-break"></div>
                <section class="pdf-section pdf-section-appendix" data-chapter="appendix">
                    <div class="chapter-heading">
                        <span class="chapter-num">附录</span>
                        <h2 class="chapter-title">${doc.appendix.title}</h2>
                    </div>
                    {{sections.appendix}}
                </section>`;
}

function buildTemplate(doc) {
  const hasDemo = doc.demo === 'required' || doc.demo === 'optional';
  const firstChapter = doc.chapters[0];
  const restChapters = doc.chapters.slice(1);

  const chaptersHtml = `
                <section class="pdf-section" data-chapter="${firstChapter.n}">
                    <div class="chapter-heading">
                        <span class="chapter-num">${firstChapter.n}.</span>
                        <h2 class="chapter-title">${firstChapter.title}</h2>
                    </div>
                    {{sections.${firstChapter.n}}}
                    ${firstChapter.demo ? renderDemoInChapter(firstChapter.n) : ''}
                </section>
                ${restChapters.map(ch => chapterBlock(ch, doc)).join('')}
                ${appendixBlock(doc)}
                ${optionalDemoComment(doc)}`;

  const toggleBtn = hasDemo ? `
            <button id="toggle-btn" type="button"
                class="bg-blue-600 hover:bg-blue-500 text-xs sm:text-sm px-3 sm:px-4 py-2 rounded-lg transition-colors font-medium flex-shrink-0">
                切换至：应用原型演示 👉
            </button>` : '';

  const prototypeView = hasDemo ? `
    <div id="view-prototype" class="view-hidden flex-1 flex flex-col bg-gray-900 min-h-0 relative">
        <iframe id="full-demo-iframe" class="full-demo-iframe flex-1" src="about:blank" title="{{demo.label}}全屏演示"></iframe>
        <div id="prototype-hint" class="absolute bottom-0 left-0 right-0 bg-slate-800/95 text-white px-4 py-3 flex flex-col sm:flex-row items-center justify-between gap-3 text-sm border-t border-slate-700">
            <span class="text-slate-300 text-center sm:text-left">演示服务长时间未访问时会自动休眠，首次打开可能需要约 30 秒启动。若页面显示 503，请稍等后重新加载或新窗口打开。</span>
            <div class="flex gap-2 shrink-0">
                <button type="button" onclick="reloadDemo()" class="bg-slate-600 hover:bg-slate-500 px-4 py-1.5 rounded-lg transition-colors">重新加载</button>
                <a href="{{demo.url}}" target="_blank" rel="noopener noreferrer" class="bg-blue-600 hover:bg-blue-500 px-4 py-1.5 rounded-lg transition-colors">新窗口打开</a>
            </div>
        </div>
    </div>` : '';

  const demoScript = hasDemo ? readFileSync(join(ROOT, 'templates/base/demo-script.js'), 'utf8')
    .replace(/\{\{barLabel\}\}/g, doc.barLabel)
    .replace(/\{\{backLabel\}\}/g, doc.backLabel) : '';

  const styles = readFileSync(join(ROOT, 'templates/base/styles.css'), 'utf8')
    .replace('{{theme.hero_gradient}}', '{{theme.hero_gradient}}');

  const pdfScript = readFileSync(join(ROOT, 'templates/base/pdf-export.js'), 'utf8');

  return `<!DOCTYPE html>
<html lang="zh-CN">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>{{project.name}} - ${doc.titleSuffix}</title>
    <meta name="doc-type" content="${doc.id}">
    <script src="https://cdn.tailwindcss.com"></script>
    <style>
${styles}
    </style>
    <script src="https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js"></script>
    <script src="https://cdnjs.cloudflare.com/ajax/libs/html2pdf.js/0.10.1/html2pdf.bundle.min.js"></script>
</head>
<body class="antialiased min-h-screen flex flex-col${hasDemo ? ' has-demo' : ''}">

    <header id="top-bar" class="bg-slate-800 text-white px-4 py-3 flex justify-between items-center z-50 shadow-md shrink-0">
        <div id="bar-title" class="font-medium flex items-center space-x-2 text-sm sm:text-base">
            <span class="text-xl">📄</span>
            <span>${doc.barLabel}</span>
        </div>
        <div class="flex items-center gap-2">
            <button id="download-pdf-btn" type="button"
                class="bg-emerald-600 hover:bg-emerald-500 text-xs sm:text-sm px-3 sm:px-4 py-2 rounded-lg transition-colors font-medium flex-shrink-0">
                一键下载 PDF
            </button>${toggleBtn}
        </div>
    </header>

    <div id="view-document" class="flex-1 py-10 px-4 sm:px-6">
        <div class="max-w-4xl mx-auto glass-card shadow-xl rounded-sm overflow-hidden">
            <div class="hero-pattern p-12 lg:p-16 text-center text-white relative flex flex-col items-center justify-center">
                <h1 class="text-4xl sm:text-5xl font-bold mb-6 tracking-[0.15em] relative z-10 leading-snug">
                    {{sections.hero.title}}
                </h1>
                <p class="text-xl sm:text-2xl font-light tracking-[0.2em] text-[#f0f9ff] relative z-10">
                    {{project.subtitle}}
                </p>
            </div>
            <div class="p-8 sm:p-14 lg:p-20 space-y-16">
${chaptersHtml}
            </div>
        </div>
        <div class="text-center mt-12 mb-8 text-[10px] text-slate-400 tracking-[0.3em] uppercase">
            {{footer.text}}
        </div>
    </div>

    <div id="pdf-generating-overlay">正在生成 PDF，请稍候...</div>
${prototypeView}

    <script>
${demoScript}
${pdfScript}
    </script>
</body>
</html>
`;
}

mkdirSync(join(OUT, 'base'), { recursive: true });

for (const doc of DOC_TYPES) {
  const html = buildTemplate(doc);
  writeFileSync(join(OUT, doc.file), html, 'utf8');
  console.log('✓', doc.file);
}

// 删除旧单模板
try {
  const old = join(OUT, 'requirement.template.html');
  writeFileSync(old + '.deprecated', '已迁移至 requirement-confirm.template.html\n', 'utf8');
} catch (_) {}

console.log('Done:', DOC_TYPES.length, 'templates');
