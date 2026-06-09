# 模板使用说明

## 快速开始

```bash
# 1. 确定 doc.type（见 doc-types.md）
# 2. 复制模板
cp ~/.cursor/skills/requirement-doc-generator/templates/requirement-confirm.template.html \
   public/requirement.html

# 3. 替换占位符 + 填入各章 {{sections.N}} 正文
# 4. 有 Demo 时截取 demo-screenshot.png
```

## Agent 流程

```
1. 推断或确认 doc.type
2. 复制 templates/{doc.type}.template.html
3. 替换配置占位符（placeholders.md）
4. 按 doc-types.md 章节蓝图 + writing-styles.md 撰写 {{sections.1}}…{{sections.N}}
5. modules.demo=true 且非 requirement-confirm/acceptance → 插入 partials/demo-section.html
6. 部署 + Chrome 验证 PDF
```

## 模板已内置（勿删改）

| 能力 | 选择器 / 函数 |
|------|----------------|
| 文档视图 | `#view-document` |
| PDF 根容器 | `#view-document .glass-card` |
| 章节分页 | `.pdf-section` |
| 封面块 | `.hero-pattern` |
| Demo 静态区 | `#pdf-demo-static` |
| PDF 导出 | `downloadPDF()` in template script |

## 编号 HTML 模式

```html
<div class="section-heading">
    <span class="section-num">1.1</span>
    <h3 class="section-title">建设背景</h3>
</div>
<p class="text-lg leading-loose text-slate-700 text-justify">…</p>

<div class="subsection-heading">
    <span class="subsection-num">2.2.1</span>
    <h4 class="subsection-title">智能导览服务</h4>
</div>
```

## PDF 要点备忘

| 规则 | 原因 |
|------|------|
| 可见 DOM 截图 | 避免空白 PDF |
| 导出时显示 `#pdf-demo-static` | iframe 无法写入 PDF |
| `inlineImages()` base64 | Chrome CORS |
| jspdf 按块分页 | Chrome 自动分页失效 |
| 禁止跨域 background-image | Tainted canvas |

## 重新生成全部模板

```bash
node scripts/build-templates.mjs
```

修改章节蓝图：编辑 `scripts/build-templates.mjs` 中 `DOC_TYPES` 数组，然后运行上述命令。

## 生产参考

- 文昌 `requirement-confirm`：`文昌文旅助手V2.0/public/requirement.html`
- 在线：https://lyfeng91400a-sketch.github.io/Wenchang--travel/requirement.html
