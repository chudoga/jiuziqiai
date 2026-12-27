import type { Cell, Color, GameSnapshot, PlayerCounts, Position } from './types';

export function createInitialSnapshot(): GameSnapshot {
  return {
    board: Array<Cell>(24).fill(0),
    inHand: [0, 9, 9],
    captured: [0, 0, 0],
    turn: 1,
    winner: null,
    quietPlies: 0,
    removing: false,
    draw: false,
    repeated: false,
    flyAllowed: true,
    endReason: 'none',
    quietLimit: 100,
    timeLimit: 0,
  };
}

export function positionKey(position: Pick<Position, 'board' | 'inHand' | 'turn'>): string {
  return String(position.turn) + position.inHand[1] + position.inHand[2] + position.board.join('');
}

export function cloneCounts<T>(counts: PlayerCounts<T>): PlayerCounts<T> {
  return [0, counts[1], counts[2]];
}

export function cloneSnapshot(snapshot: GameSnapshot): GameSnapshot {
  return {
    ...snapshot,
    board: [...snapshot.board],
    inHand: cloneCounts(snapshot.inHand),
    captured: cloneCounts(snapshot.captured),
  };
}

export function clonePosition(position: Position): Position {
  return {
    board: [...position.board],
    inHand: cloneCounts(position.inHand),
    captured: cloneCounts(position.captured),
    turn: position.turn,
    removing: position.removing,
    flyAllowed: position.flyAllowed,
  };
}

export function pieceCount(position: Position, color: Color): number {
  return position.board.reduce<number>((count, cell) => count + Number(cell === color), 0);
}
