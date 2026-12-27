# 九子棋 AI 2.0

这是独立于仓库根目录 1.17 正式版的 2.0 工程。

## 当前阶段

阶段 1：Vite + Vue 3 + TypeScript 工程骨架。当前只提供路由、基础页面、独立 Pinia 状态域、构建/类型检查/单元测试/E2E 测试入口；尚未迁移 1.17 棋局规则、搜索引擎、棋盘 Canvas、数据存储或 PWA。

**保护边界：**
- 根目录 1.17 正式入口和 GitHub Pages 部署流程不变。
- 2.0 使用独立目录、依赖和 CI。
- 不读取、不导入、不覆盖 1.17 历史存档。
- `/` 默认进入分析主页；分析模式初始为关闭。
- 主页引擎执红/执黑偏好与对弈设置使用完全独立的 Store。

## 开发

```bash
cd v2
npm install
npm run dev
```

## 验证

```bash
npm run lint
npm run typecheck
npm run test:unit
npm run test:e2e
npm run build
npm run preview
```

Playwright 当前覆盖桌面 Chromium、iPhone WebKit 视口和 iPad WebKit 视口；这些是自动化浏览器环境，不是实机测试。

## 技术版本基线

工程初始化时选用当前稳定发布线：Vue 3.5、Vue Router 5、Pinia 4、Vite 8、TypeScript 6（与 ESLint 工具链兼容）、Vitest 5、Playwright 1.66。版本写入 package.json，CI 将验证依赖兼容性；若工具链出现兼容问题，优先锁定兼容稳定版本，不追逐 beta/alpha。
