# 九子棋 AI 1.x 历史版本归档

本目录只存放历史 HTML 版本，不作为当前正式入口。当前正式版仍位于仓库根目录，线上地址为 [九子棋 AI 1.17](https://chudoga.github.io/jiuziqiai/)。

## 完整 HTML 快照

以下 9 份文件是仓库中保留的完整历史页面：

- [1.07](./jiuziqi-1.07.html)
- [1.08](./jiuziqi-1.08.html)
- [1.09](./jiuziqi-1.09.html)
- [1.10](./jiuziqi-1.10.html)
- [1.11](./jiuziqi-1.11.html)
- [1.12](./jiuziqi-1.12.html)
- [1.13](./jiuziqi-1.13.html)
- [1.14](./jiuziqi-1.14.html)
- [1.15](./jiuziqi-1.15.html)

1.07—1.15 的历史页面内部样式和脚本仍保留在各自 HTML 文件中。其 localStorage 键已分别调整为 `jiuziqi.archive.<版本号>.*`，避免历史页面读写当前 1.17 的数据。1.13—1.15 不再注册历史 Service Worker，也不提供旧版 PWA 安装入口；页面图标引用仓库根目录资源。

## 历史跳转入口

- [1.16](./jiuziqi-1.16.html)
- [1.16.3](./jiuziqi-1.16.3.html)
- [1.16.4](./jiuziqi-1.16.4.html)

以上三个文件在迁移前就是跳转页，并非独立快照。归档后保留旧入口名称，但统一跳转到当前 1.17 正式版。仓库原本没有 1.16.1 和 1.16.2 文件，因此不补造缺失版本。

## 访问方式

- GitHub 文件目录：`archive/1.x/`
- GitHub Pages 页面：[历史版本归档目录](https://chudoga.github.io/jiuziqiai/archive/1.x/)

历史页面属于旧版本记录。开发和测试以 1.17 正式源码及 2.x 对应文档为准。
