import type { Cell, Color, GameSnapshot, MoveRecord, SerializedGameInput } from './types';
import { positionKey } from './position';

const isColor = (value: unknown): value is Color => value === 1 || value === 2;
const isPoint = (value: unknown): value is number =>
  Number.isInteger(value) && Number(value) >= 0 && Number(value) < 24;
const isCount = (value: unknown): value is number =>
  Number.isInteger(value) && Number(value) >= 0 && Number(value) <= 9;
const isCapturedCount = (value: unknown): value is number | null =>
  value === null || (Number.isInteger(value) && Number(value) >= 0 && Number(value) <= 9);

export function validateSnapshot(value: unknown): asserts value is GameSnapshot {
  if (!value || typeof value !== 'object') throw new Error('棋局状态必须是对象');
  const state = value as Record<string, unknown>;

  if (!Array.isArray(state.board) || state.board.length !== 24) {
    throw new Error('棋盘数据必须恰好包含 24 个点位');
  }
  if (!state.board.every((cell): cell is Cell => cell === 0 || isColor(cell))) {
    throw new Error('棋盘包含非法棋子编码');
  }
  if (
    !Array.isArray(state.inHand) ||
    state.inHand.length !== 3 ||
    state.inHand[0] !== 0 ||
    !isCount(state.inHand[1]) ||
    !isCount(state.inHand[2])
  ) {
    throw new Error('备用棋子数据损坏');
  }
  if (
    !Array.isArray(state.captured) ||
    state.captured.length !== 3 ||
    state.captured[0] !== 0 ||
    !isCapturedCount(state.captured[1]) ||
    !isCapturedCount(state.captured[2])
  ) {
    throw new Error('已吃棋子数据损坏');
  }
  if (!isColor(state.turn)) throw new Error('行棋方数据损坏');
  if (state.winner !== null && !isColor(state.winner)) throw new Error('胜方数据损坏');
  for (const key of ['removing', 'draw', 'repeated', 'flyAllowed'] as const) {
    if (typeof state[key] !== 'boolean') throw new Error('棋局标志位数据损坏');
  }
  if (!Number.isInteger(state.quietPlies) || Number(state.quietPlies) < 0) {
    throw new Error('无吃子回合计数损坏');
  }
  if (
    !Number.isInteger(state.quietLimit) ||
    Number(state.quietLimit) < 1 ||
    Number(state.quietLimit) > 1000
  ) {
    throw new Error('无吃子限步规则损坏');
  }
  if (
    !Number.isFinite(state.timeLimit) ||
    Number(state.timeLimit) < 0 ||
    Number(state.timeLimit) > 86400
  ) {
    throw new Error('计时规则损坏');
  }
  if (
    !['none', 'resignation', 'agreement', 'timeout', 'no-legal-moves'].includes(
      String(state.endReason),
    )
  ) {
    throw new Error('终局原因数据损坏');
  }
  if (state.winner !== null && state.draw) throw new Error('胜负与和棋状态不能同时成立');

  const typed = state as unknown as GameSnapshot;
  if (Math.abs(typed.inHand[1] - typed.inHand[2]) > 1) {
    throw new Error('双方待摆棋子数量差距最多只能为 1');
  }
  for (const color of [1, 2] as const) {
    const captured = typed.captured[color];
    if (
      captured !== null &&
      typed.board.filter((cell) => cell === color).length + typed.inHand[color] + captured !== 9
    ) {
      throw new Error('棋子总数超过每方 9 枚的上限');
    }
  }
}

function validateMoveRecord(value: unknown): value is MoveRecord {
  if (!value || typeof value !== 'object') return false;
  const record = value as Record<string, unknown>;
  return (
    isColor(record.player) &&
    (record.from === null || isPoint(record.from)) &&
    isPoint(record.to) &&
    (record.remove === null || isPoint(record.remove)) &&
    (record.kind === 'place' || record.kind === 'move') &&
    ((record.kind === 'place' && record.from === null) ||
      (record.kind === 'move' && isPoint(record.from)))
  );
}

export function validateSerializedGame(value: unknown): asserts value is SerializedGameInput {
  if (!value || typeof value !== 'object') throw new Error('存档格式不支持');
  const archive = value as Record<string, unknown>;
  if (
    archive.format !== 'jiuziqi-v2-game' ||
    (archive.schemaVersion !== 1 && archive.schemaVersion !== 2)
  ) {
    throw new Error('存档格式或版本不受支持');
  }

  validateSnapshot(archive.state);
  if (archive.schemaVersion === 2) validateSnapshot(archive.initialState);
  if (
    !Array.isArray(archive.positionHistory) ||
    archive.positionHistory.length < 1 ||
    archive.positionHistory.length > 10000 ||
    !archive.positionHistory.every(
      (key) => typeof key === 'string' && /^[12][0-9][0-9][012]{24}$/.test(key),
    )
  ) {
    throw new Error('重复局面历史数据损坏');
  }
  if (
    !Array.isArray(archive.records) ||
    archive.records.length > 10000 ||
    !archive.records.every(validateMoveRecord)
  ) {
    throw new Error('棋谱记录数据损坏');
  }

  const lastKey = archive.positionHistory[archive.positionHistory.length - 1];
  if (lastKey !== positionKey(archive.state)) {
    throw new Error('当前局面与重复局面历史不一致');
  }
}
