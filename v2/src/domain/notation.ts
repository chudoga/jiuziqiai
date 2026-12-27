import type { GameResult, MoveRecord } from './types';

const RING: readonly (readonly [number, number])[] = [
  [0, 0],
  [1, 0],
  [2, 0],
  [2, 1],
  [2, 2],
  [1, 2],
  [0, 2],
  [0, 1],
];

export function gridOf(point: number): [number, number] {
  if (!Number.isInteger(point) || point < 0 || point >= 24) {
    throw new RangeError('棋盘点位必须在 0 到 23 之间');
  }
  const ring = point >> 3;
  const [x, y] = RING[point % 8] ?? [0, 0];
  return [ring + x * (3 - ring), ring + y * (3 - ring)];
}

export function pointName(point: number): string {
  if (!Number.isInteger(point) || point < 0 || point >= 24) return '';
  const [column, row] = gridOf(point);
  return String.fromCharCode(97 + column) + String(7 - row);
}

export function formatMove(record: MoveRecord): string {
  const move =
    record.from === null
      ? pointName(record.to)
      : pointName(record.from) + '-' + pointName(record.to);
  return move + (record.remove === null ? '' : 'x' + pointName(record.remove));
}

export function formatNotation(
  records: readonly MoveRecord[],
  result: GameResult | null = null,
): string[] {
  const lines = records.map(
    (record) => (record.player === 1 ? '红 ' : '黑 ') + formatMove(record),
  );

  if (result?.type === 'draw') {
    const reason =
      result.reason === 'agreement'
        ? '双方同意'
        : result.reason === 'repetition'
          ? '局面重复 3 次'
          : '无吃子限步';
    lines.push('和棋(' + reason + ')');
  } else if (result?.type === 'win') {
    const winner = result.winner === 1 ? '红' : '黑';
    const reason =
      result.reason === 'resignation'
        ? '对方认输'
        : result.reason === 'timeout'
          ? '对方超时'
          : '对方无棋可走';
    lines.push(winner + '胜(' + reason + ')');
  }

  return lines;
}
