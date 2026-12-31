import { beforeEach, describe, expect, it } from 'vitest';
import { EngineClient, type WorkerLike } from '../../../src/engine/client';
import type { EngineWorkerRequest, EngineWorkerResponse } from '../../../src/engine/protocol';

interface FakeWorkerOptions {
  autoReady?: boolean;
  protocolVersion?: number;
  autoResult?: boolean;
}

class FakeWorker implements WorkerLike {
  onmessage: ((event: MessageEvent<EngineWorkerResponse>) => void) | null = null;
  onerror: ((event: ErrorEvent) => void) | null = null;
  onmessageerror: ((event: MessageEvent) => void) | null = null;
  readonly requests: EngineWorkerRequest[] = [];
  terminated = false;
  private readonly options: Required<FakeWorkerOptions>;

  constructor(options: FakeWorkerOptions = {}) {
    this.options = {
      autoReady: options.autoReady ?? true,
      protocolVersion: options.protocolVersion ?? 2,
      autoResult: options.autoResult ?? true,
    };
    if (this.options.autoReady) {
      queueMicrotask(() => {
        this.emit({ type: 'ready', protocolVersion: this.options.protocolVersion });
      });
    }
  }

  postMessage(message: EngineWorkerRequest): void {
    this.requests.push(message);
    if (this.options.autoResult) {
      queueMicrotask(() => {
        this.emit({
          type: 'result',
          id: message.id,
          generation: message.generation,
          result: 'ok:' + message.job.type,
        });
      });
    }
  }

  terminate(): void {
    this.terminated = true;
  }

  emit(message: EngineWorkerResponse): void {
    this.onmessage?.({ data: message } as MessageEvent<EngineWorkerResponse>);
  }

  failMessage(): void {
    this.onmessageerror?.({} as MessageEvent);
  }

  failWorker(): void {
    this.onerror?.({ message: 'fake worker failure' } as ErrorEvent);
  }
}

const evalJob = { type: 'eval', save: '{}', depth: 2, millis: 50 } as const;
const puzzleJob = { type: 'puzzle', kind: 'winning', own: 3, opponent: 7, movesLeft: 2 } as const;

async function waitFor(predicate: () => boolean): Promise<void> {
  for (let attempt = 0; attempt < 30; attempt += 1) {
    if (predicate()) return;
    await new Promise((resolve) => setTimeout(resolve, 0));
  }
  throw new Error('condition not reached in test');
}

describe('EngineClient worker lifecycle', () => {
  let workers: FakeWorker[];

  beforeEach(() => {
    workers = [];
  });

  it('reuses one ready worker and preserves FIFO order for equal priorities', async () => {
    const client = new EngineClient({
      workerFactory: () => {
        const worker = new FakeWorker();
        workers.push(worker);
        return worker;
      },
    });
    const first = client.submit(evalJob);
    const second = client.submit(evalJob);

    await expect(Promise.all([first.promise, second.promise])).resolves.toEqual([
      'ok:eval',
      'ok:eval',
    ]);
    expect(workers).toHaveLength(1);
    expect(workers[0]?.requests.map((request) => request.id)).toEqual([first.id, second.id]);
    client.dispose();
  });

  it('preempts lower-priority active work and starts the higher-priority task on a fresh worker', async () => {
    const client = new EngineClient({
      workerFactory: () => {
        const worker = new FakeWorker({ autoResult: workers.length > 0 });
        workers.push(worker);
        return worker;
      },
    });
    const low = client.submit(evalJob, { timeoutMs: 1000 });
    await waitFor(() => (workers[0]?.requests.length ?? 0) === 1);
    const high = client.submit(
      { type: 'ai', save: '{}', level: 1 },
      { timeoutMs: 1000 },
    );

    await expect(low.promise).rejects.toMatchObject({ name: 'AbortError' });
    await expect(high.promise).resolves.toBe('ok:ai');
    expect(workers[0]?.terminated).toBe(true);
    expect(workers).toHaveLength(2);
    client.dispose();
  });

  it('cancels a queued task without interrupting the active task', async () => {
    const client = new EngineClient({
      workerFactory: () => {
        const worker = new FakeWorker({ autoResult: false });
        workers.push(worker);
        return worker;
      },
    });
    const active = client.submit(evalJob, { timeoutMs: 1000 });
    await waitFor(() => (workers[0]?.requests.length ?? 0) === 1);
    const queued = client.submit(evalJob, { timeoutMs: 1000 });

    expect(queued.cancel()).toBe(true);
    await expect(queued.promise).rejects.toMatchObject({ name: 'AbortError' });
    expect(workers[0]?.terminated).toBe(false);
    workers[0]?.emit({
      type: 'result',
      id: active.id,
      generation: workers[0]?.requests[0]?.generation ?? 0,
      result: 'active-finished',
    });
    await expect(active.promise).resolves.toBe('active-finished');
    client.dispose();
  });

  it('dispose terminates the worker and rejects active and queued work', async () => {
    const client = new EngineClient({
      workerFactory: () => {
        const worker = new FakeWorker({ autoResult: false });
        workers.push(worker);
        return worker;
      },
    });
    const active = client.submit(evalJob, { timeoutMs: 1000 });
    await waitFor(() => (workers[0]?.requests.length ?? 0) === 1);
    const queued = client.submit(puzzleJob, { timeoutMs: 1000 });
    const activeRejected = expect(active.promise).rejects.toMatchObject({ name: 'AbortError' });
    const queuedRejected = expect(queued.promise).rejects.toMatchObject({ name: 'AbortError' });

    client.dispose();
    await Promise.all([activeRejected, queuedRejected]);
    expect(workers[0]?.terminated).toBe(true);
    expect(client.status()).toMatchObject({
      workerReady: false,
      activeTaskId: null,
      queuedTasks: 0,
    });
  });

  it('recovers after a worker ready timeout and runs the next queued task', async () => {
    const client = new EngineClient({
      readyTimeoutMs: 10,
      workerFactory: () => {
        const worker = new FakeWorker({ autoReady: workers.length > 0 });
        workers.push(worker);
        return worker;
      },
    });
    const first = client.submit(evalJob, { timeoutMs: 1000 });
    const second = client.submit(evalJob, { timeoutMs: 1000 });

    await expect(first.promise).rejects.toThrow(/ready timeout/);
    await expect(second.promise).resolves.toBe('ok:eval');
    expect(workers).toHaveLength(2);
    expect(workers[0]?.terminated).toBe(true);
    client.dispose();
  });

  it('rejects protocol mismatch and recovers with a new worker', async () => {
    const client = new EngineClient({
      workerFactory: () => {
        const worker = new FakeWorker({ protocolVersion: workers.length === 0 ? 1 : 2 });
        workers.push(worker);
        return worker;
      },
    });
    const first = client.submit(evalJob, { timeoutMs: 1000 });
    const second = client.submit(evalJob, { timeoutMs: 1000 });

    await expect(first.promise).rejects.toThrow(/protocol version mismatch/);
    await expect(second.promise).resolves.toBe('ok:eval');
    expect(workers).toHaveLength(2);
    client.dispose();
  });

  it('releases active work and rebuilds after messageerror', async () => {
    const client = new EngineClient({
      workerFactory: () => {
        const worker = new FakeWorker({ autoResult: workers.length > 0 });
        workers.push(worker);
        return worker;
      },
    });
    const first = client.submit(evalJob, { timeoutMs: 1000 });
    await waitFor(() => (workers[0]?.requests.length ?? 0) === 1);
    workers[0]?.failMessage();

    await expect(first.promise).rejects.toThrow(/could not be decoded/);
    const second = client.submit(puzzleJob, { timeoutMs: 1000 });
    await expect(second.promise).resolves.toBe('ok:puzzle');
    expect(workers).toHaveLength(2);
    client.dispose();
  });

  it('ignores late results from a terminated worker generation', async () => {
    const client = new EngineClient({
      workerFactory: () => {
        const worker = new FakeWorker({ autoResult: workers.length > 0 });
        workers.push(worker);
        return worker;
      },
    });
    const first = client.submit(evalJob, { timeoutMs: 1000 });
    await waitFor(() => (workers[0]?.requests.length ?? 0) === 1);
    first.cancel();
    await expect(first.promise).rejects.toMatchObject({ name: 'AbortError' });

    const second = client.submit(puzzleJob, { timeoutMs: 1000 });
    workers[0]?.emit({
      type: 'result',
      id: first.id,
      generation: workers[0]?.requests[0]?.generation ?? 0,
      result: 'stale',
    });
    await expect(second.promise).resolves.toBe('ok:puzzle');
    client.dispose();
  });
  it('times out a stalled task, terminates its worker and continues the queue', async () => {
    const client = new EngineClient({
      workerFactory: () => {
        const worker = new FakeWorker({ autoResult: workers.length > 0 });
        workers.push(worker);
        return worker;
      },
    });
    const first = client.submit(evalJob, { timeoutMs: 20 });
    await waitFor(() => (workers[0]?.requests.length ?? 0) === 1);
    const second = client.submit(evalJob, { timeoutMs: 1000 });

    await expect(first.promise).rejects.toThrow(/timed out/);
    await expect(second.promise).resolves.toBe('ok:eval');
    expect(workers[0]?.terminated).toBe(true);
    client.dispose();
  });

  it('recovers after a worker runtime error', async () => {
    const client = new EngineClient({
      workerFactory: () => {
        const worker = new FakeWorker({ autoResult: workers.length > 0 });
        workers.push(worker);
        return worker;
      },
    });
    const first = client.submit(evalJob, { timeoutMs: 1000 });
    await waitFor(() => (workers[0]?.requests.length ?? 0) === 1);
    workers[0]?.failWorker();

    await expect(first.promise).rejects.toThrow(/fake worker failure/);
    const second = client.submit(puzzleJob, { timeoutMs: 1000 });
    await expect(second.promise).resolves.toBe('ok:puzzle');
    expect(workers).toHaveLength(2);
    client.dispose();
  });

});
