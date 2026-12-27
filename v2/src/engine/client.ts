import { ENGINE_PROTOCOL_VERSION, type EngineWorkerRequest, type EngineWorkerResponse } from './protocol';
import type { EngineJob } from './engine';
import type { AnalysisLine } from './search';

export interface WorkerLike {
  onmessage: ((event: MessageEvent<EngineWorkerResponse>) => void) | null;
  onerror: ((event: ErrorEvent) => void) | null;
  onmessageerror: ((event: MessageEvent) => void) | null;
  postMessage(message: EngineWorkerRequest): void;
  terminate(): void;
}

export type WorkerFactory = () => WorkerLike;

export interface SubmitOptions {
  priority?: number;
  timeoutMs?: number;
  onProgress?: (lines: AnalysisLine[]) => void;
}

export interface TaskHandle<T = unknown> {
  id: string;
  promise: Promise<T>;
  cancel(): boolean;
}

export interface EngineClientStatus {
  workerReady: boolean;
  activeTaskId: string | null;
  queuedTasks: number;
  generation: number;
}

interface QueuedTask {
  id: string;
  order: number;
  priority: number;
  timeoutMs: number;
  job: EngineJob;
  resolve(value: unknown): void;
  reject(reason: Error): void;
  onProgress: ((lines: AnalysisLine[]) => void) | null;
  cancelled: boolean;
}

export interface EngineClientOptions {
  workerFactory?: WorkerFactory;
  readyTimeoutMs?: number;
  defaultTimeoutMs?: number;
}

function abortError(message: string): Error {
  const error = new Error(message);
  error.name = 'AbortError';
  return error;
}

function taskPriority(job: EngineJob): number {
  if (job.type === 'ai') return 100;
  if (job.type === 'puzzle' && job.kind === 'defend') return 95;
  if (job.type === 'puzzle') return 85;
  if (job.type === 'multipv') return 70;
  if (job.type === 'eval') return 45;
  return 30;
}

function taskTimeout(job: EngineJob, fallback: number): number {
  if (job.type === 'ai') {
    return Math.min(120_000, Math.max(10_000, 4500 * (job.timeScale ?? 1) * 5 + 5000));
  }
  if (job.type === 'eval' || job.type === 'multipv') {
    return Math.min(120_000, Math.max(10_000, job.millis * 5 + 5000));
  }
  return fallback;
}

function defaultWorkerFactory(): WorkerLike {
  return new Worker(new URL('./engine.worker.ts', import.meta.url), {
    type: 'module',
  }) as unknown as WorkerLike;
}

export class EngineClient {
  private readonly workerFactory: WorkerFactory;
  private readonly readyTimeoutMs: number;
  private readonly defaultTimeoutMs: number;
  private worker: WorkerLike | null = null;
  private ready = false;
  private readyPromise: Promise<void> | null = null;
  private resolveReady: (() => void) | null = null;
  private rejectReady: ((error: Error) => void) | null = null;
  private active: QueuedTask | null = null;
  private queue: QueuedTask[] = [];
  private readyTimer: ReturnType<typeof setTimeout> | null = null;
  private taskTimer: ReturnType<typeof setTimeout> | null = null;
  private generation = 0;
  private nextId = 0;
  private nextOrder = 0;
  private disposed = false;

  constructor(options: EngineClientOptions = {}) {
    this.workerFactory = options.workerFactory ?? defaultWorkerFactory;
    this.readyTimeoutMs = options.readyTimeoutMs ?? 8000;
    this.defaultTimeoutMs = options.defaultTimeoutMs ?? 30_000;
  }

  prepare(): Promise<void> {
    if (this.disposed) return Promise.reject(new Error('EngineClient 已释放'));
    return this.ensureWorker();
  }

  submit<T = unknown>(job: EngineJob, options: SubmitOptions = {}): TaskHandle<T> {
    if (this.disposed) {
      const promise = Promise.reject<T>(new Error('EngineClient 已释放'));
      return { id: 'disposed', promise, cancel: () => false };
    }

    let resolveTask: (value: unknown) => void = () => undefined;
    let rejectTask: (reason: Error) => void = () => undefined;
    const promise = new Promise<T>((resolve, reject) => {
      resolveTask = (value) => resolve(value as T);
      rejectTask = reject;
    });
    const task: QueuedTask = {
      id: 'engine-task-' + (++this.nextId),
      order: this.nextOrder++,
      priority: options.priority ?? taskPriority(job),
      timeoutMs: options.timeoutMs ?? taskTimeout(job, this.defaultTimeoutMs),
      job,
      resolve: resolveTask,
      reject: rejectTask,
      onProgress: options.onProgress ?? null,
      cancelled: false,
    };

    this.queue.push(task);
    this.sortQueue();

    if (this.active && task.priority > this.active.priority) {
      this.interruptActive('Engine task preempted by higher priority work');
    }
    this.pump();

    return {
      id: task.id,
      promise,
      cancel: () => this.cancel(task.id),
    };
  }

  cancel(taskId: string): boolean {
    const queuedIndex = this.queue.findIndex((task) => task.id === taskId);
    if (queuedIndex >= 0) {
      const [task] = this.queue.splice(queuedIndex, 1);
      if (task) {
        task.cancelled = true;
        task.reject(abortError('Engine task cancelled while queued'));
      }
      return true;
    }

    if (this.active?.id === taskId) {
      this.interruptActive('Engine task cancelled');
      this.pump();
      return true;
    }
    return false;
  }

  status(): EngineClientStatus {
    return {
      workerReady: this.ready,
      activeTaskId: this.active?.id ?? null,
      queuedTasks: this.queue.length,
      generation: this.generation,
    };
  }

  dispose(): void {
    if (this.disposed) return;
    this.disposed = true;
    const error = abortError('EngineClient disposed');
    const active = this.active;
    this.active = null;
    this.clearTaskTimer();
    active?.reject(error);
    for (const task of this.queue) task.reject(error);
    this.queue = [];
    this.resetWorker(error);
  }

  private sortQueue(): void {
    this.queue.sort((a, b) => b.priority - a.priority || a.order - b.order);
  }

  private pump(): void {
    if (this.disposed || this.active) return;

    while (this.queue.length > 0) {
      const task = this.queue.shift();
      if (!task || task.cancelled) continue;
      this.active = task;

      void this.ensureWorker()
        .then(() => {
          if (this.active !== task || task.cancelled || this.disposed) return;
          const worker = this.worker;
          if (!worker || !this.ready) throw new Error('Engine Worker 未就绪');

          const request: EngineWorkerRequest = {
            id: task.id,
            generation: this.generation,
            job: task.job,
          };
          this.taskTimer = setTimeout(
            () => this.timeoutActive(task),
            task.timeoutMs,
          );
          worker.postMessage(request);
        })
        .catch((error: unknown) => {
          if (this.active !== task) return;
          this.active = null;
          this.clearTaskTimer();
          task.reject(error instanceof Error ? error : new Error(String(error)));
          this.pump();
        });
      return;
    }
  }

  private ensureWorker(): Promise<void> {
    if (this.worker && this.ready) return Promise.resolve();
    if (this.readyPromise) return this.readyPromise;

    let worker: WorkerLike;
    try {
      worker = this.workerFactory();
    } catch (error) {
      return Promise.reject(error instanceof Error ? error : new Error(String(error)));
    }

    this.worker = worker;
    this.ready = false;
    const generation = this.generation;
    this.readyPromise = new Promise<void>((resolve, reject) => {
      this.resolveReady = resolve;
      this.rejectReady = reject;
    });

    worker.onmessage = (event) => this.handleMessage(worker, generation, event.data);
    worker.onerror = (event) => {
      this.handleWorkerFailure(worker, generation, new Error(event.message || 'Engine Worker error'));
    };
    worker.onmessageerror = () => {
      this.handleWorkerFailure(worker, generation, new Error('Engine Worker message could not be decoded'));
    };
    this.readyTimer = setTimeout(
      () => this.handleWorkerFailure(worker, generation, new Error('Engine Worker ready timeout')),
      this.readyTimeoutMs,
    );

    return this.readyPromise;
  }

  private handleMessage(
    worker: WorkerLike,
    generation: number,
    message: EngineWorkerResponse,
  ): void {
    if (worker !== this.worker || generation !== this.generation) return;

    if (message.type === 'ready') {
      if (message.protocolVersion !== ENGINE_PROTOCOL_VERSION) {
        this.handleWorkerFailure(
          worker,
          generation,
          new Error('Engine Worker protocol version mismatch'),
        );
        return;
      }
      this.clearReadyTimer();
      this.ready = true;
      const resolve = this.resolveReady;
      this.readyPromise = null;
      this.resolveReady = null;
      this.rejectReady = null;
      resolve?.();
      return;
    }

    const task = this.active;
    if (
      !task ||
      task.id !== message.id ||
      message.generation !== generation ||
      generation !== this.generation
    ) return;
    if (message.type === 'started') return;
    if (message.type === 'progress') {
      try {
        task.onProgress?.(message.lines);
      } catch {
        // Consumer progress callbacks must not break the worker task lifecycle.
      }
      return;
    }

    this.active = null;
    this.clearTaskTimer();
    if (message.type === 'result') task.resolve(message.result);
    else task.reject(new Error(message.message));
    this.pump();
  }

  private handleWorkerFailure(worker: WorkerLike, generation: number, error: Error): void {
    if (worker !== this.worker || generation !== this.generation) return;
    const active = this.active;
    this.active = null;
    this.resetWorker(error);
    active?.reject(error);
    this.pump();
  }

  private timeoutActive(task: QueuedTask): void {
    if (this.active !== task) return;
    this.active = null;
    const error = new Error('Engine task timed out');
    this.resetWorker(error);
    task.reject(error);
    this.pump();
  }

  private interruptActive(message: string): void {
    const active = this.active;
    if (!active) return;
    this.active = null;
    this.clearTaskTimer();
    const error = abortError(message);
    this.resetWorker(error);
    active.reject(error);
  }

  private resetWorker(error: Error): void {
    const worker = this.worker;
    this.worker = null;
    this.ready = false;
    this.clearReadyTimer();
    this.clearTaskTimer();
    const rejectReady = this.rejectReady;
    this.readyPromise = null;
    this.resolveReady = null;
    this.rejectReady = null;
    this.generation += 1;
    worker?.terminate();
    rejectReady?.(error);
  }

  private clearReadyTimer(): void {
    if (this.readyTimer !== null) clearTimeout(this.readyTimer);
    this.readyTimer = null;
  }

  private clearTaskTimer(): void {
    if (this.taskTimer !== null) clearTimeout(this.taskTimer);
    this.taskTimer = null;
  }
}
