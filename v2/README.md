# 九子棋 AI 2.1（备用版本）

2.1 是基于 2.0 技术迁移成果继续完善的独立备用版本，部署在 GitHub Pages 的 `/jiuziqiai/v2/` 路径。仓库根目录仍由 1.17 正式版使用；访问 [1.17 正式版](https://chudoga.github.io/jiuziqiai/) 不会被本目录替换。

- **2.1 在线入口：** [https://chudoga.github.io/jiuziqiai/v2/](https://chudoga.github.io/jiuziqiai/v2/)
- **1.17 正式入口：** [https://chudoga.github.io/jiuziqiai/](https://chudoga.github.io/jiuziqiai/)
- **项目文档：** [2.0—2.2 文档总索引](./docs/README.md)

## 版本定位

2.1 继承 2.0 建立的工程和领域能力，并在此基础上调整工作区外壳、界面布局和移动端交互。它是单独部署、单独构建、单独持久化的备用版本，不是根目录 1.17 的替代入口。

2.1 的界面以左侧常驻导航和“棋谱—棋盘—引擎”工作区为核心：桌面布局采用三栏组织；窄屏设备采用适配的导航和面板切换方式。具体设计边界以源码和 [2.1 界面与交互设计记录](./docs/2.1/2.1-ui-interaction-design.md) 为准。

## 功能与技术组成

当前 2.1 工程包含：

- **应用与路由：** Vue 3、TypeScript、Vite、Pinia、Vue Router。
- **棋局核心：** 九子棋规则、局面与 FEN、走子、撤销 / 重做、棋谱记录、结果判定和序列化。
- **引擎：** 搜索引擎、残局求解器、Web Worker 客户端和任务调度。
- **状态管理：** 分析、主页引擎偏好、对弈、题库、研究、工作区和引擎运行状态分域管理。
- **棋盘与工作区：** Canvas 棋盘、分析、AI 对弈、题库、摆局研究、棋谱回放和设置。
- **数据：** 独立 IndexedDB、独立 localStorage 命名空间、数据校验、备份与恢复。
- **PWA：** Web App Manifest、应用图标、Service Worker、离线应用壳和用户确认更新。
- **质量保障：** ESLint、TypeScript、Vitest、Playwright、生产构建体积预算和 Pages 子路径检查。

具体依赖版本以本目录的 `package.json` 和 lockfile 为准，不在 README 中重复维护易过时的版本号或构建体积数据。

## 与 1.17 的数据和运行边界

- 2.1 使用独立数据库 `jiuziqi-v2` 和 `jiuziqi.v2.*` localStorage 命名空间。
- 2.1 不自动导入 1.17 或更早版本的棋局、棋谱、研究存档及完整备份。
- 2.1 的存储、导入和恢复流程不会覆盖根目录 1.17 的用户数据。
- 2.1 Service Worker scope 限定于 `/jiuziqiai/v2/`，不会控制根目录 1.17 页面。
- 主页引擎执红 / 执黑偏好与对弈配置隔离。
- 首页默认进入分析主页，但分析模式初始关闭。

## 本地开发

要求 Node.js 22.12 或更高版本。

```bash
cd v2
npm install
npm run dev
```

## 验证与生产构建

```bash
npm run lint
npm run typecheck
npm run test:unit
npm run build
npm run build:pages
npm run test:e2e
npm run preview
```

也可以用 `npm run check` 一次执行 lint、类型检查和单元测试。

- `npm run build`：执行类型检查、Vite 生产构建和 bundle budget 检查。
- `npm run build:pages`：按 `/jiuziqiai/v2/` base path 构建，并检查 Pages 子路径、PWA 和资源引用。
- `npm run test:e2e`：执行桌面 Chromium、WebKit 移动端视口和 Pages 子路径相关浏览器测试。

以上 Playwright 结果代表自动化浏览器环境，不代表实体 iPhone / iPad 实机验收。真实设备验收按项目决定豁免。

## Pages 部署

正式发布由仓库根目录的 GitHub Actions 工作流统一处理。工作流先验证 1.17 和 2.1；两者都通过后，才会将根目录 1.17 文件和本目录的 `dist-pages/` 产物组装为一个 Pages 站点。部署产物中 2.1 位于 `/v2/`，根目录入口仍属于 1.17。

## 相关文档

- [文档总索引](./docs/README.md)
- [2.1 完整技术架构基础](./docs/2.1/2.1-technical-architecture-baseline.md)
- [2.1 界面与交互设计记录](./docs/2.1/2.1-ui-interaction-design.md)
- [1.17 产品功能、界面与交互基准](./docs/2.2/1.17-product-ui-interaction-baseline.md)
- [2.2 开发说明与实施记录](./docs/2.2/2.2-development-guide.md)
- [2.0 最终自动化验收记录](./docs/2.0/final-automated-acceptance.md)
- [2.0 Pages 子路径验证记录](./docs/2.0/phase10-pages-release-verification.md)
