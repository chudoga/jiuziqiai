# 2.0 阶段 4：Pinia 状态域

## 状态

已完成。最新 CI Run `52037233076` 全部通过。

## Store 划分

- `gameStore`：唯一的棋局写入入口，内部持有不可被 Vue 深度代理的 Game 聚合根，向界面发布不可共享的快照、版本号、阶段、结果、步数和撤销能力。
- `homeEngineStore`：主页引擎执红/执黑偏好。
- `playStore`：对弈会话的 AI 掩码、难度、模式和玩家颜色。
- `analysisStore`：分析模式、箭头、多 PV、深度、时间预算和分析结果。
- `engineRuntimeStore`：共享 EngineClient 的就绪、运行、队列、进度、错误和取消状态。
- `puzzleStore`：当前题目、难度、尝试次数、提示次数和完成状态。
- `researchStore`：研究会话、分支树、活动分支和脏状态。
- `workspaceStore`：当前页面、左侧栏、棋盘翻转、侧面板和对话框。

## 强制状态隔离

- 主页 AI 偏好与对弈会话设置是两个独立 Store，不共享或双向同步 `aiMask`。
- 新局只重建 Game 聚合根，不会重置主页 AI 偏好或对弈配置。
- 分析模式默认关闭；默认工作区仍为分析主页。
- 引擎运行时通过共享 EngineClient 注入，功能 Store 不自行创建 Worker。

## 数据流

界面动作 → Pinia action → Game 聚合根 → 发布新快照/版本 → Vue 视图更新。业务界面不直接改写棋盘数组，规则合法性由领域核心统一裁决。

## 自动化验收

最新 CI Run `52037233076`：
- ESLint、TypeScript、生产构建通过。
- 11 个测试文件、51 项单元测试通过。
- Chromium / iPhone WebKit / iPad WebKit 视口共 9 项 E2E 通过。
- 主页/对弈 AI 掩码隔离、Game 快照发布、撤销、2.0 存档读写、题库状态、研究分支、EngineClient 绑定与默认工作区均有测试覆盖。

## 后续阶段

- 阶段 5：IndexedDB、localStorage、仓库接口、备份/恢复和新格式校验。
- 阶段 6：棋盘 Canvas、坐标、指针交互和分析可视化。
- 阶段 7：分析、对弈、题库、摆局研究、棋谱和设置业务接入。
