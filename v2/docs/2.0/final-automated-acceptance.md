# 九子棋 AI 2.0 最终自动化验收记录

**阶段 9 验收提交：** `43906a7b1955804cddb78f9441a079bda858f5cb`  
**阶段 9 CI：** [Run #52099432094](https://github.com/chudoga/jiuziqiai/actions/runs/52099432094)  
**阶段 10 Pages 子目录 CI：** [Run #52100108251](https://github.com/chudoga/jiuziqiai/actions/runs/52100108251)  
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

## 阶段 10 Pages 子目录验收

- GITHUB_PAGES=true 生产构建输出到 dist-pages，base path 为 /jiuziqiai/v2/。
- JS/CSS bundle budgets 在 Pages 构建中再次执行并通过。
- 检查 index.html 资源路径、Manifest 地址、scope/start_url、图标路径与 Service Worker 注册目录。
- 在本地静态预览中模拟 /jiuziqiai/v2/ 子目录。
- Playwright 总计 61 项：56 passed、5 skipped；包含 Pages 子目录路由、Manifest、Service Worker scope 和离线恢复测试。
- 工作流 Run #52100108251 success；没有部署到 GitHub Pages。

## 用户确认的范围边界

- 已按用户要求豁免真机验收；本记录不代表真实 iPhone、iPad 或 Android 设备验收。
- 自动化 WebKit 设备视口不等同于真实设备。
- 不导入 1.17 及更早版本棋局、棋谱、研究存档或完整备份。
- 2.0 使用独立 IndexedDB 与 localStorage 命名空间。
- 本次不合并 PR、不切换根目录正式首页、不部署正式 GitHub Pages。

## 交付状态

阶段 0—10 的 2.0 代码与文档已建立在连续 Draft PR 链中。PR #30 与 PR #31 的自动化 CI 均已通过；PR #31 与其阶段 9 基准可合并。所有 PR 保持 Draft，正式合并顺序、部署预览和生产入口切换仍需单独审批。
