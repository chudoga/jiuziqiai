import { runEngineJob } from './engine';
import { ENGINE_PROTOCOL_VERSION, type EngineWorkerRequest, type EngineWorkerResponse } from './protocol';

interface WorkerScope {
  postMessage(message: EngineWorkerResponse): void;
  onmessage: ((event: MessageEvent<EngineWorkerRequest>) => void) | null;
}

const scope = self as unknown as WorkerScope;
scope.postMessage({ type: 'ready', protocolVersion: ENGINE_PROTOCOL_VERSION });

scope.onmessage = (event) => {
  const request = event.data;
  scope.postMessage({
    type: 'started',
    id: request.id,
    generation: request.generation,
  });

  try {
    const result = runEngineJob(request.job, (lines) => {
      scope.postMessage({
        type: 'progress',
        id: request.id,
        generation: request.generation,
        lines,
      });
    });
    scope.postMessage({
      type: 'result',
      id: request.id,
      generation: request.generation,
      result,
    });
  } catch (error) {
    scope.postMessage({
      type: 'error',
      id: request.id,
      generation: request.generation,
      message: error instanceof Error ? error.message : String(error),
    });
  }
};
