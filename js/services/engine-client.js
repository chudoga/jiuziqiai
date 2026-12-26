'use strict';

let preparedEngineWorker = null;
let preparingEngine = null;

function prepareEngine() {
  if (preparedEngineWorker) return Promise.resolve(true);
  if (preparingEngine) return preparingEngine;
  preparingEngine = new Promise((resolve, reject) => {
    let worker;
    try {
      worker = new Worker(new URL('./js/engine-worker.js', document.baseURI));
      worker.onmessage = e => {
        if (e.data && e.data.ready) {
          worker.onmessage = null;
          worker.onerror = null;
          preparedEngineWorker = worker;
          resolve(true);
        } else if (e.data && e.data.error) {
          worker.terminate();
          reject(new Error(e.data.error));
        }
      };
      worker.onerror = e => {
        e.preventDefault();
        worker.terminate();
        reject(new Error('引擎加载失败'));
      };
    } catch (error) {
      reject(error);
    }
  }).finally(() => { preparingEngine = null; });
  return preparingEngine;
}

function compute(job, done, progress) {
  let dead = false, worker = null;
  const fail = () => {
    if (dead) return;
    dead = true;
    if (worker) worker.terminate();
    // Do not run engine searches on the UI thread: this can freeze Safari.
    done(null);
  };
  const handleMessage = e => {
    if (e.data && e.data.ready) return;
    if ('progress' in e.data) { if (!dead && progress) progress(e.data.progress); return; }
    if (worker) worker.terminate();
    if (e.data && e.data.error) { fail(); return; }
    if (!dead) { dead = true; done(e.data.result); }
  };
  const start = (instance, alreadyReady) => {
    if (dead) { instance.terminate(); return; }
    worker = instance;
    worker.onmessage = e => {
      if (!alreadyReady && e.data && e.data.ready) {
        alreadyReady = true;
        worker.onmessage = handleMessage;
        worker.postMessage(job);
        return;
      }
      handleMessage(e);
    };
    worker.onerror = e => { e.preventDefault(); fail(); };
    if (alreadyReady) worker.postMessage(job);
  };

  if (preparedEngineWorker) {
    const ready = preparedEngineWorker;
    preparedEngineWorker = null;
    start(ready, true);
  } else {
    try {
      start(new Worker(new URL('./js/engine-worker.js', document.baseURI)), false);
    } catch (e) { fail(); }
  }
  return { cancel() { dead = true; if (worker) worker.terminate(); } };
}
