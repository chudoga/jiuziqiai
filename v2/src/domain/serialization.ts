import { cloneSnapshot, positionKey } from './position';
import { validateSerializedGame, validateSnapshot } from './validation';
import type { GameSnapshot, MoveRecord, SerializedGame } from './types';

const MAX_SAVE_LENGTH = 2_000_000;

export function serializeGame(
  state: GameSnapshot,
  positionHistory: readonly string[],
  records: readonly MoveRecord[],
): string {
  validateSnapshot(state);
  const archive: SerializedGame = {
    format: 'jiuziqi-v2-game',
    schemaVersion: 1,
    state: cloneSnapshot(state),
    positionHistory: [...positionHistory],
    records: records.map((record) => ({ ...record })),
  };
  if (archive.positionHistory.length === 0) archive.positionHistory.push(positionKey(state));
  validateSerializedGame(archive);
  return JSON.stringify(archive);
}

export function deserializeGame(text: string): SerializedGame {
  if (typeof text !== 'string' || text.length === 0 || text.length > MAX_SAVE_LENGTH) {
    throw new Error('存档为空或超过安全长度');
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(text) as unknown;
  } catch {
    throw new Error('存档不是有效的 JSON 文本');
  }

  validateSerializedGame(parsed);
  return {
    format: parsed.format,
    schemaVersion: parsed.schemaVersion,
    state: cloneSnapshot(parsed.state),
    positionHistory: [...parsed.positionHistory],
    records: parsed.records.map((record) => ({ ...record })),
  };
}
