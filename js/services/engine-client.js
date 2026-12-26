'use strict';

// One reusable Worker owns all engine work. The search itself is synchronous,
// so cancelling an active search still requires terminating that Worker.
let engineWorker = null;
let workerReadyPromise = null;
let rejectEngineReady = null;
let workerReadyTimer = null;
let workerReady = false;
let activeTask = null;
let taskQueue = [];
let nextTaskId = 1;
let nextTaskOrder = 1;
let engineGeneration = 0;
const ENGINE_READY_TIMEOUT = 8000;

function publishEngineAction(action, payload) {
  if (typeof AppState !== 'undefined') { try { AppState.dispatch(action, payload); } catch (error) {} }
}
function finishPublishedTask(task, workerReadyAfter = false) {
  if (!task || !task.statePublished) return;
  task.statePublished = false;
  publishEngineAction('ENGINE_TASK_FINISHED', { taskId: task.id, workerReady: workerReadyAfter });
}
function clearTaskTimer(task) {
  if (task && task.timer) {
    clearTimeout(task.timer);
    task.timer = null;
  }
}

function resetEngineWorker(reason) {
  const old = engineWorker;
  const rejectPending = rejectEngineReady;
  engineGeneration++;
  publishEngineAction('ENGINE_WORKER_RESET', { generation: engineGeneration });
  engineWorker = null;
  workerReady = false;
  workerReadyPromise = null;
  rejectEngineReady = null;
  if (workerReadyTimer) {
    clearTimeout(workerReadyTimer);
    workerReadyTimer = null;
  }
  if (rejectPending) rejectPending(reason || new Error('引擎 Worker 已重置'));
  if (old) {
    old.onmessage = null;
    old.onerror = null;
    old.onmessageerror = null;
    old.terminate();
  }
}

function ensureEngineWorker() {
  if (engineWorker && workerReady) return Promise.resolve(engineWorker);
  if (workerReadyPromise) return workerReadyPromise;

  const generation = engineGeneration;
  let instance;
  let resolveReady;
  let rejectReady;
  const promise = new Promise((resolve, reject) => {
    resolveReady = resolve;
    rejectReady = reject;
    try {
      instance = new Worker(new URL('./js/engine-worker.js', document.baseURI));
    } catch (error) {
      reject(error);
      return;
    }

    engineWorker = instance;
    rejectEngineReady = reject;
    workerReadyTimer = setTimeout(() => {
      if (engineWorker !== instance || workerReady) return;
      const error = new Error('引擎初始化超时');
      resetEngineWorker(error);
      reject(error);
    }, ENGINE_READY_TIMEOUT);

    instance.onmessage = event => {
      const data = event.data || {};
      if (data.ready) {
        if (engineWorker !== instance || generation !== engineGeneration) return;
        if (data.protocol !== 1) {
          const error = new Error('引擎 Worker 通信协议不兼容');
          resetEngineWorker(error);
          reject(error);
          return;
        }
        if (workerReadyTimer) {
          clearTimeout(workerReadyTimer);
          workerReadyTimer = null;
        }
        workerReady = true;
        workerReadyPromise = null;
        rejectEngineReady = null;
        resolve(instance);
        pumpEngineQueue();
        return;
      }

      const task = activeTask;
      if (!task || task.id !== data.id || task.generation !== data.generation || task.cancelled) return;
      if (data.started) return;
      if (Object.prototype.hasOwnProperty.call(data, 'progress')) {
        if (task.progress) {
          try { task.progress(data.progress); } catch (error) {}
        }
        return;
      }

      clearTaskTimer(task);
      activeTask = null;
      finishPublishedTask(task, true);
      try {
        task.done(data.error ? null : data.result, data.error ? new Error(String(data.error)) : null);
      } catch (error) {}
      pumpEngineQueue();
    };

    const failWorker = event => {
      if (event && typeof event.preventDefault === 'function') event.preventDefault();
      if (engineWorker !== instance || generation !== engineGeneration) return;
      const task = activeTask;
      activeTask = null;
      clearTaskTimer(task);
      const error = new Error(event && event.message ? event.message : '引擎 Worker 通信失败');
      resetEngineWorker(error);
      if (task && !task.cancelled) {
        try { task.done(null, error); } catch (callbackError) {}
      }
      pumpEngineQueue();
    };
    instance.onerror = failWorker;
    instance.onmessageerror = failWorker;
  });

  workerReadyPromise = promise;
  promise.catch(() => {
    if (workerReadyPromise === promise) workerReadyPromise = null;
  });
  return promise;
}

function taskPriority(job) {
  if (job && job.type === 'ai') return 100;
  if (job && job.type === 'puzzle') return job.kind === 'defend' ? 95 : 85;
  if (job && job.type === 'multipv') return 70;
  if (job && job.type === 'eval') return 45;
  if (job && job.type === 'review') return 10;
  return 30;
}

function taskTimeout(job) {
  const requested = Number(job && job.millis);
  if (!Number.isFinite(requested) || requested <= 0) return 30000;
  return Math.max(10000, Math.min(120000, requested * 5 + 5000));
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
    task.generation = engineGeneration;
    task.statePublished = true;
    publishEngineAction('ENGINE_TASK_STARTED', { taskId: task.id, generation: task.generation,
      purpose: task.context.purpose, sessionId: task.context.sessionId, positionKey: task.context.positionKey });
    task.timer = setTimeout(() => {
      if (activeTask !== task) return;
      activeTask = null;
      const error = new Error('引擎计算超时');
      resetEngineWorker(error);
      if (!task.cancelled) {
        try { task.done(null, error); } catch (callbackError) {}
      }
      pumpEngineQueue();
    }, taskTimeout(task.job));
    try {
      instance.postMessage({ id: task.id, generation: task.generation, job: task.job });
    } catch (error) {
      activeTask = null;
      clearTaskTimer(task);
      resetEngineWorker(error);
      if (!task.cancelled) {
        try { task.done(null, error); } catch (callbackError) {}
      }
      pumpEngineQueue();
    }
  }).catch(error => {
    if (activeTask === task) {
      activeTask = null;
      clearTaskTimer(task);
      if (!task.cancelled) {
        try { task.done(null, error); } catch (callbackError) {}
      }
    }
    pumpEngineQueue();
  });
}

function prepareEngine() {
  return ensureEngineWorker().then(() => true);
}

function compute(job, done, progress, context = {}) {
  const taskContext = context && typeof context === 'object' ? context : {};
  const task = {
    id: nextTaskId++,
    order: nextTaskOrder++,
    job,
    done: typeof done === 'function' ? done : () => {},
    progress,
    context: {
      purpose: typeof taskContext.purpose === 'string' ? taskContext.purpose : String(job && job.type || 'engine'),
      sessionId: typeof taskContext.sessionId === 'string' || Number.isFinite(taskContext.sessionId) ? taskContext.sessionId : null,
      positionKey: typeof taskContext.positionKey === 'string' ? taskContext.positionKey.slice(0, 4096) : null
    },
    statePublished: false,
    priority: taskPriority(job),
    cancelled: false,
    generation: -1,
    timer: null
  };
  taskQueue.push(task);

  // The single synchronous search cannot be interrupted by a message. Retire
  // the old Worker safely, invalidate its generation, then resume queued work.
  if (activeTask && task.priority > activeTask.priority) {
    const interrupted = activeTask;
    interrupted.cancelled = true;
    clearTaskTimer(interrupted);
    activeTask = null;
    resetEngineWorker(new Error('低优先级任务被更高优先级任务抢占'));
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
        clearTaskTimer(task);
        resetEngineWorker(new Error('计算任务已取消'));
        pumpEngineQueue();
      }
    }
  };
}

function getEngineDiagnostics() {
  return {
    state: workerReady ? (activeTask ? 'busy' : 'ready') : workerReadyPromise ? 'starting' : 'idle',
    generation: engineGeneration,
    activeTaskId: activeTask ? activeTask.id : null,
    queuedTasks: taskQueue.length
  };
}
