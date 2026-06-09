# 占位符替换表

## 使用顺序

```
确认 doc.type → 复制对应 template.html → 替换配置占位符 → 填入 {{sections.N}} → 部署
```

## 配置占位符

| 占位符 | 说明 |
|--------|------|
| `{{project.name}}` | 项目全称 |
| `{{project.subtitle}}` | 封面副标题 |
| `{{project.pdf_filename}}` | PDF 下载文件名 |
| `{{demo.url}}` | Demo 公网 URL（有 Demo 时必填） |
| `{{demo.label}}` | 演示窗口标题文案 |
| `{{theme.hero_gradient}}` | 封面渐变 CSS 值 |
| `{{theme.accent_color}}` | 强调色，如 `#0369a1` |
| `{{footer.text}}` | 页脚 |
| `{{sections.hero.title}}` | 封面主标题 HTML |

## 章节占位符

每章正文整块替换 `{{sections.N}}`（N = 1, 2, 3 …），**内含** `1.1` `1.2` 子节 HTML。

| 占位符 | 说明 |
|--------|------|
| `{{sections.1}}` … `{{sections.N}}` | 各章正文（含子节） |
| `{{sections.appendix}}` | 附录正文（仅 business-proposal） |
| `{{sections.demo_intro}}` | Demo 引导语（requirement-confirm / acceptance） |
| `{{sections.demo_hint}}` | Demo 提示框内容 |
| `{{sections.4}}` | 第 4 章除 Demo 外的正文（如待确认清单） |

## 固定 id / class（勿改）

| 选择器 | 用途 |
|--------|------|
| `#view-document` | 文档主视图 |
| `.glass-card` | PDF 截图根 |
| `.hero-pattern` | 封面（PDF 第 1 块） |
| `.pdf-section` | 章节（PDF 分块） |
| `.chapter-heading` / `.chapter-num` | 章标题 `1.` |
| `.section-heading` / `.section-num` | 节标题 `1.1` |
| `#pdf-demo-static` | PDF 用静态 Demo 图 |
| `.screen-only` | 仅网页显示 |
| `#download-pdf-btn` | PDF 按钮 |

## 模板文件对照

见 [doc-types.md](../doc-types.md#类型路由表)。
