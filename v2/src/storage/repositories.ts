import { Game } from '../domain/game';
import { parseFEN } from '../domain/fen';
import type { GameResult, MoveRecord } from '../domain/types';
import type { JiuziqiDatabase } from './database';
import type {
  GameSaveRecord,
  MatchRecord,
  PuzzleRecord,
  ResearchBranchRecord,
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

  async saveBranch(record: ResearchBranchRecord): Promise<void> {
    if (!record.id.trim() || !record.researchId.trim()) {
      throw new Error('Research and branch ids are required');
    }
    Game.deserialize(record.serialized);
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

export class SettingsRepository {
  constructor(private readonly database: JiuziqiDatabase) {}

  async get<T>(key: string, fallback: T): Promise<T> {
    const record = await this.database.get('settings', key);
    return record ? (record.value as T) : fallback;
  }

  async set<T>(key: string, value: T): Promise<void> {
    if (!key.trim()) throw new Error('Setting key is required');
    const record: SettingRecord = { key, value, updatedAt: Date.now() };
    await this.database.put('settings', record);
  }

  async delete(key: string): Promise<void> {
    await this.database.delete('settings', key);
  }
}
