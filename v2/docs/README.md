# 九子棋 AI 文档目录

本目录按版本归档。每份文档只保留一份正式位置；版本目录中的基准文档与阶段记录共同构成该版本的技术和产品历史。

## 2.0：技术迁移与阶段交付

**定位：** 2.0 技术迁移过程、阶段实施报告和自动化验收历史。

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
- 阶段 11：生产发布集成记录 — [phase11-production-cutover.md](./2.0/phase11-production-cutover.md)- [2.0 全量技术架构迁移提案](./2.0/jiuziqi-1.17-to-2.0-architecture-migration-proposal.md)
- [2.0 阶段 0：源码审计与迁移基线](./2.0/2.0-phase0-audit-baseline.md)
- [2.0 阶段 0：模块依赖、存储与验收补充审计](./2.0/2.0-phase0-module-storage-dependency-audit.md)
- [2.0 阶段 0：状态、存储与引擎专项审计](./2.0/2.0-phase0-state-storage-engine-audit.md)

## 2.1：界面重构与技术架构

**定位：** 2.1 的技术基础、已批准的界面交互设计、实施清单和审查记录。

- [2.1 完整技术架构基础](./2.1/2.1-technical-architecture-baseline.md)
- [2.1 界面与交互设计记录](./2.1/2.1-ui-interaction-design.md)
- [2.1 外观与交互重构最终实施清单](./2.1/2.1-ui-interaction-refactor-implementation-plan.md)
- [2.1 外观与交互重构阶段 1 审查](./2.1/2.1-ui-refactor-phase1-audit.md)

## 2.2：产品基准与开发管理

**定位：** 以 1.17 为产品/界面基准、以 2.1 为技术基础推进 2.2 的开发文件。

- [1.17 完整功能、界面布局与交互基准](./2.2/1.17-product-ui-interaction-baseline.md)
- [2.2 开发 AI 总控提示词](./2.2/2.2-development-ai-prompt.md)
- [2.2 完整开发说明与实施记录](./2.2/2.2-development-guide.md)

## 历史版本归档

- [1.10 页面分析与 1.11 完整优化方案提案](./archive/1.x/jiuziqi-1.10-analysis-and-1.11-proposal.md)

该文档仅作为 1.x 历史分析与规划记录保存，不作为 2.x 当前产品或技术规范。

## 维护规则

1. 新增文档时，按其主要所属版本放入对应目录。
2. 跨版本使用的文档归入其主要服务的版本，并在相关主文档中建立链接。
3. 移动或重命名文档时，必须同步检查相对链接、README、提示词中的文件路径和代码内文档索引。
4. 阶段报告用于保留历史事实；当前技术/产品结论以对应版本的基准文档和最新源码为准。
