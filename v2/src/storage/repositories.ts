import { Game } from '../domain/game';
import { parseFEN } from '../domain/fen';
import type { GameResult, MoveRecord } from '../domain/types';
import type { JiuziqiDatabase } from './database';
import type {
  GameSaveRecord,
  MatchRecord,
  PuzzleRecord,
  ResearchArchivePayload,
  ResearchBranchRecord,
  ResearchWorkspaceRecord,
  SettingRecord,
} from './types';

export class GameRepository {
  constructor(private readonly database: JiuziqiDatabase) {}

  async save(id: string, name: string, serialized: string): Promise<GameSaveRecord> {
    if (!id.trim() || !name.trim()) throw new Error('Game id and name are required');
    Game.deserialize(serialized);
    const previous = await this.database.get('games', id);
    const now = Date.now();
    const record: GameSaveRecord = {
      id,
      name,
      format: 'jiuziqi-v2-game',
      schemaVersion: 1,
      serialized,
      createdAt: previous?.createdAt ?? now,
      updatedAt: now,
    };
    await this.database.put('games', record);
    return record;
  }

  async load(id: string): Promise<Game | null> {
    const record = await this.database.get('games', id);
    if (!record) return null;
    if (record.format !== 'jiuziqi-v2-game' || record.schemaVersion !== 1) {
      throw new Error('Saved game format is not supported');
    }
    return Game.deserialize(record.serialized);
  }

  async getRecord(id: string): Promise<GameSaveRecord | null> {
    return this.database.get('games', id);
  }

  async list(): Promise<GameSaveRecord[]> {
    const records = await this.database.getAll('games');
    for (const record of records) {
      if (record.format !== 'jiuziqi-v2-game' || record.schemaVersion !== 1) {
        throw new Error('Saved game format is not supported');
      }
      Game.deserialize(record.serialized);
    }
    return records.sort((a, b) => b.updatedAt - a.updatedAt);
  }

  async delete(id: string): Promise<void> {
    await this.database.delete('games', id);
  }
}

export class MatchRepository {
  constructor(private readonly database: JiuziqiDatabase) {}

  async save(record: MatchRecord): Promise<void> {
    if (!record.id.trim()) throw new Error('Match id is required');
    if (!Array.isArray(record.moves) || !record.moves.every((move) => this.isMoveRecord(move))) {
      throw new Error('Match contains an invalid move record');
    }
    await this.database.put('records', {
      ...record,
      moves: record.moves.map((move) => ({ ...move })),
      result: record.result ? { ...record.result } as GameResult : null,
    });
  }

  async list(): Promise<MatchRecord[]> {
    const records = await this.database.getAll('records');
    return records.sort((a, b) => b.startedAt - a.startedAt);
  }

  async delete(id: string): Promise<void> {
    await this.database.delete('records', id);
  }

  private isMoveRecord(value: unknown): value is MoveRecord {
    if (!value || typeof value !== 'object' || Array.isArray(value)) return false;
    const item = value as Record<string, unknown>;
    const isPoint = (point: unknown): boolean =>
      Number.isInteger(point) && Number(point) >= 0 && Number(point) < 24;
    return (
      (item.player === 1 || item.player === 2) &&
      (item.kind === 'place' || item.kind === 'move') &&
      (item.from === null || isPoint(item.from)) &&
      isPoint(item.to) &&
      (item.remove === null || isPoint(item.remove)) &&
      ((item.kind === 'place' && item.from === null) ||
        (item.kind === 'move' && isPoint(item.from)))
    );
  }
}

export class PuzzleRepository {
  constructor(private readonly database: JiuziqiDatabase) {}

  async save(record: PuzzleRecord): Promise<void> {
    if (!record.id.trim() || !record.title.trim()) throw new Error('Puzzle id and title are required');
    parseFEN(record.fen);
    await this.database.put('puzzles', { ...record, solution: record.solution.map((move) => ({ ...move })) });
  }

  async get(id: string): Promise<PuzzleRecord | null> {
    const record = await this.database.get('puzzles', id);
    if (record) parseFEN(record.fen);
    return record;
  }

  async list(): Promise<PuzzleRecord[]> {
    const records = await this.database.getAll('puzzles');
    for (const record of records) parseFEN(record.fen);
    return records;
  }

  async delete(id: string): Promise<void> {
    await this.database.delete('puzzles', id);
  }
}

export class ResearchRepository {
  constructor(private readonly database: JiuziqiDatabase) {}

  private workspaceKey(id: string): string {
    return 'research-workspace:' + id;
  }

  async saveWorkspace(record: ResearchWorkspaceRecord): Promise<void> {
    if (!record.id.trim() || !record.name.trim()) {
      throw new Error('Research id and name are required');
    }
    if (!Number.isInteger(record.anchorIndex) || record.anchorIndex < 0) {
      throw new Error('Research anchor index is invalid');
    }
    if (record.mode !== 'browse' && record.mode !== 'edit') throw new Error('Research mode is invalid');
    if (record.mode === 'edit' && !record.anchorSerialized) throw new Error('Branch trial requires an anchor position');
    Game.deserialize(record.mainlineSerialized);
    Game.deserialize(record.activeSerialized);
    if (record.anchorSerialized) Game.deserialize(record.anchorSerialized);
    if (record.activeBranchId) {
      const branches = await this.listBranches(record.id);
      if (!branches.some((branch) => branch.id === record.activeBranchId)) {
        throw new Error('Active research branch does not exist');
      }
    }
    const workspaceKey = this.workspaceKey(record.id);
    const existingWorkspace = await this.database.get('settings', workspaceKey);
    if (!existingWorkspace) {
      const workspaces = await this.listWorkspaces();
      if (workspaces.length >= 20) {
        const oldest = [...workspaces].sort((a, b) => a.createdAt - b.createdAt)[0];
        if (oldest) await this.deleteWorkspace(oldest.id);
      }
    }
    const setting: SettingRecord = {
      key: workspaceKey,
      value: { ...record, updatedAt: Date.now() },
      updatedAt: Date.now(),
    };
    await this.database.put('settings', setting);
  }

  async loadWorkspace(id: string): Promise<ResearchWorkspaceRecord | null> {
    const setting = await this.database.get('settings', this.workspaceKey(id));
    if (!setting || !setting.value || typeof setting.value !== 'object') return null;
    const record = setting.value as ResearchWorkspaceRecord;
    if (record.id !== id || typeof record.name !== 'string') throw new Error('Research workspace metadata is invalid');
    Game.deserialize(record.mainlineSerialized);
    Game.deserialize(record.activeSerialized);
    if (record.anchorSerialized) Game.deserialize(record.anchorSerialized);
    if (!Number.isInteger(record.anchorIndex) || record.anchorIndex < 0) {
      throw new Error('Research anchor index is invalid');
    }
    if (record.mode !== 'browse' && record.mode !== 'edit') throw new Error('Research mode is invalid');
    return record;
  }

  async listWorkspaces(): Promise<ResearchWorkspaceRecord[]> {
    const settings = await this.database.getAll('settings');
    const records: ResearchWorkspaceRecord[] = [];
    for (const setting of settings) {
      if (!setting.key.startsWith('research-workspace:') || !setting.value || typeof setting.value !== 'object') continue;
      const record = setting.value as ResearchWorkspaceRecord;
      try {
        if (record.id !== setting.key.slice('research-workspace:'.length)) continue;
        Game.deserialize(record.mainlineSerialized);
        Game.deserialize(record.activeSerialized);
        if (record.anchorSerialized) Game.deserialize(record.anchorSerialized);
        records.push(record);
      } catch {
        // Ignore corrupted workspace metadata in the manager list; it can still be deleted.
      }
    }
    return records.sort((a, b) => b.updatedAt - a.updatedAt);
  }

  async renameWorkspace(id: string, name: string): Promise<ResearchWorkspaceRecord> {
    const record = await this.loadWorkspace(id);
    if (!record) throw new Error('Research workspace does not exist');
    const updated = { ...record, name: name.trim().slice(0, 60), updatedAt: Date.now() };
    if (!updated.name) throw new Error('Research name cannot be empty');
    await this.saveWorkspace(updated);
    return updated;
  }

  async deleteWorkspace(id: string): Promise<void> {
    const allBranches = await this.database.getAll('branches');
    for (const branch of allBranches) {
      if (branch.researchId === id) await this.database.delete('branches', branch.id);
    }
    await this.database.delete('settings', this.workspaceKey(id));
  }

  async exportArchive(id: string): Promise<ResearchArchivePayload> {
    const workspace = await this.loadWorkspace(id);
    if (!workspace) throw new Error('Research workspace does not exist');
    return {
      format: 'jiuziqi-v2-research',
      schemaVersion: 1,
      createdAt: Date.now(),
      workspace,
      branches: await this.listBranches(id),
    };
  }

  async importArchive(payload: ResearchArchivePayload): Promise<ResearchWorkspaceRecord> {
    if (payload.format !== 'jiuziqi-v2-research' || payload.schemaVersion !== 1) {
      throw new Error('Unsupported research archive format');
    }
    const workspace = payload.workspace;
    if (!workspace || !workspace.id.trim() || !workspace.name.trim() || !Array.isArray(payload.branches)) {
      throw new Error('Research archive metadata is invalid');
    }
    Game.deserialize(workspace.mainlineSerialized);
    Game.deserialize(workspace.activeSerialized);
    if (workspace.anchorSerialized) Game.deserialize(workspace.anchorSerialized);
    const ids = new Set(payload.branches.map((branch) => branch.id));
    if (new Set(ids).size !== payload.branches.length) throw new Error('Duplicate research branch id');
    for (const branch of payload.branches) {
      if (!branch.id.trim() || branch.researchId !== workspace.id) {
        throw new Error('Research branch belongs to another workspace');
      }
      if (branch.parentId && !ids.has(branch.parentId)) {
        throw new Error('Research branch parent is missing');
      }
      Game.deserialize(branch.serialized);
    }
    if (workspace.activeBranchId && !ids.has(workspace.activeBranchId)) {
      throw new Error('Active branch is missing from the archive');
    }
    await this.deleteWorkspace(workspace.id);
    for (const branch of payload.branches) await this.saveBranch(branch);
    await this.saveWorkspace(workspace);
    return workspace;
  }

  async saveBranch(record: ResearchBranchRecord): Promise<void> {
    if (!record.id.trim() || !record.researchId.trim()) {
      throw new Error('Research and branch ids are required');
    }
    Game.deserialize(record.serialized);
    const existing = await this.database.get('branches', record.id);
    if (!existing) {
      const branches = await this.listBranches(record.researchId);
      if (branches.length >= 30) {
        const workspace = await this.loadWorkspace(record.researchId).catch(() => null);
        const activeId = workspace?.activeBranchId ?? null;
        const victim = branches.find((branch) => branch.id !== activeId) ?? branches[0];
        if (victim) {
          for (const child of branches.filter((branch) => branch.parentId === victim.id)) {
            await this.database.put('branches', {
              ...child,
              parentId: victim.parentId,
              updatedAt: Date.now(),
            });
          }
          if (record.parentId === victim.id) record = { ...record, parentId: victim.parentId };
          await this.database.delete('branches', victim.id);
        }
      }
    }
    await this.database.put('branches', record);
  }

  async listBranches(researchId: string): Promise<ResearchBranchRecord[]> {
    const records = await this.database.getAll('branches');
    const matching = records.filter((record) => record.researchId === researchId);
    for (const record of matching) Game.deserialize(record.serialized);
    return matching.sort((a, b) => a.createdAt - b.createdAt);
  }

  async deleteBranch(id: string): Promise<void> {
    await this.database.delete('branches', id);
  }
}

export interface SettingsWriteDiagnostics {
  pending: number;
  completed: number;
  failed: number;
  lastError: string | null;
}

interface SettingsWriteQueue {
  tail: Promise<void>;
  pending: number;
  completed: number;
  failed: number;
  lastError: string | null;
}

const settingsWriteQueues = new WeakMap<JiuziqiDatabase, SettingsWriteQueue>();

function settingsWriteQueue(database: JiuziqiDatabase): SettingsWriteQueue {
  let queue = settingsWriteQueues.get(database);
  if (!queue) {
    queue = { tail: Promise.resolve(), pending: 0, completed: 0, failed: 0, lastError: null };
    settingsWriteQueues.set(database, queue);
  }
  return queue;
}

export class SettingsRepository {
  private readonly queue: SettingsWriteQueue;

  constructor(private readonly database: JiuziqiDatabase) {
    this.queue = settingsWriteQueue(database);
  }

  async get<T>(key: string, fallback: T): Promise<T> {
    const record = await this.database.get('settings', key);
    return record ? (record.value as T) : fallback;
  }

  async set<T>(key: string, value: T): Promise<void> {
    if (!key.trim()) throw new Error('Setting key is required');
    const record: SettingRecord = { key, value, updatedAt: Date.now() };
    this.queue.pending += 1;
    const write = this.queue.tail.then(() => this.database.put('settings', record));
    this.queue.tail = write.then(
      () => { this.queue.completed += 1; },
      (error: unknown) => {
        this.queue.failed += 1;
        this.queue.lastError = error instanceof Error ? error.message : String(error);
      },
    );
    try {
      await write;
    } finally {
      this.queue.pending -= 1;
    }
  }

  /** Wait until all writes queued before this call have settled. */
  async flush(): Promise<SettingsWriteDiagnostics> {
    await this.queue.tail;
    return this.diagnostics();
  }

  diagnostics(): SettingsWriteDiagnostics {
    return {
      pending: this.queue.pending,
      completed: this.queue.completed,
      failed: this.queue.failed,
      lastError: this.queue.lastError,
    };
  }

  async delete(key: string): Promise<void> {
    await this.flush();
    await this.database.delete('settings', key);
  }
}
