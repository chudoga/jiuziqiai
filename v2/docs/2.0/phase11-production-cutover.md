# 九子棋 AI 2.0 阶段 11：正式 Pages 集成与入口切换

## 发布目标

- 将 2.0 生产构建部署到 GitHub Pages 的 `/jiuziqiai/v2/`。
- 将仓库根首页切换到 2.0，同时保留 1.17 的独立 HTML 页面作为旧版入口。
- 在同一 Pages 工作流中分别验收 1.17 和 2.0；两套测试全部成功后才允许部署。

## 已纳入本发布分支的改造

- 更新 `.github/workflows/static.yml`：增加 2.0 的 lint、类型检查、单元测试、常规构建、Pages 子目录构建和 Playwright 回归。
- Pages artifact 继续包含根目录 1.17 资源，同时将 2.0 构建产物放入站点 `v2/`，不把源码目录或临时预览目录当作发布文件。
- 根 `index.html` 改为转向 2.0，并保留 `analysis.html` 作为 1.17 旧版入口。
- 更新根 Service Worker 缓存版本；避免根目录 1.17 Worker 在 2.0 Service Worker 尚未接管时，把 `/v2/` 离线导航回退到根首页而形成重定向循环。
- 2.0 仍使用独立 IndexedDB、localStorage 命名空间与 PWA 缓存。

## 发布验证规则

- Pull Request 阶段只执行回归，不部署 Pages。
- 合并至 main 后，GitHub Actions 需再次运行 1.17 和 2.0 的完整回归。
- 两套回归均通过后，工作流才构建正式 Pages artifact 并部署。
- 部署后验证根首页跳转、`/v2/` 页面、资源、Manifest、Service Worker scope 与旧版 `/analysis.html` 可访问性。
- 不宣称真实 iPhone/iPad/Android 实机通过；本次仍按用户决定豁免真机验收。

## 当前状态

本文件描述正式发布集成分支的实施范围。正式合并与 Pages 部署结果以合并后的 GitHub Actions run 和线上访问验证为准。
