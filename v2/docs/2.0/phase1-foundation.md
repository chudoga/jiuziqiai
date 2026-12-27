# 2.0 阶段 1：工程骨架

## 目标

在不触碰根目录 1.17 正式版和 Pages 入口的前提下，建立可独立安装、开发、类型检查、测试、构建和预览的 2.0 工程。

## 本次交付

- Vue 3 + TypeScript + Vite。
- Pinia + Vue Router（Hash History，避免 GitHub Pages 深层路由刷新 404）。
- 路由懒加载：分析、对弈、题库、摆局、棋谱、研究、设置。
- 独立的主页引擎偏好 Store 与对弈 Store。
- ESLint、Prettier、Vitest、Playwright。
- 独立 CI，不部署、不覆盖根目录 1.17 Pages。

## 已知边界

- 这里只建立页面壳和状态隔离基线，不迁移棋局规则、搜索算法、Canvas、存储、PWA。
- 主页默认进入分析页，分析模式保持关闭，AI 双方默认关闭。
- 主页引擎执红/黑与对弈 AI 配置不共享 Store。
- 旧版存档完全不导入；2.0 新存档 schema 将在数据层阶段定义。
- WebKit iPhone/iPad 测试是模拟视口自动化，不作为实机测试结论；用户已豁免实机验收。

## 工程门禁

1. npm install
2. npm run lint
3. npm run typecheck
4. npm run test:unit
5. npm run build
6. Playwright Chromium / WebKit iPhone / WebKit iPad E2E

Prettier is configured and available through `npm run format`; formatting check is not a blocking CI gate during the initial scaffold phase.

CI 通过前，不将本阶段标记为完成。
