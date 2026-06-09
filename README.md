# requirement-doc-generator

Cursor Agent Skill：为售前、产品、项目经理生成在线文档，支持一键 PDF 下载与可选 Demo 嵌入。

## 功能

- **9 种文档类型**：需求确认书、售前方案、投标方案、PRD、技术方案、立项书、项目汇报、SOW、验收报告
- **8 种文风**：政务、商务、技术、产品、品牌、科研、极简、科创
- **章节编号**：`1.` / `1.1` / `1.1.2`
- **PDF 导出**：jspdf 手动分页（Chrome 已验证）
- **Demo 集成**：双链接分离，iframe + 静态截图

## 安装

```bash
git clone https://github.com/lyfeng91400a-sketch/requirement-doc-generator.git \
  ~/.cursor/skills/requirement-doc-generator
```

克隆后 Cursor 会自动从 `~/.cursor/skills/` 加载 Skill。

## 使用

在 Cursor 中说例如：

- 「写一份文旅项目的需求确认书」
- 「生成售前方案建议书，doc.type 是 business-proposal」

Agent 会读取 [SKILL.md](SKILL.md) 并按 [doc-types.md](doc-types.md) 选择模板。

## 目录结构

```
SKILL.md              # Skill 入口与流程
doc-types.md          # 9 种文档类型与章节蓝图
writing-styles.md     # 八种文风
templates/            # HTML 模板（按 doc.type）
scripts/              # 模板构建、Demo 截图、PDF 验证
examples/             # 参考实例（文昌文旅）
```

## 维护模板

修改 `scripts/build-templates.mjs` 后重新生成 HTML 模板：

```bash
node scripts/build-templates.mjs
```

## 参考实例

- [文昌文旅需求确认书](https://lyfeng91400a-sketch.github.io/Wenchang--travel/requirement.html)

## License

MIT
