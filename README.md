# 九子棋

**当前默认主版本：九子棋 1.17**

- [打开九子棋 1.17 分析主页](https://chudoga.github.io/jiuziqiai/)
- [打开九子棋 AI 2.1（备用版本）](https://chudoga.github.io/jiuziqiai/v2/)
- 1.17 其他入口：[对弈](./play.html) · [残局题库](./puzzles.html) · [局面编辑](./editor.html)

## 版本入口

- 仓库根目录默认进入 **1.17 分析主页**。
- 1.17 左侧导航提供“2.1备用”链接，在新标签页打开 Vue 3 版本。
- 2.1 仍部署在 `/v2/`，作为备用版本保留，不替代 1.17 默认入口。

## 九子棋 1.17

1.17 是当前默认主版本，包含棋局分析、实时引擎、AI 对弈、残局题库、摆局研究、棋谱回放和 PWA 离线支持。

最近修复：
- 对弈页的人机执子配置与主页“引擎执红/黑”偏好严格隔离。
- 当用户尚未设置主页 AI 执子偏好时，主页默认为双方手动，不会继承上一局对弈的人机配置。
- 从对弈返回分析主页后点击“新局”，不会因为上一局 AI 执子颜色而自动落子。

## 九子棋 AI 2.1（备用版本）

2.1 沿用 2.0 的 Vue 3、TypeScript、Vite、Pinia、Vue Router 和 Web Worker 架构，包含棋局分析、AI 对弈、残局题库、摆局研究、棋谱回放、设置与 PWA 离线支持。

2.1 继续使用独立的 IndexedDB 数据库、localStorage 命名空间和 Service Worker 缓存。**不会自动读取或导入 1.17 及更早版本的棋局、棋谱、研究存档或完整备份。** 两套应用不会相互覆盖存档。

2.1 部署地址：[https://chudoga.github.io/jiuziqiai/v2/](https://chudoga.github.io/jiuziqiai/v2/)

### 2.1 自动化验收

- Vue / TypeScript 严格类型检查、ESLint 与单元测试。
- Vite 常规生产构建、JS/CSS bundle budgets。
- GitHub Pages `/jiuziqiai/v2/` 子目录生产构建与资源路径检查。
- Playwright 桌面 Chromium、iPhone WebKit 视口、iPad WebKit 视口及 Pages 子目录回归。
- PWA Manifest、Service Worker scope、离线恢复和主页/对弈状态隔离回归。

阶段 0—10 的独立验收结果见 [2.0 最终自动化验收记录](./v2/docs/2.0/final-automated-acceptance.md) 和 [Pages 子目录验证记录](./v2/docs/2.0/phase10-pages-release-verification.md)。自动化 WebKit 视口不是实体 iPhone 或 iPad 测试；真实设备验收已按要求豁免。

## 开发与验证

- 1.17：仓库根目录，运行根目录 `npm test` 和 `npm run test:e2e`。
- 2.1：进入 `v2/`，执行 `npm install`、`npm run check`、`npm run build`、`npm run build:pages` 和 `npm run test:e2e`。
- GitHub Pages 只在默认分支的 1.17 与 2.1 自动化测试全部通过后部署。


## 文档

- [2.0—2.2 文档总索引](./v2/docs/README.md)
