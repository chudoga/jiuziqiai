'use strict';

// A single reusable worker serves all engine work. A cancelled running task is
// terminated (Worker messages cannot interrupt synchronous search); queued
// tasks are then resumed on a fresh worker. Completed tasks reuse the worker.
let engineWorker = null;
let workerReadyPromise = null;
let rejectEngineReady = null;
let workerReady = false;
let activeTask = null;
let taskQueue = [];
let nextTaskId = 1;

function resetEngineWorker() {
  const old = engineWorker;
  const rejectPending = rejectEngineReady;
  engineWorker = null;
  workerReady = false;
  workerReadyPromise = null;
  rejectEngineReady = null;
  if (rejectPending) rejectPending(new Error('引擎 Worker 已重置'));
  if (old) {
    old.onmessage = null;
    old.onerror = null;
    old.terminate();
  }
}

function ensureEngineWorker() {
  if (engineWorker && workerReady) return Promise.resolve(engineWorker);
  if (workerReadyPromise) return workerReadyPromise;

  workerReadyPromise = new Promise((resolve, reject) => {
    let instance;
    try {
      instance = new Worker(new URL('./js/engine-worker.js', document.baseURI));
    } catch (error) {
      workerReadyPromise = null;
      reject(error);
      return;
    }

    engineWorker = instance;
    instance.onmessage = event => {
      const data = event.data || {};
      if (data.ready) {
        if (engineWorker !== instance) return;
        workerReady = true;
        workerReadyPromise = null;
        rejectEngineReady = null;
        resolve(instance);
        pumpEngineQueue();
        return;
      }

      const task = activeTask;
      if (!task || task.id !== data.id || task.cancelled) return;
      if (Object.prototype.hasOwnProperty.call(data, 'progress')) {
        if (task.progress) {
          try { task.progress(data.progress); } catch (error) {}
        }
        return;
      }

      activeTask = null;
      if (data.error) {
        try { task.done(null); } catch (error) {}
      } else {
        try { task.done(data.result); } catch (error) {}
      }
      pumpEngineQueue();
    };

    rejectEngineReady = reject;
    instance.onerror = event => {
      event.preventDefault();
      const task = activeTask;
      activeTask = null;
      resetEngineWorker();
      if (task && !task.cancelled) {
        try { task.done(null); } catch (error) {}
      }
      pumpEngineQueue();
    };
  });
  return workerReadyPromise;
}

function taskPriority(job) {
  if (job && job.type === 'ai') return 100;
  if (job && job.type === 'puzzle') return 90;
  if (job && job.type === 'multipv') return 70;
  if (job && job.type === 'eval') return 45;
  if (job && job.type === 'review') return 10;
  return 30;
}

function pumpEngineQueue() {
  if (activeTask || !taskQueue.length) return;
  taskQueue.sort((a, b) => b.priority - a.priority || a.order - b.order);
  const task = taskQueue.shift();
  if (!task || task.cancelled) {
    pumpEngineQueue();
    return;
  }
  activeTask = task;

  ensureEngineWorker().then(instance => {
    if (activeTask !== task || task.cancelled || engineWorker !== instance) return;
    instance.postMessage({ id: task.id, job: task.job });
  }).catch(() => {
    if (activeTask === task) {
      activeTask = null;
      if (!task.cancelled) {
        try { task.done(null); } catch (error) {}
      }
    }
    pumpEngineQueue();
  });
}

function prepareEngine() {
  return ensureEngineWorker().then(() => true);
}

function compute(job, done, progress) {
  const task = {
    id: nextTaskId++,
    order: nextTaskId,
    job,
    done: typeof done === 'function' ? done : () => {},
    progress,
    priority: taskPriority(job),
    cancelled: false
  };
  taskQueue.push(task);
  // A newly requested higher-priority task interrupts lower-priority work.
  // This avoids making a move or hint wait behind a full-game review.
  if (activeTask && task.priority > activeTask.priority) {
    activeTask.cancelled = true;
    activeTask = null;
    resetEngineWorker();
  }
  pumpEngineQueue();

  return {
    cancel() {
      if (task.cancelled) return;
      task.cancelled = true;
      const queuedAt = taskQueue.indexOf(task);
      if (queuedAt >= 0) {
        taskQueue.splice(queuedAt, 1);
        return;
      }
      if (activeTask === task) {
        activeTask = null;
        // Termination is the only reliable interruption for the current
        // synchronous search. The next queued task gets a clean worker.
        resetEngineWorker();
        pumpEngineQueue();
      }
    }
  };
}
