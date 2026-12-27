# 九子棋 AI 2.0 最终自动化验收记录

**验收基准提交：** `43906a7b1955804cddb78f9441a079bda858f5cb`  
**CI：** [Run #52099432094](https://github.com/chudoga/jiuziqiai/actions/runs/52099432094)  
**结果：** success（2026-12-27）

## 自动化验收结果

| 检查项 | 结果 |
|---|---|
| 依赖安装 | 通过 |
| ESLint | 通过 |
| TypeScript 严格类型检查 | 通过 |
| Vitest 单元与回归测试 | 通过 |
| Vite 生产构建 | 通过 |
| Bundle budget | 通过 |
| Playwright 浏览器安装 | 通过 |
| Chromium / WebKit E2E | 55 passed，2 skipped |
| 工作流总结果 | success |

E2E 共运行 57 项，使用 2 个 worker，耗时约 46.7 秒。两个 skipped 项为测试配置中的显式跳过项，不计作失败。

## 阶段 9 完成内容

- 分析与对弈页面支持命名保存棋局，并直接打开棋谱回放。
- 棋局存档 schema v2 保存起始局面和当前局面。
- 自定义 FEN 起始局面能够从原始局面开始回放。
- 2.0 alpha schema v1 读取时归一化为 schema v2。
- 设置页支持内部备份创建、列表、恢复、删除，以及 JSON 导入/导出。
- 备份导入和恢复执行结构校验，覆盖写入前需用户确认。
- 页面异常提供应用级错误回退界面。
- 修复 E2E 状态提示定位歧义，避免 PWA 更新横幅与页面状态互相干扰。

## 用户确认的范围边界

- 已按用户要求豁免真机验收；本记录不代表真实 iPhone、iPad 或 Android 设备验收。
- 自动化 WebKit 设备视口不等同于真实设备。
- 不导入 1.17 及更早版本棋局、棋谱、研究存档或完整备份。
- 2.0 使用独立 IndexedDB 与 localStorage 命名空间。
- 本次不合并 PR、不切换根目录正式首页、不部署正式 GitHub Pages。

## 交付状态

阶段 0—9 的 2.0 代码与文档已建立在连续 Draft PR 链中。阶段 9 PR #30 的 CI 已通过，分支与基准可合并性检查为 true。PR 保持 Draft，正式合并顺序、部署预览和生产入口切换仍需单独审批。
