# 九子棋 AI

> **当前正式主版本：九子棋 AI 1.17**  
> 仓库根目录和默认 GitHub Pages 地址均进入 1.17；2.1 保留为独立备用版本。

## 在线入口

| 版本 / 页面 | 入口 | 定位 |
|---|---|---|
| **1.17 正式版** | [打开分析主页](https://chudoga.github.io/jiuziqiai/) | 当前默认主版本 |
| 1.17 对弈 | [打开对弈页面](https://chudoga.github.io/jiuziqiai/play.html) | 人机对弈与本地双人对战 |
| 1.17 残局题库 | [打开题库](https://chudoga.github.io/jiuziqiai/puzzles.html) | 残局练习 |
| 1.17 局面编辑 | [打开局面编辑](https://chudoga.github.io/jiuziqiai/editor.html) | 摆局与局面研究 |
| **2.1 备用版** | [打开 2.1](https://chudoga.github.io/jiuziqiai/v2/) | 独立的 Vue 3 技术版本 |

## 版本说明

### 九子棋 AI 1.17 —— 当前正式版

1.17 是仓库根目录的正式产品入口，提供棋局分析、实时引擎、AI 对弈、残局题库、摆局研究、棋谱回放、导入导出和 PWA 能力。默认打开分析主页，分析模式初始关闭。

需要长期保持的交互约束包括：

- 主页“引擎执红 / 引擎执黑”是独立偏好，默认不自动启用。
- 主页引擎偏好与对弈设置互相隔离。
- 点击“新局”不能擅自改变主页引擎执棋偏好，也不能因此自动落子。
- 页面切换不能无故丢失主导航、当前局面或其他业务状态。

### 九子棋 AI 2.1 —— 独立备用版

2.1 部署在 `/v2/`，采用 Vue 3、TypeScript、Vite、Pinia、Vue Router 和 Web Worker。它具有独立的存储空间和 PWA 缓存，不会自动读取、导入或覆盖 1.17 的棋局、棋谱、研究存档和完整备份。

2.1 的入口不会替换根目录 1.17。两套版本可以独立访问和更新。

### 九子棋 AI 2.2 —— 后续开发项目

2.2 的产品功能、界面布局和交互以 1.17 为基准，技术架构以 2.1 为基础。2.2 的实际阶段、已完成事项和待办，以专门的开发说明为准；本 README 不把计划事项当作已交付功能。

### 2.0 —— 技术迁移历史

2.0 相关架构决策、阶段实施、专项审计和自动化验收记录集中保存在 `v2/docs/2.0/`，作为 2.1 技术基础的历史依据，不是当前独立的正式网站入口。

## 开发与验证

### 1.17（仓库根目录）

要求 Node.js 20 或更高版本。

```bash
npm install
npm test
npm run test:e2e
```

`npm test` 会执行 Node 单元 / 回归测试和静态依赖审计；`npm run test:e2e` 使用仓库根目录的 Playwright 配置。

### 2.1（`v2/` 目录）

要求 Node.js 22.12 或更高版本。

```bash
cd v2
npm install
npm run dev
```

常规验证与生产构建：

```bash
npm run check
npm run build
npm run build:pages
npm run test:e2e
```

其中 `npm run check` 包含 lint、TypeScript 类型检查和单元测试；`build:pages` 会按 GitHub Pages 的 `/jiuziqiai/v2/` 子路径构建并检查资源路径。

## 自动化测试与部署

GitHub Actions 工作流位于 `.github/workflows/static.yml`。它分别验证根目录 1.17 和 `v2/` 下的 2.1；只有两个测试任务均成功，且事件不是 Pull Request 时，才会执行 Pages 部署。Pull Request 会运行验证，但不会部署正式站点。

Playwright 中的 Chromium / WebKit 测试属于自动化浏览器测试和视口模拟，不等同于真实 iPhone 或 iPad 实机测试。真实设备验收按项目决定豁免，不在本 README 中冒充已完成。

## 仓库结构

| 路径 | 内容 |
|---|---|
| `index.html`、`analysis.html`、`play.html`、`puzzles.html`、`editor.html` | 1.17 页面入口 |
| `js/`、`css/`、`icons/` | 1.17 应用脚本、样式与图标 |
| `v2/` | 2.1 独立应用源码、构建和测试配置 |
| `archive/1.x/` | 1.07—1.15 历史 HTML 快照及 1.16 系列跳转入口 |
| `v2/docs/2.0/` | 2.0 架构迁移、阶段报告和验收记录 |
| `v2/docs/2.1/` | 2.1 技术架构、界面设计与实施记录 |
| `v2/docs/2.2/` | 1.17 产品基准与 2.2 开发管理文档 |
| `v2/docs/archive/` | 旧版本历史提案归档 |
| `.github/workflows/` | 自动化验证和 Pages 部署工作流 |

## 历史版本归档

- [打开 1.x 历史版本目录](https://chudoga.github.io/jiuziqiai/archive/1.x/)
- 1.07—1.15 保存完整 HTML 快照；1.16、1.16.3、1.16.4 是保留的历史跳转入口，统一转到当前 1.17。

## 项目文档

- [文档总索引](./v2/docs/README.md)
- [1.17 完整功能、界面布局与交互基准](./v2/docs/2.2/1.17-product-ui-interaction-baseline.md)
- [2.1 完整技术架构基础](./v2/docs/2.1/2.1-technical-architecture-baseline.md)
- [2.2 完整开发说明与实施记录](./v2/docs/2.2/2.2-development-guide.md)
- [2.0 全量技术架构迁移提案](./v2/docs/2.0/jiuziqi-1.17-to-2.0-architecture-migration-proposal.md)
- [2.0 最终自动化验收记录](./v2/docs/2.0/final-automated-acceptance.md)
