# 九子棋 AI 2.1（备用版本）

2.1 是基于 2.0 技术架构升级的备用版本，独立于仓库根目录 1.17 主版本。正式 Pages 路径为 `/jiuziqiai/v2/`。本版本以 2.1 为当前界面基线。**仓库根首页默认进入 1.17**；1.17 左侧导航提供“2.1备用”入口，可在新标签页打开本版本。

2.1 沿用 2.0 的独立依赖、独立存储空间和独立 PWA 缓存，不会自动读取或导入 1.17 历史棋局、棋谱、研究存档或完整备份。

## 2.1 当前版本与功能基线

2.1 保留 2.0 的 Vue 3、TypeScript、引擎 Worker、Pinia 状态管理和独立存储，在此基础上重做应用外壳、工作区布局和移动端操作。桌面采用左侧常驻导航与“棋谱—棋盘—引擎”三栏；手机使用底部导航和棋盘／棋谱／引擎切换栏。界面默认采用 1.17 的暖色棋盘工作区风格，并吸收参考镜像中候选着法与移动端面板组织方式。

详细设计取舍与交互约定见 [2.1 界面与交互设计记录](./docs/2.1/2.1-ui-interaction-design.md)。

## 继承的 2.0 技术能力（阶段 0—10 已完成自动化验收）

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

- 2.1 沿用独立数据库 `jiuziqi-v2` 和 `jiuziqi.v2.*` localStorage 命名空间。
- 不自动导入 1.17 或更早版本棋局、棋谱、研究存档或完整备份。
- 2.0 内部 schema v1 到 v2 的归一化仅适用于 2.0 自身格式。
- 2.1 Service Worker scope 限定在 `/jiuziqiai/v2/`，不控制根目录 1.17 页面。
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

生产构建会执行 bundle budget 检查。build:pages 会以 `/jiuziqiai/v2/` 为 base path 构建，并在模拟子目录中验证资源路径、Manifest、Service Worker scope 和离线恢复。Playwright 覆盖桌面 Chromium、iPhone WebKit、iPad WebKit 视口及 GitHub Pages 子目录。以上均为自动化浏览器测试，不是实机测试；真实设备验收已按用户决定豁免。详细结果见 [最终自动化验收记录](./docs/2.0/final-automated-acceptance.md) 和 [阶段 10 记录](./docs/2.0/phase10-pages-release-verification.md)。

## Pages 发布

本应用作为备用版本部署到 `/v2/` 子目录；仓库根入口由 1.17 主版本使用。两者分别注册 PWA Manifest 和 Service Worker，缓存范围互相隔离。

## 技术版本基线

Vue 3.5、Vue Router 5、Pinia 4、Vite 8、TypeScript 6、Vitest 5、Playwright 1.66。依赖版本以 package.json 为准。
