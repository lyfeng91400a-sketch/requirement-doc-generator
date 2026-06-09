---
name: requirement-doc-generator
description: 为已部署或待交付项目生成在线文档（requirement.html 等），支持 9 种文档类型、嵌入 Demo、一键 PDF、双链接分离。Use when the user asks for 需求确认书、方案建议书、投标方案、PRD、技术方案、立项书、项目汇报、SOW、验收报告、requirement.html、嵌入 Demo、一键下载 PDF。
---

# 需求确认书 / 项目文档生成器

为售前、产品、项目经理生成：**在线文档 + 可选可交互 Demo + 一键 PDF**。  
**9 种文档类型** × **8 种文风**，结构由类型决定，语气由文风决定。

## 执行流程

```
阶段0 收集配置（含 doc.type）→ 阶段1 选定文风 → 阶段2 复制对应模板并填内容
→ 阶段3 Demo 集成 → 阶段4 PDF（模板内置）→ 阶段5 部署 → 阶段6 验证
```

**类型目录**：[doc-types.md](doc-types.md)  
**模板路由**：`templates/{doc.type}.template.html`  
**文风**：[writing-styles.md](writing-styles.md)  
**占位符**：[templates/placeholders.md](templates/placeholders.md)

---

## 阶段 0：项目配置

| 字段 | 说明 | 示例 |
|------|------|------|
| `doc.type` | **文档类型 ID（必填）** | `requirement-confirm` |
| `project.name` | 项目全称 | 海南文昌文旅智能助手 |
| `project.subtitle` | 封面副标题 | 数字化文旅导览交互系统 |
| `project.pdf_filename` | PDF 文件名 | `{项目名}-需求确认书.pdf` |
| `demo.url` | Demo 公网地址 | `https://demo.example.com/` |
| `demo.label` | 演示文案 | 航小昌智能导览 |
| `writing.style` | 文风 ID | `brand` |
| `modules.demo` | 可选 Demo | `requirement-confirm`/`acceptance` 默认 true；其余默认 false |
| `modules.design_ip` | IP 子模块 | 默认 false |
| `report.period` | 汇报周期 | `weekly` / `monthly` / `milestone`（仅 project-report） |

### doc.type 未指定时

按 [doc-types.md#类型推断规则](doc-types.md#类型推断规则) 推断，简短说明理由。

---

## 阶段 1：文风选择

用户指定优先；未指定时按行业+目标推断。八种 ID：

`gov-formal` | `business` | `tech` | `product` | `brand` | `academic` | `minimal` | `sci-tech`

详见 [writing-styles.md](writing-styles.md)。文风**不改变**章节结构。

---

## 阶段 2：复制模板并填入内容

**必须**按 `doc.type` 复制对应模板，**禁止从零拼装 HTML/JS**。

```bash
cp templates/{doc.type}.template.html → public/requirement.html
# 全局替换 {{project.*}} {{demo.*}} {{theme.*}} {{footer.text}}
# 按 doc-types.md 章节蓝图撰写 {{sections.N}} 正文（含 1.1 / 1.2 子节）
```

### 编号规范

- 章：`1.` `2.` …（模板内 `.chapter-heading` 已固定标题）
- 节：`1.1` `1.2` …（写在 `{{sections.N}}` 内，用 `.section-heading`）
- 条：`1.1.1` …（用 `.subsection-heading`）

骨架示例：[templates/sections-skeleton/requirement-confirm.html](templates/sections-skeleton/requirement-confirm.html)

### 9 种模板

| doc.type | 模板 |
|----------|------|
| `requirement-confirm` | `requirement-confirm.template.html` |
| `business-proposal` | `business-proposal.template.html` |
| `bid-response` | `bid-response.template.html` |
| `prd` | `prd.template.html` |
| `tech-proposal` | `tech-proposal.template.html` |
| `project-charter` | `project-charter.template.html` |
| `project-report` | `project-report.template.html` |
| `sow` | `sow.template.html` |
| `acceptance` | `acceptance.template.html` |

---

## 阶段 3：Demo 集成

### Demo 策略 B

| 类型 | Demo |
|------|------|
| `requirement-confirm`、`acceptance` | 模板内置，必有 |
| 其余 7 种 | `modules.demo=true` 时插入 `partials/demo-section.html` + `base/demo-script.js` + 顶栏切换按钮 |

### 双链接分离（默认）

```
{DOC_URL}/requirement.html   → 文档（静态 HTML）
{DEMO_URL}/                  → 可交互 Demo（勿改根路径）
```

---

## 阶段 4：PDF

逻辑已在各模板 `<script>` 内，**勿删减**。规则：

- 可见 DOM 截图；`#view-document .glass-card` 为根
- 分页块：`.hero-pattern` + 各 `.pdf-section`
- jspdf 手动分块；图片 base64 内联；禁止跨域背景图

详见 [reference.md](reference.md)。

---

## 阶段 5：部署

GitHub Pages / 同源静态目录 / OSS。发布清单：HTML + 图片 + `demo.url` 一致。

---

## 阶段 6：验证（Chrome）

canvas 非空 → PDF >100KB → 页数 ≥ 章节数 → 链接可跳转。

---

## 维护：重新生成模板

修改 `scripts/build-templates.mjs` 后：

```bash
node scripts/build-templates.mjs
```

---

## 参考实例

- 文昌文旅（`requirement-confirm`）：[examples/wenchang-travel.md](examples/wenchang-travel.md)

## 附加资源

| 文件 | 内容 |
|------|------|
| [doc-types.md](doc-types.md) | 9 种类型章节蓝图 + 路由 |
| [templates/base/](templates/base/) | 共用样式、PDF、Demo 脚本 |
| [scripts/build-templates.mjs](scripts/build-templates.mjs) | 模板生成器 |
