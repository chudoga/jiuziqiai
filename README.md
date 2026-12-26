# 九子棋（jiuziqi）

**当前版本：1.17.0 · 阶段 7：全量回归与发布验收**

- [打开分析主页](https://chudoga.github.io/jiuziqiai/)
- [棋局分析](./analysis.html) · [开始对弈](./play.html) · [残局题库](./puzzles.html) · [局面编辑](./editor.html)
- [1.16.4 稳定基线](./jiuziqi-1.16.4.html)

## 1.17.0 阶段 5 更新重点
- 对弈模式、人机难度与执子颜色偏好持久化，页面切换后恢复，并同步到统一状态域。
- 对弈设置控件统一 selected 与 aria-pressed 状态，保证鼠标、触摸和辅助技术状态一致。
- 对弈选项中提供求和入口，沿用本地双人协商与人机局面评估流程；保留棋谱区底部四个常用操作按钮布局。
- 完善 PWA 缓存版本更新，确保 1.17 新版脚本在已安装应用中及时生效。

## 1.17.0 阶段 7 验收重点
- Node 规则、状态、引擎、存储和兼容性回归。
- Chromium 桌面、WebKit iPhone 和 WebKit iPad 尺寸自动化回归。
- 独立 PWA 测试项目验证 Service Worker 安装、缓存版本与断网后页面恢复。
- GitHub Pages 仅在默认分支自动化测试通过后部署。
- 自动化设备模拟不替代真实 iPad Safari 实机验收。

## 1.17.0 阶段 6 更新重点
- 题库支持全部、未完成、已完成、收藏和错题筛选，逐题记录收藏、错误与有效提示次数。
- 支持随机挑战与继续练习，未完成题目单独存储，离开题库不会覆盖分析主页棋局。
- 研究完整存档元数据与导出文件名更新为 1.17.0，继续兼容既有完整存档格式。
- 修复恢复题库练习后仍停留在题库列表的问题；只有成功返回的引擎提示才计入提示次数。
- 更新 PWA 缓存版本以加载阶段 6 的题库与研究代码。

## 1.17.0 阶段 4 更新重点
- 桌面分析工作区支持棋谱、局势图和引擎面板显隐与宽度调整，并记忆布局。
- 移动端提供棋谱、局势图和引擎标签切换，减少窄屏横向挤压。

## 1.17.0 阶段 3 更新重点
- 统一棋盘鼠标、触摸和指针输入处理，强化取消、误触与移动端交互。
- 增加触控回归覆盖，确保棋盘落子与页面滚动不相互干扰。

## 1.17.0 阶段 2 更新重点
- 引擎 Worker 任务与 AppState 统一关联，记录任务 ID、Worker 代次、用途、会话 ID 和局面标识；取消、抢占、超时和重置同步状态。
- 统一引擎任务上下文，覆盖 AI 行棋、提示、实时 Multi-PV、局面评估和棋谱复盘。
- IndexedDB 写入串行化，增加 flush 等待接口和待写入诊断。
- 保持现有 IndexedDB 数据库结构、localStorage 回退与旧存档格式不变。

## 1.17.0 阶段 1 更新重点
- 新增 AppState 统一状态入口，按棋局、控制、工作区、分析、对弈、题库、研究和引擎划分状态域。
- 引入标准化状态动作与订阅接口，统一 AI 执子、分析模式、实时分析和页面导航等关键状态写入。
- 保留 SessionState 兼容层、既有存档字段和 IndexedDB 持久化，支持渐进迁移。
- 新局状态动作只递增棋局修订号，不重置 AI 执子控制设置。
- 更新 PWA 缓存版本，确保新状态模块可离线加载。

## 1.16.4 稳定基线更新重点
- 加强引擎 Worker 生命周期、初始化握手、任务超时、抢占和恢复。
- 统一任务 ID 与 Worker generation，阻止过期结果污染当前任务。
- 修复题库 AI 回调引用未定义变量的问题，并处理引擎空结果。
- 修复摆局校验中吃子阶段标志被提前清除的问题。
- 为 IndexedDB 打开增加超时和诊断信息，避免 Safari 阻塞启动。
- 增加 Node.js 自动化回归测试，并将测试设为 Pages 部署前置条件。
- 合并 Pages 自动部署入口，移除重复的 Jekyll 部署工作流。

## 页面架构
- `index.html`：默认进入棋局分析，是应用主页面。
- `analysis.html`：棋局分析独立入口。
- `play.html`：对弈入口。
- `puzzles.html`：残局题库入口。
- `editor.html`：局面编辑入口。
- `workspace.html`：共享 DOM 模板；`js/entry.js` 装载模板与模块。

## 模块
- `js/core.js`：规则、局面状态、搜索与分析算法（本版保留现有搜索算法）。
- `js/board.js`：棋盘绘制、动画和交互。
- `js/services/storage.js`：偏好与存档存储接口、版本迁移。
- `js/services/indexeddb.js`：IndexedDB 持久化与恢复。
- `js/services/app-state.js`：1.17 统一应用状态、状态域与标准动作入口。
- `js/services/session.js`：跨页面会话兼容层，负责旧字段迁移并同步到 AppState。
- `js/services/engine-client.js`：Worker 生命周期、任务优先级、取消和超时。
- `js/features/analysis.js`：实时分析、Multi-PV、棋谱导航和局势曲线。
- `js/features/editor.js`：局面编辑、合法性校验和 FEN。
- `js/features/puzzles.js`：题库和挑战流程。
- `js/features/replay.js`：棋谱回放与收藏夹。
- `js/features/research.js`：研究存档、分支和完整存档导入导出。
- `js/features/settings.js`：设置、教程、菜单和主题。
- `js/app.js`：应用状态协调、主循环与页面启动。

## 自动化测试
需要 Node.js 20 或更高版本。运行：

```sh
npm test
npm run test:e2e
```

测试覆盖规则/FEN/成三与悔棋、Worker 优先级抢占和复用、状态与存储迁移、对弈流程、题库练习恢复、研究存档、Chromium 桌面、WebKit iPhone/iPad 尺寸，以及 Service Worker 离线缓存。

## 部署与兼容性
GitHub Actions 在 Pull Request 和 main 推送时执行 Node 与浏览器自动化测试；只有测试通过后才部署 Pages。自动化包含 iPad 尺寸 WebKit 模拟和 PWA 离线测试。真实 iPad Safari、iPhone Safari、Android Chrome 和 Windows 浏览器测试仍需在相应实体设备上完成，CI 不会将模拟测试冒充真实设备验证。
