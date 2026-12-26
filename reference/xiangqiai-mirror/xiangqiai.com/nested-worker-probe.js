/* eslint-disable no-undef */
/*
 * 嵌套 Worker 探测脚本 —— 由 src/WasmUtils.js 的 checkNestedWorkerSupport() 起来。
 *
 * 为什么需要:iOS 15 Safari 的 Worker 作用域里根本没有 Worker 构造器,而
 * multi_* 变体的 emscripten 线程池是在我们的引擎 Worker 里再 new Worker
 * (allocateUnusedWorker),线上就抛 "Can't find variable: Worker"。只看
 * SharedArrayBuffer 判不出这一点,必须真的起一层试。
 *
 * 为什么放 public/ 而不是用 blob: URL:线上 nginx 的 CSP 不在本仓库里,
 * 万一配了 worker-src,blob: worker 会被静默挡掉、探测直接判成「不支持」。
 * 同源静态文件在任何 CSP 下都和主站脚本同待遇,最稳。
 *
 * 回给主线程:true = 能再建 Worker,false = 不能。
 */
(function () {
    // 这一层是被自己当成「第二层」起起来的,什么都不做直接退出,否则无限递归。
    try {
        if (String(self.location.search).indexOf('nested=1') !== -1) return;
    } catch (err) {
        /* 没有 location 就当成第一层继续探测 */
    }

    var supported = false;
    var child = null;
    try {
        child = new Worker(self.location.pathname + '?nested=1');
        supported = true;
    } catch (err) {
        // 缺 Worker 构造器是同步 ReferenceError,这里一定抓得到。
        supported = false;
    }
    try {
        if (child) child.terminate();
    } catch (err) {
        /* 忽略 */
    }
    try {
        self.postMessage(supported);
    } catch (err) {
        /* 主线程已经不在了 */
    }
})();
