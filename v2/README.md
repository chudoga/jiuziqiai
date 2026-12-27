# 九子棋 AI 2.0

2.0 是独立于仓库根目录 1.17 正式版的新工程，位于本目录。2.0 使用独立依赖、独立存储空间和独立 PWA 缓存，不会自动读取或导入 1.17 历史棋局、棋谱、研究存档或完整备份。

## 当前实现（阶段 0—10 已完成自动化验收，尚未部署）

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

## 保护边界

- 根目录 1.17 正式入口和正式 GitHub Pages 部署流程保持不变。
- 2.0 只在独立分支和 Draft PR 中推进，未合并前不会替换正式入口。
- 2.0 数据使用独立数据库和 localStorage 前缀；不自动迁移 1.17 存档。
- 主页引擎执红/执黑偏好与对弈配置完全隔离。
- 首页默认进入分析主页，但分析模式初始关闭。
- Service Worker scope 限定在 2.0 部署目录，不控制 1.17 页面。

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

生产构建会执行 bundle budget 检查。build:pages 会以 /jiuziqiai/v2/ 为 base path 构建，并在模拟子目录中验证资源路径、Manifest、Service Worker scope 和离线恢复。Playwright 覆盖桌面 Chromium、iPhone WebKit、iPad WebKit 视口及 GitHub Pages 子目录。以上均为自动化浏览器测试，不是实机测试；项目已按用户决定豁免真机验收。阶段 9 详细结果见 [最终自动化验收记录](./docs/final-automated-acceptance.md)。

## 最终验收

发布依赖顺序、数据安全边界和正式切换条件见 [2.0 最终验收与发布清单](docs/2.0-final-acceptance-checklist.md)。GitHub Pages 子目录验证说明见 [阶段 10 记录](docs/phase10-pages-release-verification.md)。

## GitHub Pages

正式部署时设置 `GITHUB_PAGES=true`，Vite base path 为 `/jiuziqiai/v2/`。本阶段不会部署或切换正式首页；正式入口切换需在所有迁移阶段验收后单独批准。

## 技术版本基线

Vue 3.5、Vue Router 5、Pinia 4、Vite 8、TypeScript 6、Vitest 5、Playwright 1.66。依赖版本以 package.json 和锁文件为准。
