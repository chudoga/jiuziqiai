import { ref, shallowRef } from 'vue';
import { defineStore } from 'pinia';
import type { EngineClient, SubmitOptions, TaskHandle } from '../engine/client';
import type { EngineJob } from '../engine/engine';
import type { AnalysisLine } from '../engine/search';

export type EngineRuntimeStatus = 'idle' | 'starting' | 'ready' | 'running' | 'error';

export const useEngineRuntimeStore = defineStore('engineRuntime', () => {
  const status = ref<EngineRuntimeStatus>('idle');
  const activeTaskId = ref<string | null>(null);
  const queuedTasks = ref(0);
  const generation = ref(0);
  const lastError = ref<string | null>(null);
  const progress = shallowRef<AnalysisLine[]>([]);
  let client: EngineClient | null = null;

  function syncClientStatus(): void {
    if (!client) return;
    const current = client.status();
    activeTaskId.value = current.activeTaskId;
    queuedTasks.value = current.queuedTasks;
    generation.value = current.generation;
    if (current.activeTaskId) status.value = 'running';
    else if (status.value === 'running') status.value = current.workerReady ? 'ready' : 'idle';
  }

  function bindClient(engineClient: EngineClient): void {
    client = engineClient;
    lastError.value = null;
    status.value = 'idle';
    syncClientStatus();
  }

  async function prepare(): Promise<void> {
    if (!client) throw new Error('EngineClient has not been bound');
    status.value = 'starting';
    lastError.value = null;
    try {
      await client.prepare();
      status.value = 'ready';
      syncClientStatus();
    } catch (error) {
      lastError.value = error instanceof Error ? error.message : String(error);
      status.value = 'error';
      throw error;
    }
  }

  function submit<T = unknown>(job: EngineJob, options: SubmitOptions = {}): TaskHandle<T> {
    if (!client) throw new Error('EngineClient has not been bound');
    lastError.value = null;
    const handle = client.submit<T>(job, {
      ...options,
      onProgress: (lines) => {
        progress.value = lines.map((line) => ({ ...line, pv: line.pv.map((move) => ({ ...move })) }));
        options.onProgress?.(lines);
        syncClientStatus();
      },
    });
    status.value = 'running';
    syncClientStatus();
    void handle.promise
      .then(() => {
        syncClientStatus();
      })
      .catch((error: unknown) => {
        lastError.value = error instanceof Error ? error.message : String(error);
        syncClientStatus();
        if (lastError.value && !lastError.value.includes('cancelled') && !lastError.value.includes('preempted')) {
          status.value = 'error';
        }
      });
    return handle;
  }

  function cancel(taskId: string): boolean {
    if (!client) return false;
    const cancelled = client.cancel(taskId);
    syncClientStatus();
    return cancelled;
  }

  function clearProgress(): void {
    progress.value = [];
  }

  return {
    status,
    activeTaskId,
    queuedTasks,
    generation,
    lastError,
    progress,
    bindClient,
    prepare,
    submit,
    cancel,
    clearProgress,
  };
});
