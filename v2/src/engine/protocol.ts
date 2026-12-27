import type { AnalysisLine } from './search';
import type { EngineJob } from './engine';

export const ENGINE_PROTOCOL_VERSION = 2;

export interface EngineWorkerRequest {
  id: string;
  generation: number;
  job: EngineJob;
}

export type EngineWorkerResponse =
  | { type: 'ready'; protocolVersion: number }
  | { type: 'started'; id: string; generation: number }
  | { type: 'progress'; id: string; generation: number; lines: AnalysisLine[] }
  | { type: 'result'; id: string; generation: number; result: unknown }
  | { type: 'error'; id: string; generation: number; message: string };
