# 九子棋 AI 文档总索引

本目录集中保存 2.0、2.1、2.2 的架构、产品基准、实施记录和验收材料。每份文档只保留一份正式位置；阶段报告保留当时的实施证据，当前结论以对应版本的基准文档、最新源码和最新测试结果为准。

## 2.0：技术迁移与阶段交付记录

**定位：** 1.17 → 2.0 的架构提案、源码审计、阶段实施、发布集成和自动化验收历史。2.0 文档作为 2.1 的技术基础记录，不代表当前另有一个独立的正式网站入口。

### 架构与审计基线

- [1.17 → 2.0 全量技术架构迁移提案](./2.0/jiuziqi-1.17-to-2.0-architecture-migration-proposal.md)
- [阶段 0：源码审计与迁移基线](./2.0/2.0-phase0-audit-baseline.md)
- [阶段 0：模块依赖、存储与验收补充审计](./2.0/2.0-phase0-module-storage-dependency-audit.md)
- [阶段 0：状态、存储与引擎专项审计](./2.0/2.0-phase0-state-storage-engine-audit.md)

### 阶段实施与验收

- [2.0 最终验收清单](./2.0/2.0-final-acceptance-checklist.md)
- [最终自动化验收记录](./2.0/final-automated-acceptance.md)
- 阶段 1：工程骨架 — [phase1-foundation.md](./2.0/phase1-foundation.md)
- 阶段 2：棋局领域核心 — [phase2-domain-core.md](./2.0/phase2-domain-core.md)
- 阶段 3：引擎与 Worker — [phase3-engine.md](./2.0/phase3-engine.md)
- 阶段 4：Pinia 状态域 — [phase4-state-management.md](./2.0/phase4-state-management.md)
- 阶段 5：独立存储与备份 — [phase5-storage.md](./2.0/phase5-storage.md)
- 阶段 6：Canvas 棋盘 — [phase6-board-canvas.md](./2.0/phase6-board-canvas.md)
- 阶段 7b：业务工作区 — [phase7b-feature-workspaces.md](./2.0/phase7b-feature-workspaces.md)
- 阶段 8：PWA 与性能 — [phase8-pwa-performance.md](./2.0/phase8-pwa-performance.md)
- 阶段 9：业务整合 — [phase9-release-integration.md](./2.0/phase9-release-integration.md)
- 阶段 10：Pages 子目录验证 — [phase10-pages-release-verification.md](./2.0/phase10-pages-release-verification.md)
- 阶段 11：生产发布集成 — [phase11-production-cutover.md](./2.0/phase11-production-cutover.md)

## 2.1：当前备用版的技术与界面基准

**定位：** 2.1 实际采用的技术架构、界面设计、实施清单和审查记录。

- [2.1 完整技术架构基础](./2.1/2.1-technical-architecture-baseline.md)
- [2.1 界面与交互设计记录](./2.1/2.1-ui-interaction-design.md)
- [2.1 外观与交互重构最终实施清单](./2.1/2.1-ui-interaction-refactor-implementation-plan.md)
- [2.1 外观与交互重构阶段 1 审查](./2.1/2.1-ui-refactor-phase1-audit.md)

## 2.2：产品基准与开发管理

**定位：** 以 1.17 为产品功能、界面和交互基准，以 2.1 为技术基础的后续开发项目。

- [1.17 完整功能、界面布局与交互基准](./2.2/1.17-product-ui-interaction-baseline.md)
- [2.2 开发 AI 总控提示词](./2.2/2.2-development-ai-prompt.md)
- [2.2 完整开发说明与实施记录](./2.2/2.2-development-guide.md)

2.2 的真实阶段、已完成工作和待办以开发说明为准；文档目录本身不代表功能已经实现或验收。

## 历史版本归档

- [1.10 页面分析与 1.11 完整优化方案提案](./archive/1.x/jiuziqi-1.10-analysis-and-1.11-proposal.md)

该文档仅作为 1.x 历史分析与规划记录保存，不作为 2.x 当前产品或技术规范。

## 文档维护规则

1. 新文档按主要所属版本放入对应目录；旧版本提案放入 `archive/`。
2. 跨版本使用的文档归入主要服务的版本，并在相关基准文档中建立链接。
3. 移动或重命名文档时，同步检查相对链接、README、提示词中的文件路径和代码内文档索引。
4. 阶段报告记录当时的计划、事实和结果；如后续发现差异，应新增修订记录，不应静默改写历史结论。
5. 测试状态必须对应实际执行的提交和运行结果；自动化视口测试不得写成真实设备验收。

## 2.2：持续开发与验收

- [2.2 总体架构与分阶段实施设计](./2.2/2.2-architecture-and-implementation-plan.md)
- [2.2 完整开发说明与实施记录](./2.2/2.2-development-guide.md)
- [2.2 开发 AI 总控提示词](./2.2/2.2-development-ai-prompt.md)
- [2.2 阶段 0 仓库审计](./2.2/evidence/2.2-phase0-audit.md)
- [1.17 等价对照表](./2.2/evidence/1.17-equivalence-table.md)
