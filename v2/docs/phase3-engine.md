# 2.0 阶段 3：引擎与 Worker 运行时

## 状态

核心搜索、残局求解、Worker 协议和 EngineClient 已实现。最新 CI Run `52036629164` 全部通过。

## 搜索核心

- `bitboard.ts`：24 点位位棋盘、16 条成三线掩码、相邻掩码、着法编码、合法着法生成、吃子保护。
- `search.ts`：迭代加深 Alpha-Beta、PVS 窗口、置换表、历史启发、杀手着法、走法排序、PV 提取和 Multi-PV。
- `engine.ts`：AI 着法、局面评估、多变例分析与任务分发。
- `solver.ts`：残局必胜着法、必胜吃子和防守着法求解。

难度行为：
- 0—2 级保留独立的轻量搜索路径：随机着法、浅层搜索和较深限时搜索。
- 3 级使用固定深度 5 的强搜索。
- 4 级及以上使用更深的时间限制搜索。
- 引擎搜索以当前 Game 快照为输入，不修改主线程中的棋局对象。

## Worker 与任务调度

- Worker 协议版本：2。
- Worker 以 Vite module Worker 方式独立打包。
- `EngineClient` 首次提交任务时才创建 Worker；同一 Worker 在任务间复用。
- 优先级：AI 100、残局防守 95、其他残局任务 85、Multi-PV 70、局面评估 45、默认 30。
- 支持同优先级 FIFO、取消排队任务、取消活动任务、高优先级抢占、ready 握手超时、任务超时、协议版本检查、messageerror / worker error 恢复和过期消息隔离。
- 任务被抢占或取消时，Promise 会以 AbortError 拒绝，不会悬空。
- App 根节点只注册 EngineClient，不会在首屏主动启动 Worker。

## 验证结果

最新 CI Run `52036629164`：
- ESLint：通过。
- TypeScript：通过。
- 单元测试：10 个测试文件、43 项测试全部通过。
- Vite 生产构建：通过。
- Playwright：9 项 E2E 全部通过，覆盖 Chromium 桌面、iPhone WebKit 和 iPad WebKit 视口。
- 新增真实浏览器 module Worker smoke test：从初始棋局提交 AI 任务并收到合法摆子结果。
- 构建产物包含独立 Worker bundle（约 26.66 kB）；主 JS 入口约 104.32 kB，gzip 约 40.03 kB。

## 尚未迁移的内容

- 引擎状态与 Pinia Store 的统一管理（阶段 4）。
- 分析/对弈/题库功能对 EngineClient 的业务接入（阶段 6—7）。
- 棋谱复盘、逐手评价和历史分析任务（阶段 7）。
- Worker 的长期压力、内存和真实设备性能测试不在当前自动化 CI 的证明范围内；本轮按要求不等待真机验收。
