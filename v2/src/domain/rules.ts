import type { Cell, Color, GameSnapshot, MoveOption } from './types';

export type Mill = readonly [number, number, number];

const mills: Mill[] = [];
for (let ring = 0; ring < 3; ring += 1) {
  for (let point = 0; point < 8; point += 2) {
    mills.push([ring * 8 + point, ring * 8 + point + 1, ring * 8 + ((point + 2) % 8)]);
  }
}
for (let point = 1; point < 8; point += 2) {
  mills.push([point, 8 + point, 16 + point]);
}

export const MILLS: readonly Mill[] = mills;

export function otherColor(color: Color): Color {
  return color === 1 ? 2 : 1;
}

export function isValidPoint(point: number): boolean {
  return Number.isInteger(point) && point >= 0 && point < 24;
}

export function adjacent(a: number, b: number): boolean {
  if (!isValidPoint(a) || !isValidPoint(b) || a === b) return false;
  const ringA = a >> 3;
  const pointA = a % 8;
  const ringB = b >> 3;
  const pointB = b % 8;

  if (ringA === ringB) {
    return (pointA + 1) % 8 === pointB || (pointB + 1) % 8 === pointA;
  }
  return pointA === pointB && pointA % 2 === 1 && Math.abs(ringA - ringB) === 1;
}

export function countPieces(board: readonly Cell[], color: Color): number {
  return board.reduce<number>((count, cell) => count + Number(cell === color), 0);
}

export function isInMill(board: readonly Cell[], point: number): boolean {
  if (!isValidPoint(point) || board[point] === 0) return false;
  const color = board[point];
  return MILLS.some(
    ([a, b, c]) =>
      (point === a || point === b || point === c) &&
      board[a] === color &&
      board[b] === color &&
      board[c] === color,
  );
}

export function isFlying(position: Pick<GameSnapshot, 'board' | 'inHand' | 'flyAllowed'>, color: Color): boolean {
  return position.flyAllowed && position.inHand[color] === 0 && countPieces(position.board, color) === 3;
}

export function canMove(
  position: Pick<GameSnapshot, 'board' | 'inHand' | 'flyAllowed'>,
  color: Color,
  from: number,
  to: number,
): boolean {
  if (!isValidPoint(from) || !isValidPoint(to)) return false;
  return (
    position.inHand[color] === 0 &&
    position.board[from] === color &&
    position.board[to] === 0 &&
    (isFlying(position, color) || adjacent(from, to))
  );
}

export function canRemove(board: readonly Cell[], turn: Color, point: number): boolean {
  if (!isValidPoint(point) || board[point] !== otherColor(turn)) return false;
  if (!isInMill(board, point)) return true;

  const opponent = otherColor(turn);
  return !board.some((cell, index) => cell === opponent && !isInMill(board, index));
}

export function hasMove(
  position: Pick<GameSnapshot, 'board' | 'inHand' | 'flyAllowed'>,
  color: Color,
): boolean {
  if (position.inHand[color] > 0 || isFlying(position, color)) {
    return position.board.some((cell) => cell === 0);
  }

  for (let from = 0; from < 24; from += 1) {
    if (position.board[from] !== color) continue;
    for (let to = 0; to < 24; to += 1) {
      if (position.board[to] === 0 && adjacent(from, to)) return true;
    }
  }
  return false;
}

export function legalMoves(
  position: GameSnapshot,
  color: Color = position.turn,
): MoveOption[] {
  if (position.winner !== null || position.draw || position.removing) return [];

  const moves: MoveOption[] = [];
  if (position.inHand[color] > 0) {
    for (let to = 0; to < 24; to += 1) {
      if (position.board[to] === 0) moves.push({ from: null, to });
    }
    return moves;
  }

  for (let from = 0; from < 24; from += 1) {
    if (position.board[from] !== color) continue;
    for (let to = 0; to < 24; to += 1) {
      if (canMove(position, color, from, to)) moves.push({ from, to });
    }
  }
  return moves;
}

export function legalRemovals(position: GameSnapshot): number[] {
  if (!position.removing || position.winner !== null || position.draw) return [];
  const targets: number[] = [];
  for (let point = 0; point < 24; point += 1) {
    if (canRemove(position.board, position.turn, point)) targets.push(point);
  }
  return targets;
}

export function threatPoints(position: GameSnapshot, color: Color): Set<number> {
  const threats = new Set<number>();
  if (position.winner !== null || position.draw) return threats;

  const board = [...position.board];
  const empty: number[] = [];
  for (let point = 0; point < 24; point += 1) {
    if (board[point] === 0) empty.push(point);
  }

  if (position.inHand[color] > 0 || isFlying(position, color)) {
    for (const to of empty) {
      board[to] = color;
      if (isInMill(board, to)) threats.add(to);
      board[to] = 0;
    }
    return threats;
  }

  for (let from = 0; from < 24; from += 1) {
    if (board[from] !== color) continue;
    for (const to of empty) {
      if (!adjacent(from, to)) continue;
      board[from] = 0;
      board[to] = color;
      if (isInMill(board, to)) threats.add(to);
      board[to] = 0;
      board[from] = color;
    }
  }
  return threats;
}
