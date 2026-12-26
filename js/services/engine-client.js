'use strict';

function compute(job, done, progress) {
  let dead = false, worker = null;
  const fail = () => {
    if (dead) return;
    dead = true;
    if (worker) worker.terminate();
    // Do not run engine searches on the UI thread: this can freeze Safari.
    done(null);
  };
  try {
    worker = new Worker(new URL('./js/engine-worker.js', document.baseURI));
    worker.onmessage = e => {
      if ('progress' in e.data) { if (!dead && progress) progress(e.data.progress); return; }
      if (worker) worker.terminate();
      if (e.data && e.data.error) { fail(); return; }
      if (!dead) { dead = true; done(e.data.result); }
    };
    worker.onerror = e => { e.preventDefault(); fail(); };
    worker.postMessage(job);
  } catch (e) { fail(); }
  return { cancel() { dead = true; if (worker) worker.terminate(); } };
}
