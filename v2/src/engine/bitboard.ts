import { MILLS } from '../domain/rules';

export const WIN = 1_000_000;
export const MAX_PLY = 64;
export const MAX_MOVES = 600;
export const ALL_POINTS = 0xffffff;

export const LINE = MILLS.map((mill) => (1 << mill[0]) | (1 << mill[1]) | (1 << mill[2]));
export const LINE_A = new Int32Array(24);
export const LINE_B = new Int32Array(24);
export const ADJ = new Int32Array(24);

for (let point = 0; point < 24; point += 1) {
  const lines = LINE.filter((line) => line & (1 << point));
  LINE_A[point] = lines[0] ?? 0;
  LINE_B[point] = lines[1] ?? 0;
  for (let other = 0; other < 24; other += 1) {
    if (other === point) continue;
    const ringA = point >> 3;
    const indexA = point % 8;
    const ringB = other >> 3;
    const indexB = other % 8;
    const isAdjacent =
      ringA === ringB
        ? (indexA + 1) % 8 === indexB || (indexB + 1) % 8 === indexA
        : indexA === indexB && indexA % 2 === 1 && Math.abs(ringA - ringB) === 1;
    if (isAdjacent) ADJ[point] = (ADJ[point] ?? 0) | (1 << other);
  }
}

export function bits(value: number): number {
  let x = value >>> 0;
  x -= (x >>> 1) & 0x55555555;
  x = (x & 0x33333333) + ((x >>> 2) & 0x33333333);
  return Math.imul((x + (x >>> 4)) & 0x0f0f0f0f, 0x01010101) >>> 24;
}

export function low(value: number): number {
  return 31 - Math.clz32(value & -value);
}

export function closes(mask: number, point: number): boolean {
  return (
    (mask & (LINE_A[point] ?? 0)) === (LINE_A[point] ?? 0) ||
    (mask & (LINE_B[point] ?? 0)) === (LINE_B[point] ?? 0)
  );
}

export function removable(opponent: number): number {
  let protectedPieces = 0;
  for (const line of LINE) {
    if ((opponent & line) === line) protectedPieces |= line;
  }
  const unprotected = opponent & ~protectedPieces;
  return unprotected !== 0 ? unprotected : opponent;
}

export function encodeMove(from: number, to: number, remove: number): number {
  return (from + 1) | ((to + 1) << 5) | ((remove + 1) << 10);
}

export function moveFrom(move: number): number {
  return (move & 31) - 1;
}

export function moveTo(move: number): number {
  return ((move >> 5) & 31) - 1;
}

export function moveRemoved(move: number): number {
  return ((move >> 10) & 31) - 1;
}

export function generateMoves(
  own: number,
  opponent: number,
  hand: number,
  output: Int32Array,
  flyAllowed: boolean,
): number {
  let count = 0;
  let captureTargets = -1;
  const empty = ALL_POINTS & ~(own | opponent);

  const add = (from: number, to: number, formsMill: boolean): void => {
    if (!formsMill) {
      output[count++] = encodeMove(from, to, -1);
      return;
    }
    if (captureTargets < 0) captureTargets = removable(opponent);
    if (captureTargets === 0) {
      output[count++] = encodeMove(from, to, -1);
      return;
    }
    for (let targets = captureTargets; targets !== 0; targets &= targets - 1) {
      output[count++] = encodeMove(from, to, low(targets));
    }
  };

  if (hand > 0) {
    for (let emptyPoints = empty; emptyPoints !== 0; emptyPoints &= emptyPoints - 1) {
      const to = low(emptyPoints);
      add(-1, to, closes(own | (1 << to), to));
    }
    return count;
  }

  const canFly = flyAllowed && bits(own) === 3;
  for (let pieces = own; pieces !== 0; pieces &= pieces - 1) {
    const from = low(pieces);
    const destinations = canFly ? empty : empty & (ADJ[from] ?? 0);
    for (let targets = destinations; targets !== 0; targets &= targets - 1) {
      const to = low(targets);
      const nextOwn = (own ^ (1 << from)) | (1 << to);
      add(from, to, closes(nextOwn, to));
    }
  }
  return count;
}

export function shuffleMoves(moves: Int32Array, length: number): void {
  for (let index = length - 1; index > 0; index -= 1) {
    const other = Math.floor(Math.random() * (index + 1));
    const value = moves[index] ?? 0;
    moves[index] = moves[other] ?? 0;
    moves[other] = value;
  }
}

export function toBitboards(board: readonly number[], color: 1 | 2): { own: number; opponent: number } {
  let own = 0;
  let opponent = 0;
  for (let point = 0; point < 24; point += 1) {
    if (board[point] === color) own |= 1 << point;
    else if (board[point] !== 0) opponent |= 1 << point;
  }
  return { own, opponent };
}
