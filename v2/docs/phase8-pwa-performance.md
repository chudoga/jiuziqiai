# 九子棋 AI 2.0 阶段 8：PWA、离线恢复与性能

## PWA

- 添加 Web App Manifest，提供独立窗口显示、启动到分析主页、主题色和应用图标。
- Service Worker 只在生产构建注册，scope 绑定当前 2.0 部署目录，不越界控制仓库根目录或 1.17 页面。
- 安装时预缓存应用入口、Manifest 与图标；运行时缓存 Vite 哈希资源。
- 导航请求采用网络优先，离线时回退到已缓存应用入口；哈希静态资源采用缓存优先。
- 缓存按 2.0 alpha 版本命名，激活新 Service Worker 时清理旧版 2.0 缓存。
- 更新采用用户确认：发现 waiting worker 后显示更新提示，用户点击后才跳过等待并刷新。

## 性能基线与预算

阶段 7b 的 CI 生产构建基线（gzip 前）：
- 主入口 JS：约 134.36 KB（gzip 约 49.25 KB）。
- Worker：约 26.71 KB。
- 题库页面 chunk：约 9.61 KB。
- 分析页面 chunk：约 7.38 KB。
- Play 页面 chunk：约 3.95 KB。
- 棋盘 Canvas JS：约 5.86 KB；CSS 约 0.41 KB。
- 全局 CSS：约 7.22 KB。

新增构建预算：
- 主入口 JS ≤ 180 KB。
- 任意单个 JS chunk ≤ 180 KB。
- 所有 JS chunk 合计 ≤ 320 KB。
- 所有 CSS chunk 合计 ≤ 80 KB。

预算由 scripts/check-bundle-budget.mjs 在生产构建中强制执行；超限会使 CI 失败。路由继续采用动态导入，分析/对弈/题库/编辑/回放/研究/设置各自拆分。

## 自动化验收

- Manifest 和应用图标可从生产构建访问。
- Chromium 安装并控制 Service Worker 后，断网刷新仍可恢复分析主页和棋盘。
- 继续运行 Chromium、iPhone WebKit 与 iPad WebKit 视口回归。
- 用户已豁免真实设备验收；本阶段不把真机测试作为阻塞条件。

## 发布隔离

- 本阶段仅在独立 2.0 分支与 Draft PR 中验证。
- 不更改根目录 1.17 入口，不修改正式 Pages 发布流程，不部署 2.0。
- GitHub Pages 正式 base path 固定为仓库子目录下的 /v2/；切换正式入口仍需后续阶段的发布审批。
