import { Game } from '../../domain/game';
import { bits, moveFrom, moveRemoved, moveTo, toBitboards } from '../../engine/bitboard';
import { EndgameSolver } from '../../engine/solver';

export interface PuzzleDefinition {
  id: string;
  title: string;
  level: 'beginner' | 'intermediate' | 'advanced';
  movesToWin: number;
  fen: string;
}

const source: readonly [number, number, number][] = [
  [76424, 86, 2], [2132292, 24632, 2], [32875, 5308928, 2], [10490018, 57408, 2],
  [2637868, 4227264, 3], [3162528, 8650772, 3], [2361388, 69762, 3], [2108488, 557076, 3],
  [7622656, 525329, 3], [6915, 8519716, 3], [2229888, 5832704, 4], [1122307, 14712832, 4],
  [147457, 262408, 2], [8388680, 8832, 2], [17472, 294913, 2], [10244, 648, 2],
  [8409088, 139280, 2], [7897089, 131144, 2], [3178496, 4195330, 3], [10559760, 1054728, 3],
  [1573376, 4456452, 3], [4729345, 475136, 3], [6834368, 70160, 4], [4998168, 8552576, 4],
  [8414978, 4227208, 4], [1769482, 12599328, 4], [4867208, 2097191, 4], [2130785, 1049610, 4],
  [8396312, 74016, 4], [5515408, 2097249, 4],
];

function puzzleFen(red: number, black: number): string {
  const board = Array.from({ length: 24 }, (_, point) =>
    (black & (1 << point)) !== 0 ? 'b' : (red & (1 << point)) !== 0 ? 'r' : '.',
  ).join('');
  return board + '_0_0_1_0_1';
}

export const PUZZLE_CATALOG: readonly PuzzleDefinition[] = source.map(([red, black, moves], index) => ({
  id: 'morris-' + String(index + 1).padStart(2, '0'),
  title: '第 ' + (index + 1) + ' 题',
  level: moves === 2 ? 'beginner' : moves === 3 ? 'intermediate' : 'advanced',
  movesToWin: moves,
  fen: puzzleFen(red, black),
}));


export interface PuzzleSolutionStep {
  player: 1 | 2;
  from: number;
  to: number;
  remove: number;
}

function applyMaskMove(own: number, move: number): number {
  const from = moveFrom(move);
  const to = moveTo(move);
  return from < 0
    ? own | (1 << to)
    : (own & ~(1 << from)) | (1 << to);
}

/**
 * Builds one principal solution line: red's forced winning moves interleaved
 * with the solver's strongest delaying replies for black.
 */
export function solvePuzzleLine(puzzle: PuzzleDefinition): PuzzleSolutionStep[] {
  const initial = Game.fromFEN(puzzle.fen).snapshot;
  const masks = toBitboards(initial.board, 1);
  let red = masks.own;
  let black = masks.opponent;
  const solver = new EndgameSolver();
  const line: PuzzleSolutionStep[] = [];

  for (let redTurn = 0; redTurn < puzzle.movesToWin; redTurn += 1) {
    const redMove = solver.winningMove(red, black, puzzle.movesToWin - redTurn);
    if (redMove < 0) return [];
    line.push({
      player: 1,
      from: moveFrom(redMove),
      to: moveTo(redMove),
      remove: moveRemoved(redMove),
    });
    red = applyMaskMove(red, redMove);
    const redCapture = moveRemoved(redMove);
    if (redCapture >= 0) black &= ~(1 << redCapture);
    if (bits(black) < 3) break;

    const remainingRedMoves = puzzle.movesToWin - redTurn - 1;
    if (remainingRedMoves <= 0) break;
    const blackMove = solver.defend(black, red, remainingRedMoves);
    if (blackMove < 0) break;
    line.push({
      player: 2,
      from: moveFrom(blackMove),
      to: moveTo(blackMove),
      remove: moveRemoved(blackMove),
    });
    black = applyMaskMove(black, blackMove);
    const blackCapture = moveRemoved(blackMove);
    if (blackCapture >= 0) red &= ~(1 << blackCapture);
  }

  return line;
}
