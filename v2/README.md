# 九子棋 AI 2.0

2.0 是独立于仓库根目录 1.17 应用的新工程。正式 Pages 路径为 `/jiuziqiai/v2/`，仓库根首页会转向 2.0；原有 1.17 页面仍保留在根目录，可由 `/analysis.html` 等旧入口打开。

2.0 使用独立依赖、独立存储空间和独立 PWA 缓存，不会自动读取或导入 1.17 历史棋局、棋谱、研究存档或完整备份。

## 当前实现（阶段 0—10 已完成自动化验收）

- **工程与路由：** Vue 3、TypeScript、Vite、Pinia、Vue Router；路由使用 Hash History，兼容 GitHub Pages 子目录。
- **棋局核心：** 九子棋规则、局面/FEN、走子/撤销重做、棋谱记录、结果判定与新格式序列化。
- **引擎：** 搜索引擎、残局求解器、Worker 客户端与任务调度。
- **状态管理：** 主页引擎偏好、对弈、分析、题库、研究、工作区与运行时状态隔离。
- **存储：** 独立 IndexedDB 数据库、偏好命名空间、游戏/研究/题库仓库和备份接口。
- **棋盘与主流程：** Canvas 棋盘、分析、自动对弈。
- **业务工作区：** 30 道残局题库、摆局研究、FEN 导入导出、研究分支、棋谱回放、主题与音频偏好。
- **棋局持久化：** 分析与对弈均可保存棋局；schema v2 保存初始局面，支持自定义 FEN 起点回放。
- **备份恢复：** 支持内部备份、JSON 导入导出、恢复与删除，所有导入数据先验证。
- **PWA：** Web App Manifest、应用图标、Service Worker、离线应用壳缓存和用户确认更新。
- **性能约束：** 主入口 JS ≤180 KB、单 JS chunk ≤180 KB、JS 总量 ≤320 KB、CSS 总量 ≤80 KB；构建超限会失败。

## 数据与兼容边界

- 2.0 使用独立数据库 `jiuziqi-v2` 和 `jiuziqi.v2.*` localStorage 命名空间。
- 不自动导入 1.17 或更早版本棋局、棋谱、研究存档或完整备份。
- 2.0 内部 schema v1 到 v2 的归一化仅适用于 2.0 自身格式。
- 2.0 Service Worker scope 限定在 `/jiuziqiai/v2/`，不控制根目录 1.17 页面。
- 主页引擎执红/执黑偏好与对弈配置完全隔离。
- 首页默认进入分析主页，但分析模式初始关闭。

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
npm run build
npm run build:pages
npm run test:e2e
npm run preview
```

生产构建会执行 bundle budget 检查。build:pages 会以 `/jiuziqiai/v2/` 为 base path 构建，并在模拟子目录中验证资源路径、Manifest、Service Worker scope 和离线恢复。Playwright 覆盖桌面 Chromium、iPhone WebKit、iPad WebKit 视口及 GitHub Pages 子目录。以上均为自动化浏览器测试，不是实机测试；项目已按用户决定豁免真机验收。详细结果见 [最终自动化验收记录](./docs/final-automated-acceptance.md) 和 [阶段 10 记录](./docs/phase10-pages-release-verification.md)。

## Pages 发布

根目录的 GitHub Actions 工作流会先运行 1.17 与 2.0 的回归；只有二者全部通过，才会构建并上传 Pages 产物。部署时将此目录的构建产物放入站点 `/v2/` 子目录，根首页转向这里。2.0 PWA 通过独立 Manifest 和 Service Worker 运行。

## 技术版本基线

Vue 3.5、Vue Router 5、Pinia 4、Vite 8、TypeScript 6、Vitest 5、Playwright 1.66。依赖版本以 package.json 为准。
