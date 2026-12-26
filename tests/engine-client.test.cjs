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
