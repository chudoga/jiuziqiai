# 九子棋 AI 2.0 阶段 10：GitHub Pages 子目录发布验证

## 本阶段目标

在不部署、不切换正式入口的前提下，构建与未来 GitHub Pages 实际路径一致的生产产物，并在本地预览服务器中模拟 /jiuziqiai/v2/ 子目录。

## 实施内容

- build-pages.mjs 以 GITHUB_PAGES=true 执行 Vite 生产构建，输出到 dist-pages。
- check-bundle-budget.mjs 可针对 dist 或 dist-pages 执行相同的 JS/CSS 体积限制。
- check-pages-base.mjs 检查 index.html 资源路径、Manifest 路径、Manifest scope/start_url、图标路径和 Service Worker scope。
- stage-pages-preview.mjs 将构建产物放入 dist-pages/jiuziqiai/v2/，供静态预览服务器模拟 GitHub Pages 子路径。
- Playwright 新增 github-pages-subpath 项目，验证分析路由、Manifest、Service Worker scope 和离线恢复。
- CI 在常规构建后执行 Pages 子目录构建与检查，再运行全部浏览器测试。

## 安全边界

- 仅构建与预览，不向 GitHub Pages 发布。
- 根目录 1.17 正式入口不变。
- Service Worker 只能控制 /jiuziqiai/v2/ 子目录。
- 正式部署与首页切换仍需单独批准。
