'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const source = fs.readFileSync(path.join(__dirname, '../js/services/engine-client.js'), 'utf8');
const wait = ms => new Promise(resolve => setTimeout(resolve, ms));

function createEngineContext() {
  class FakeWorker {
    static instances = [];
    constructor(url) {
      this.url = String(url);
      this.messages = [];
      this.terminated = false;
      FakeWorker.instances.push(this);
      setTimeout(() => {
        if (!this.terminated && this.onmessage) this.onmessage({ data: { ready: true, protocol: 1 } });
      }, 0);
    }
    postMessage(message) {
      this.messages.push(message);
      const delay = message.job.type === 'review' ? 40 : 2;
      setTimeout(() => {
        if (!this.terminated && this.onmessage) {
          this.onmessage({ data: {
            id: message.id,
            generation: message.generation,
            result: message.job.type
          }});
        }
      }, delay);
    }
    terminate() { this.terminated = true; }
  }

  const context = vm.createContext({
    Worker: FakeWorker,
    URL,
    document: { baseURI: 'https://example.test/' },
    setTimeout,
    clearTimeout,
    Promise,
    console
  });
  vm.runInContext(source, context, { filename: 'engine-client.js', timeout: 5000 });
  return { context, FakeWorker };
}

test('higher-priority AI work safely preempts review and the ready Worker is reused', async () => {
  const { context, FakeWorker } = createEngineContext();
  const compute = vm.runInContext('compute', context);
  compute({ type: 'review' }, () => {});
  const result = await new Promise(resolve => compute({ type: 'ai' }, resolve));
  assert.equal(result, 'ai');
  assert.equal(FakeWorker.instances.length, 2);
  assert.equal(FakeWorker.instances[0].terminated, true);

  const reusedResult = await new Promise(resolve => compute({ type: 'eval' }, resolve));
  assert.equal(reusedResult, 'eval');
  assert.equal(FakeWorker.instances.length, 2);
  const diagnostics = vm.runInContext('getEngineDiagnostics()', context);
  assert.equal(diagnostics.state, 'ready');
  assert.equal(diagnostics.queuedTasks, 0);
});

test('cancelling an active task prevents its late result from reaching the callback', async () => {
  const { context, FakeWorker } = createEngineContext();
  const compute = vm.runInContext('compute', context);
  let called = false;
  const handle = compute({ type: 'review' }, () => { called = true; });
  await wait(10);
  handle.cancel();
  await wait(60);
  assert.equal(called, false);
  assert.equal(FakeWorker.instances[0].terminated, true);
});

test('Worker runtime failure releases the active task and allows a fresh Worker to recover', async () => {
  const { context, FakeWorker } = createEngineContext();
  const compute = vm.runInContext('compute', context);
  const resultPromise = new Promise(resolve => compute({ type: 'review' }, resolve));
  await wait(10);
  const failedWorker = FakeWorker.instances[0];
  assert.ok(failedWorker);
  failedWorker.onerror({ message: 'simulated Worker crash', preventDefault() {} });
  assert.equal(await resultPromise, null);
  assert.equal(failedWorker.terminated, true);

  const recovered = await new Promise(resolve => compute({ type: 'ai' }, resolve));
  assert.equal(recovered, 'ai');
  assert.equal(FakeWorker.instances.length, 2);
  assert.equal(vm.runInContext('getEngineDiagnostics().state', context), 'ready');
});

test('task timeout terminates a stuck Worker and retries on a clean instance', async () => {
  const { context, FakeWorker } = createEngineContext();
  await vm.runInContext('prepareEngine()', context);
  const stuckWorker = FakeWorker.instances[0];
  assert.ok(stuckWorker);
  stuckWorker.postMessage = () => {};
  vm.runInContext('taskTimeout = () => 25', context);

  const compute = vm.runInContext('compute', context);
  const result = await new Promise(resolve => compute({ type: 'review' }, resolve));
  assert.equal(result, null);
  assert.equal(stuckWorker.terminated, true);

  const recovered = await new Promise(resolve => compute({ type: 'eval' }, resolve));
  assert.equal(recovered, 'eval');
  assert.equal(FakeWorker.instances.length, 2);
});

test('engine task metadata is published to AppState and cleared after completion', async () => {
  const actions = [];
  const { context } = createEngineContext();
  context.AppState = { dispatch: (action, payload) => actions.push({ action, payload }) };
  const compute = vm.runInContext('compute', context);
  const result = await new Promise(resolve => compute(
    { type: 'multipv' }, resolve, null,
    { purpose: 'live-analysis', sessionId: 12, positionKey: 'board-key-12' }
  ));
  assert.equal(result, 'multipv');
  const started = actions.find(x => x.action === 'ENGINE_TASK_STARTED');
  const finished = actions.find(x => x.action === 'ENGINE_TASK_FINISHED');
  assert.equal(started.payload.purpose, 'live-analysis');
  assert.equal(started.payload.sessionId, 12);
  assert.equal(started.payload.positionKey, 'board-key-12');
  assert.equal(started.payload.taskId, finished.payload.taskId);
  assert.equal(finished.payload.workerReady, true);
});
test('cancelling a running task resets the published engine generation', async () => {
  const actions = [];
  const { context } = createEngineContext();
  context.AppState = { dispatch: (action, payload) => actions.push({ action, payload }) };
  const compute = vm.runInContext('compute', context);
  const handle = compute({ type: 'review' }, () => {}, null,
    { purpose: 'review', sessionId: 4, positionKey: 'review-position' });
  await wait(10);handle.cancel();
  assert.ok(actions.some(x => x.action === 'ENGINE_TASK_STARTED'));
  assert.ok(actions.some(x => x.action === 'ENGINE_WORKER_RESET'));
});
