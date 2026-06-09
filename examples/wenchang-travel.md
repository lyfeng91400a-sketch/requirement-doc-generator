# 实例：海南文昌文旅智能助手

## 配置摘要

```yaml
doc:
  type: requirement-confirm   # 模板：requirement-confirm.template.html
project:
  name: 海南文昌文旅智能助手
  subtitle: 数字化文旅导览交互系统
  pdf_filename: 海南文昌文旅智能助手-需求确认书.pdf
demo:
  url: https://wenchang-travel-267871-7-1441387161.sh.run.tcloudbase.com/
  label: 航小昌智能导览
writing:
  style: brand        # 文旅项目 → 品牌包装；含政务汇报场景可混合 gov-formal 用词
modules:
  demo: true          # requirement-confirm 默认必有
  design_ip: true     # 用户明确要求 IP「航小昌」
doc:
  deploy: github-pages
  url: https://lyfeng91400a-sketch.github.io/Wenchang--travel/requirement.html
```

## 架构决策

- **双链接分离**：需求书 GitHub Pages；问答 Demo 腾讯云 CloudBase Run
- 腾讯云 `/` 保持问答页，未改为默认需求书
- iframe 嵌腾讯云 URL；PDF 用 `demo-screenshot.png` 静态图

## 章节结构

| 章 | 标题 | 内容 |
|----|------|------|
| 封面 | — | 关于海南文昌文旅智能助手项目应用需求确认书 |
| 1. | 项目概述 | 1.1 建设背景 · 1.2 建设目标 · 1.3 服务对象 |
| 2. | 需求范围与功能规划 | 2.2.1 智能导览 · 2.2.2 航天科普 · 2.2.3 文旅推荐 |
| 3. | 界面交互与体验要求 | 3.1 IP 航小昌 · 3.2 UI 规范 |
| 4. | 原型演示与确认事项 | Demo + 4.1 待确认清单 |

## 踩坑记录

| 问题 | 解决 |
|------|------|
| PDF 空白 | 移除 transparenttextures 跨域背景；可见 DOM 截图 |
| Chrome 不分页 | jspdf 按 hero + 4 section 分块 |
| iframe 503 | 冷启动提示 + 新窗口打开 |
| 图片 404 | 相对路径 `航小昌.png` |

## 公开链接

- 需求书：https://lyfeng91400a-sketch.github.io/Wenchang--travel/requirement.html
- Demo：https://wenchang-travel-267871-7-1441387161.sh.run.tcloudbase.com/

## 与模板的关系

本文档为 `requirement-confirm.template.html` 填好占位符后的生产实例（`1.` / `1.1` 编号体系）。新项目应复制对应 `doc.type` 模板而非复制本文档 HTML。
