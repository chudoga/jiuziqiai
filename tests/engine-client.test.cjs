'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const source = fs.readFileSync(path.join(__dirname, '../js/services/engine-client.js'), 'utf8');
const wait = ms => new Promise(resolve => setTimeout(resolve, ms));

function createEngineContext({ readyTimeoutMs = 8000 } = {}) {
  class FakeWorker {
    static instances = [];
    static readyModes = [];
    static readyProtocols = [];
    constructor(url) {
      this.url = String(url);
      this.messages = [];
      this.terminated = false;
      FakeWorker.instances.push(this);
      const shouldReady = FakeWorker.readyModes.length ? FakeWorker.readyModes.shift() : true;
      const protocol = FakeWorker.readyProtocols.length ? FakeWorker.readyProtocols.shift() : 1;
      setTimeout(() => {
        if (shouldReady && !this.terminated && this.onmessage) this.onmessage({ data: { ready: true, protocol } });
      }, 0);
    }
    postMessage(message) {
      this.messages.push(message);
      const delay = message.job.type === 'ai' ? 80 : message.job.type === 'review' ? 40 : 2;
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
  const configuredSource = source.replace('const ENGINE_READY_TIMEOUT = 8000;', 'const ENGINE_READY_TIMEOUT = ' + Number(readyTimeoutMs) + ';');
  vm.runInContext(configuredSource, context, { filename: 'engine-client.js', timeout: 5000 });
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


test('Worker ready handshake timeout terminates the instance and a later task can recover', async () => {
  const { context, FakeWorker } = createEngineContext({ readyTimeoutMs: 20 });
  FakeWorker.readyModes = [false, true];
  const compute = vm.runInContext('compute', context);
  const timedOut = await new Promise(resolve => compute({ type: 'review' }, resolve));
  assert.equal(timedOut, null);
  assert.equal(FakeWorker.instances[0].terminated, true);
  assert.equal(vm.runInContext('getEngineDiagnostics().state', context), 'idle');

  const recovered = await new Promise(resolve => compute({ type: 'eval' }, resolve));
  assert.equal(recovered, 'eval');
  assert.equal(FakeWorker.instances.length, 2);
});

test('Worker protocol mismatch is rejected and the next Worker can recover', async () => {
  const { context, FakeWorker } = createEngineContext();
  FakeWorker.readyProtocols = [99, 1];
  const compute = vm.runInContext('compute', context);
  const incompatible = await new Promise(resolve => compute({ type: 'review' }, resolve));
  assert.equal(incompatible, null);
  assert.equal(FakeWorker.instances[0].terminated, true);

  const recovered = await new Promise(resolve => compute({ type: 'ai' }, resolve));
  assert.equal(recovered, 'ai');
  assert.equal(FakeWorker.instances.length, 2);
});

test('messageerror releases the active task and allows a fresh Worker to recover', async () => {
  const { context, FakeWorker } = createEngineContext();
  const compute = vm.runInContext('compute', context);
  const failed = new Promise(resolve => compute({ type: 'review' }, resolve));
  await wait(10);
  const worker = FakeWorker.instances[0];
  worker.onmessageerror({ message: 'simulated decode failure', preventDefault() {} });
  assert.equal(await failed, null);
  assert.equal(worker.terminated, true);

  const recovered = await new Promise(resolve => compute({ type: 'eval' }, resolve));
  assert.equal(recovered, 'eval');
  assert.equal(FakeWorker.instances.length, 2);
});

test('queued tasks can be cancelled without disturbing the active task', async () => {
  const { context, FakeWorker } = createEngineContext();
  const compute = vm.runInContext('compute', context);
  const first = new Promise(resolve => compute({ type: 'ai' }, resolve));
  await wait(10);
  let cancelledCallbackCalled = false;
  const cancelled = compute({ type: 'eval' }, () => { cancelledCallbackCalled = true; });
  const retained = new Promise(resolve => compute({ type: 'review' }, resolve));
  cancelled.cancel();

  assert.equal(await first, 'ai');
  assert.equal(await retained, 'review');
  assert.equal(cancelledCallbackCalled, false);
  assert.deepEqual(FakeWorker.instances[0].messages.map(x => x.job.type), ['ai', 'review']);
  assert.equal(vm.runInContext('getEngineDiagnostics().queuedTasks', context), 0);
});

test('equal-priority queued tasks preserve FIFO order and stale duplicate replies are ignored', async () => {
  const { context, FakeWorker } = createEngineContext();
  const compute = vm.runInContext('compute', context);
  const results = [];
  const first = new Promise(resolve => compute({ type: 'ai' }, value => { results.push(value); resolve(value); }));
  await wait(10);
  const second = new Promise(resolve => compute({ type: 'eval' }, value => { results.push(value); resolve(value); }));
  const third = new Promise(resolve => compute({ type: 'eval' }, value => { results.push(value); resolve(value); }));

  assert.equal(await first, 'ai');
  assert.equal(await second, 'eval');
  assert.equal(await third, 'eval');
  assert.deepEqual(results, ['ai', 'eval', 'eval']);
  const worker = FakeWorker.instances[0];
  const lastMessage = worker.messages[worker.messages.length - 1];
  worker.onmessage({ data: { id: lastMessage.id, generation: lastMessage.generation, result: 'duplicate' } });
  worker.onmessage({ data: { id: lastMessage.id + 100, generation: lastMessage.generation - 1, result: 'stale' } });
  assert.deepEqual(results, ['ai', 'eval', 'eval']);
  assert.deepEqual(worker.messages.map(x => x.job.type), ['review', 'eval', 'eval']);
});
