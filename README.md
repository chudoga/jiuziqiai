# 九子棋 AI

**当前默认入口：九子棋 AI 2.0**

- [打开九子棋 AI 2.0](https://chudoga.github.io/jiuziqiai/v2/)
- [打开九子棋 1.17 旧版分析主页](./analysis.html)
- 旧版其他入口：[对弈](./play.html) · [残局题库](./puzzles.html) · [局面编辑](./editor.html)

## 2.0

2.0 使用 Vue 3、TypeScript、Vite、Pinia、Vue Router 和 Web Worker 构建，包含棋局分析、AI 对弈、残局题库、摆局研究、棋谱回放、设置与 PWA 离线支持。

2.0 使用独立的 IndexedDB 数据库、localStorage 命名空间和 Service Worker 缓存。**不会自动读取或导入 1.17 及更早版本的棋局、棋谱、研究存档或完整备份。** 需要保留的旧版数据仍可通过 1.17 旧版入口查看和导出；两套应用不会相互覆盖存档。

2.0 部署目录为 `/v2/`，PWA Service Worker 作用域限制在该子目录。仓库根首页自动转向 2.0；旧版 1.17 页面文件保留，可通过上方链接进入。

## 2.0 自动化验收

- Vue / TypeScript 严格类型检查、ESLint 与单元测试。
- Vite 常规生产构建、JS/CSS bundle budgets。
- GitHub Pages `/jiuziqiai/v2/` 子目录生产构建与资源路径检查。
- Playwright 桌面 Chromium、iPhone WebKit 视口、iPad WebKit 视口及 Pages 子目录回归。
- PWA Manifest、Service Worker scope、离线恢复和主页/对弈状态隔离回归。

阶段 0—10 的独立验收结果见 [2.0 最终自动化验收记录](./v2/docs/final-automated-acceptance.md) 和 [Pages 子目录验证记录](./v2/docs/phase10-pages-release-verification.md)。自动化 WebKit 视口不是实体 iPhone 或 iPad 测试；真实设备验收已按用户要求豁免。

## 1.17 旧版

根目录继续保留 1.17 的 HTML 页面、CSS、JavaScript、Service Worker 和历史单文件版本。旧版分析入口是 `analysis.html`；它仍使用 1.17 原有的数据存储空间，与 2.0 新数据库完全独立。

## 开发与验证

- 1.17：仓库根目录，使用根目录 `package.json` 的测试命令。
- 2.0：进入 `v2/`，执行 `npm install`、`npm run check`、`npm run build`、`npm run build:pages` 和 `npm run test:e2e`。
- GitHub Pages 只在默认分支的旧版和 2.0 自动化测试全部通过后部署。
