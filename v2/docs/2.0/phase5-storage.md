# 2.0 阶段 5：独立存储与备份

## 状态

已完成。最新 CI Run `52037812189` 全部通过。

## IndexedDB

- 数据库：`jiuziqi-v2`，初始 schema version：1。
- 独立对象仓库：`games`、`records`、`puzzles`、`archives`、`branches`、`settings`、`metadata`。
- 应用根节点只注入数据库服务，不在首屏主动打开数据库。
- 数据访问通过 typed repositories 完成；GameRepository 在写入和读取时验证 2.0 新存档格式。
- 数据库升级采用显式版本号，后续 schema 变更需新增升级步骤。

## localStorage

- 小型偏好使用 `jiuziqi.v2.*` 命名空间。
- 读取损坏 JSON 时回退默认值并清理对应的 2.0 键。
- 不扫描、不导入、不覆盖 1.17 的旧键。

## 备份与恢复

- 备份格式：`jiuziqi-v2-backup`，schemaVersion 1。
- 导出使用一个只读事务读取游戏、棋谱、题库、研究分支、设置和元数据。
- 恢复前严格验证版本、重复 ID、内嵌棋局存档、FEN 和棋谱数据。
- 恢复使用一个跨六个业务仓库的 readwrite 事务，清理并重建目标数据；失败时由 IndexedDB 事务回滚。
- `archives` 不嵌套进备份本体，避免递归备份；恢复时保留本地归档列表。
- 支持创建命名归档、恢复归档、JSON 文本导入和导出。
- 旧版 1.17 完整存档、研究存档和历史记录均被拒绝，不提供兼容迁移。

## 自动化验收

最新 CI Run `52037812189`：
- ESLint、TypeScript、生产构建通过。
- 12 个测试文件、56 项单元测试通过。
- Chromium / iPhone WebKit / iPad WebKit 共 12 项 E2E 通过。
- 新增真实浏览器 IndexedDB 测试：保存 2.0 棋局、创建备份、删除棋局、从归档恢复并核对 FEN。
- localStorage 命名空间、损坏偏好回退、旧版备份拒绝、备份内嵌棋局校验和重复 ID 拒绝均有单元测试。

## 后续阶段

- 阶段 6：棋盘 Canvas、指针交互、尺寸适配和分析可视化。
- 阶段 7：业务页面接入 Game、EngineClient 和 Repository。
- 阶段 8：PWA、缓存策略、启动性能和构建体积预算。
