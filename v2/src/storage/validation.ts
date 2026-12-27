import { Game } from '../domain/game';
import { parseFEN } from '../domain/fen';
import type { MoveRecord } from '../domain/types';
import type { ArchiveRecord, BackupPayload, BackupStores } from './types';

function record(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

function nonEmptyString(value: unknown): value is string {
  return typeof value === 'string' && value.trim().length > 0;
}

function finiteTimestamp(value: unknown): value is number {
  return typeof value === 'number' && Number.isFinite(value) && value >= 0;
}

function validMove(value: unknown): value is MoveRecord {
  if (!record(value)) return false;
  const isPoint = (point: unknown): boolean =>
    Number.isInteger(point) && Number(point) >= 0 && Number(point) < 24;
  return (
    (value.player === 1 || value.player === 2) &&
    (value.kind === 'place' || value.kind === 'move') &&
    (value.from === null || isPoint(value.from)) &&
    isPoint(value.to) &&
    (value.remove === null || isPoint(value.remove)) &&
    ((value.kind === 'place' && value.from === null) ||
      (value.kind === 'move' && isPoint(value.from)))
  );
}

function validateUniqueIds(items: readonly unknown[], label: string): void {
  const ids = new Set<string>();
  for (const item of items) {
    if (!record(item) || !nonEmptyString(item.id) || ids.has(item.id)) {
      throw new Error(label + ' contains an invalid or duplicate id');
    }
    ids.add(item.id);
  }
}

function validateBackupStores(value: unknown): asserts value is BackupStores {
  if (!record(value)) throw new Error('Backup stores must be an object');
  const names = ['games', 'records', 'puzzles', 'branches', 'settings', 'metadata'] as const;
  for (const name of names) {
    if (!Array.isArray(value[name]) || value[name].length > 100_000) {
      throw new Error('Backup store ' + name + ' is missing or too large');
    }
    validateUniqueIds(
      name === 'settings' || name === 'metadata'
        ? value[name].map((item: unknown) =>
            record(item) && nonEmptyString(item.key) ? { id: item.key } : item,
          )
        : value[name],
      name,
    );
  }

  const games = value.games as unknown[];
  const records = value.records as unknown[];
  const puzzles = value.puzzles as unknown[];
  const branches = value.branches as unknown[];
  const settings = value.settings as unknown[];
  const metadata = value.metadata as unknown[];

  for (const item of games) {
    if (
      !record(item) ||
      !nonEmptyString(item.name) ||
      item.format !== 'jiuziqi-v2-game' ||
      item.schemaVersion !== 1 ||
      typeof item.serialized !== 'string' ||
      !finiteTimestamp(item.createdAt) ||
      !finiteTimestamp(item.updatedAt)
    ) {
      throw new Error('Backup contains an invalid game save record');
    }
    Game.deserialize(item.serialized);
  }

  for (const item of records) {
    if (
      !record(item) ||
      !finiteTimestamp(item.startedAt) ||
      !(item.finishedAt === null || finiteTimestamp(item.finishedAt)) ||
      !(item.result === null || record(item.result)) ||
      !Array.isArray(item.moves) ||
      !item.moves.every(validMove)
    ) {
      throw new Error('Backup contains an invalid match record');
    }
  }

  for (const item of puzzles) {
    if (
      !record(item) ||
      !nonEmptyString(item.title) ||
      !['beginner', 'intermediate', 'advanced'].includes(String(item.difficulty)) ||
      typeof item.fen !== 'string' ||
      !Array.isArray(item.solution) ||
      !item.solution.every(validMove) ||
      !finiteTimestamp(item.updatedAt)
    ) {
      throw new Error('Backup contains an invalid puzzle record');
    }
    parseFEN(item.fen);
  }

  for (const item of branches) {
    if (
      !record(item) ||
      !nonEmptyString(item.researchId) ||
      !nonEmptyString(item.name) ||
      !(item.parentId === null || nonEmptyString(item.parentId)) ||
      typeof item.serialized !== 'string' ||
      !finiteTimestamp(item.createdAt) ||
      !finiteTimestamp(item.updatedAt)
    ) {
      throw new Error('Backup contains an invalid research branch');
    }
    Game.deserialize(item.serialized);
  }

  for (const item of settings) {
    if (!record(item) || !nonEmptyString(item.key) || !finiteTimestamp(item.updatedAt)) {
      throw new Error('Backup contains an invalid setting record');
    }
  }
  for (const item of metadata) {
    if (!record(item) || !nonEmptyString(item.key)) {
      throw new Error('Backup contains an invalid metadata record');
    }
  }
}

export function validateBackupPayload(value: unknown): asserts value is BackupPayload {
  if (
    !record(value) ||
    value.format !== 'jiuziqi-v2-backup' ||
    value.schemaVersion !== 1 ||
    !finiteTimestamp(value.createdAt)
  ) {
    throw new Error('Backup format or schema version is not supported');
  }
  validateBackupStores(value.stores);
}

export function validateArchiveRecord(value: unknown): asserts value is ArchiveRecord {
  if (
    !record(value) ||
    !nonEmptyString(value.id) ||
    !nonEmptyString(value.name) ||
    !finiteTimestamp(value.createdAt)
  ) {
    throw new Error('Archive record is invalid');
  }
  validateBackupPayload(value.backup);
}
