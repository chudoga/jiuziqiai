import { Game } from '../domain/game';
import type { GameSnapshot } from '../domain/types';
import { adjacent, MILLS, otherColor } from '../domain/rules';
import type { Cell, Color } from '../domain/types';
import {
  generateMoves,
  MAX_MOVES,
  moveFrom,
  moveRemoved,
  moveTo,
  toBitboards,
} from './bitboard';
import { AlphaBetaEngine, type AnalysisLine, type AnalysisProgress, type EngineMove } from './search';
import { EndgameSolver } from './solver';

export type EngineJob =
  | { type: 'ai'; save: string; level: number; timeScale?: number }
  | { type: 'eval'; save: string; depth: number; millis: number }
  | { type: 'multipv'; save: string; depth: number; millis: number; multiPV?: number }
  | {
      type: 'puzzle';
      kind: 'defend' | 'removal' | 'winning';
      own: number;
      opponent: number;
      movesLeft: number;
    };

export interface Evaluation {
  score: number;
  best: AnalysisLine | null;
}

function getPastLookup(
  snapshot: GameSnapshot,
  positionHistory: readonly string[],
): (nextOwn: number, nextOpponent: number, nextOwnHand: number, nextOpponentHand: number) => number {
  const me = snapshot.turn;
  const nextPlayer = otherColor(me);
  return (nextOwn, nextOpponent, nextOwnHand, nextOpponentHand) => {
    const handOne = me === 1 ? nextOpponentHand : nextOwnHand;
    const handTwo = me === 1 ? nextOwnHand : nextOpponentHand;
    let key = String(nextPlayer) + handOne + handTwo;
    for (let point = 0; point < 24; point += 1) {
      key += (nextOwn >> point) & 1
        ? String(nextPlayer)
        : (nextOpponent >> point) & 1
          ? String(me)
          : '0';
    }
    return positionHistory.reduce((count, current) => count + Number(current === key), 0);
  };
}

function randomMove(game: Game): EngineMove | null {
  if (game.isOver) return null;
  const snapshot = game.snapshot;
  if (snapshot.removing) {
    const removals = game.getLegalRemovals();
    if (removals.length === 0) return null;
    return { from: -1, to: -1, remove: removals[Math.floor(Math.random() * removals.length)] ?? -1 };
  }

  const { own, opponent } = toBitboards(snapshot.board, snapshot.turn);
  const moves = new Int32Array(MAX_MOVES);
  const count = generateMoves(own, opponent, snapshot.inHand[snapshot.turn], moves, snapshot.flyAllowed);
  if (count === 0) return null;

  const captures: number[] = [];
  for (let index = 0; index < count; index += 1) {
    const move = moves[index] ?? 0;
    if (moveRemoved(move) >= 0) captures.push(move);
  }
  let selected: number;
  if (captures.length > 0 && Math.random() < 0.5) {
    selected = captures[Math.floor(Math.random() * captures.length)] ?? moves[0] ?? 0;
  } else {
    selected = moves[Math.floor(Math.random() * count)] ?? moves[0] ?? 0;
  }

  return {
    from: moveFrom(selected),
    to: moveTo(selected),
    remove: moveRemoved(selected),
  };
}

function searchMove(
  game: Game,
  maxDepth: number,
  millis: number,
  timeScale = 1,
  useRepetition = true,
): EngineMove & { depth: number } | null {
  if (game.isOver) return null;
  const snapshot = game.snapshot;
  const { own, opponent } = toBitboards(snapshot.board, snapshot.turn);
  const engine = new AlphaBetaEngine(maxDepth, snapshot.flyAllowed);
  const past = useRepetition ? getPastLookup(snapshot, game.positionHistory) : null;
  const encoded = engine.think(
    own,
    opponent,
    snapshot.inHand[snapshot.turn],
    snapshot.inHand[otherColor(snapshot.turn)],
    snapshot.removing,
    past,
    millis * timeScale,
    snapshot.quietPlies,
    snapshot.quietLimit,
  );
  if (encoded < 0) return null;
  return {
    from: moveFrom(encoded),
    to: moveTo(encoded),
    remove: moveRemoved(encoded),
    depth: engine.depthReached,
  };
}

interface SimpleMove {
  from: number;
  to: number;
  remove: number;
}

const SIMPLE_STOP = {};

function chooseSimple(game: Game, level: number): (EngineMove & { depth: number }) | null {
  if (game.isOver) return null;
  const snapshot = game.snapshot;
  const board: Cell[] = [...snapshot.board];
  const hand: [0, number, number] = [0, snapshot.inHand[1], snapshot.inHand[2]];
  const turn = snapshot.turn;
  let deadline = 0;

  const count = (player: Color): number => {
    let total = 0;
    for (const cell of board) if (cell === player) total += 1;
    return total;
  };

  const inMill = (point: number): boolean => {
    if (board[point] === 0) return false;
    return MILLS.some(
      (mill) =>
        mill.includes(point) &&
        board[mill[0]] === board[point] &&
        board[mill[1]] === board[point] &&
        board[mill[2]] === board[point],
    );
  };

  const add = (list: SimpleMove[], from: number, to: number, player: Color): void => {
    if (from >= 0) board[from] = 0;
    board[to] = player;
    let addedCapture = false;

    if (inMill(to)) {
      const opponent = otherColor(player);
      let hasUnprotected = false;
      for (let point = 0; point < 24; point += 1) {
        if (board[point] === opponent && !inMill(point)) hasUnprotected = true;
      }
      for (let point = 0; point < 24; point += 1) {
        if (board[point] === opponent && (!hasUnprotected || !inMill(point))) {
          list.push({ from, to, remove: point });
          addedCapture = true;
        }
      }
    }

    if (!addedCapture) list.push({ from, to, remove: -1 });
    board[to] = 0;
    if (from >= 0) board[from] = player;
  };

  const generate = (player: Color): SimpleMove[] => {
    const list: SimpleMove[] = [];
    if (hand[player] > 0) {
      for (let to = 0; to < 24; to += 1) {
        if (board[to] === 0) add(list, -1, to, player);
      }
    } else {
      const fly = snapshot.flyAllowed && count(player) === 3;
      for (let from = 0; from < 24; from += 1) {
        if (board[from] !== player) continue;
        for (let to = 0; to < 24; to += 1) {
          if (board[to] === 0 && (fly || adjacent(from, to))) add(list, from, to, player);
        }
      }
    }
    return list;
  };

  const make = (move: SimpleMove, player: Color): void => {
    if (move.from >= 0) board[move.from] = 0;
    else hand[player] -= 1;
    board[move.to] = player;
    if (move.remove >= 0) board[move.remove] = 0;
  };

  const unmake = (move: SimpleMove, player: Color): void => {
    if (move.remove >= 0) board[move.remove] = otherColor(player);
    board[move.to] = 0;
    if (move.from >= 0) board[move.from] = player;
    else hand[player] += 1;
  };

  const order = (moves: SimpleMove[]): SimpleMove[] =>
    moves.sort((a, b) => Number(b.remove >= 0) - Number(a.remove >= 0));

  const evaluate = (player: Color, ownMoves: number): number => {
    const opponent = otherColor(player);
    let score = 100 * (count(player) + hand[player] - count(opponent) - hand[opponent]);
    for (const mill of MILLS) {
      let mine = 0;
      let theirs = 0;
      for (const point of mill) {
        if (board[point] === player) mine += 1;
        else if (board[point] === opponent) theirs += 1;
      }
      if (theirs === 0) score += mine === 3 ? 25 : mine === 2 ? 14 : 0;
      if (mine === 0) score -= theirs === 3 ? 25 : theirs === 2 ? 14 : 0;
    }
    return score + 3 * (ownMoves - generate(opponent).length);
  };

  const search = (
    player: Color,
    depth: number,
    alpha: number,
    beta: number,
    ply: number,
    quiet: number,
  ): number => {
    if (Date.now() > deadline) throw SIMPLE_STOP;
    if (hand[player] === 0 && count(player) < 3) return -(WIN - ply);
    const moves = generate(player);
    if (moves.length === 0) return -(WIN - ply);
    const three =
      hand[1] === 0 && hand[2] === 0 && count(1) === 3 && count(2) === 3;
    if (quiet >= (three ? 20 : snapshot.quietLimit)) return 0;
    if (depth <= 0) return evaluate(player, moves.length);

    for (const move of order(moves)) {
      make(move, player);
      const nextQuiet =
        move.remove >= 0 ? 0 : move.from >= 0 ? quiet + 1 : quiet;
      let value: number;
      try {
        value = -search(
          otherColor(player),
          depth - 1,
          -beta,
          -alpha,
          ply + 1,
          nextQuiet,
        );
      } finally {
        unmake(move, player);
      }
      if (value >= beta) return value;
      if (value > alpha) alpha = value;
    }
    return alpha;
  };

  if (snapshot.removing) {
    deadline = Date.now() + 5000;
    let best = -1;
    let bestScore = -3 * WIN;
    const opponent = otherColor(turn);
    for (const point of game.getLegalRemovals()) {
      board[point] = 0;
      const value = -search(opponent, 2, -2 * WIN, 2 * WIN, 1, 0);
      board[point] = opponent;
      if (value > bestScore) {
        bestScore = value;
        best = point;
      }
    }
    return best >= 0 ? { from: -1, to: -1, remove: best, depth: 2 } : null;
  }

  const moves = generate(turn);
  if (moves.length === 0) return null;
  for (let index = moves.length - 1; index > 0; index -= 1) {
    const other = Math.floor(Math.random() * (index + 1));
    [moves[index], moves[other]] = [moves[other]!, moves[index]!];
  }

  if (level === 0) {
    if (Math.random() < 0.5) {
      const capture = moves.find((move) => move.remove >= 0);
      if (capture) return { ...capture, depth: 0 };
    }
    const random = moves[Math.floor(Math.random() * moves.length)];
    return random ? { ...random, depth: 0 } : null;
  }

  order(moves);
  deadline = Date.now() + (level === 1 ? 1000 : 2500);
  const maxDepth = level === 1 ? 3 : 12;
  let best = moves[0]!;
  let reachedDepth = 0;

  try {
    for (let depth = 1; depth <= maxDepth; depth += 1) {
      let alpha = -2 * WIN;
      let found: SimpleMove | null = null;

      for (const move of moves) {
        make(move, turn);
        let value: number;
        try {
          let repetitions = 0;
          if (move.from >= 0 && move.remove < 0) {
            const key = String(otherColor(turn)) + hand[1] + hand[2] + board.join('');
            repetitions = game.positionHistory.reduce(
              (count, previous) => count + Number(previous === key),
              0,
            );
          }
          value = -search(
            otherColor(turn),
            depth - 1,
            -2 * WIN,
            -alpha,
            1,
            move.remove >= 0
              ? 0
              : move.from >= 0
                ? snapshot.quietPlies + 1
                : snapshot.quietPlies,
          );
          if (value > 0 && repetitions > 0) {
            value = repetitions >= 2 ? 0 : Math.max(0, value - 80);
          }
        } finally {
          unmake(move, turn);
        }

        if (value > alpha) {
          alpha = value;
          found = move;
        }
      }

      if (!found) break;
      best = found;
      const foundIndex = moves.indexOf(found);
      if (foundIndex >= 0) {
        moves.splice(foundIndex, 1);
        moves.unshift(found);
      }
      reachedDepth = depth;
      if (Math.abs(alpha) > WIN / 2) break;
    }
  } catch (error) {
    if (error !== SIMPLE_STOP) throw error;
  }

  return { ...best, depth: reachedDepth };
}

export function chooseMove(
  game: Game,
  level: number,
  timeScale = 1,
): (EngineMove & { depth: number }) | null {
  if (level >= 3) {
    return searchMove(
      game,
      level === 3 ? 5 : 0,
      level >= 4 ? 4500 : 1100,
      timeScale,
      true,
    ) ?? chooseSimple(game, 0);
  }
  return chooseSimple(game, level) ?? chooseSimple(game, 0);
}

export function analyzeMulti(
  game: Game,
  depth: number,
  millis: number,
  multiPV = 3,
  onProgress: AnalysisProgress | null = null,
): AnalysisLine[] {
  if (game.isOver) {
    const snapshot = game.snapshot;
    const score = snapshot.winner
      ? snapshot.winner === snapshot.turn
        ? 1_000_000
        : -1_000_000
      : 0;
    return [
      {
        from: -1,
        to: -1,
        remove: -1,
        score,
        depth: 0,
        nodes: 0,
        elapsed: 1,
        pv: [],
      },
    ];
  }

  const snapshot = game.snapshot;
  const { own, opponent } = toBitboards(snapshot.board, snapshot.turn);
  const engine = new AlphaBetaEngine(depth, snapshot.flyAllowed);
  return engine.thinkMulti(
    own,
    opponent,
    snapshot.inHand[snapshot.turn],
    snapshot.inHand[otherColor(snapshot.turn)],
    snapshot.removing,
    null,
    millis,
    snapshot.quietPlies,
    snapshot.quietLimit,
    multiPV,
    onProgress,
  );
}

export function analyze(game: Game, depth: number, millis: number): Evaluation {
  const lines = analyzeMulti(game, depth, millis, 1);
  const best = lines[0] ?? null;
  if (!best) return { score: 0, best: null };
  return {
    score: best.score,
    best: best.to >= 0 || best.remove >= 0 ? best : null,
  };
}

export function runEngineJob(
  job: EngineJob,
  report: ((progress: AnalysisLine[]) => void) | null = null,
): unknown {
  if (job.type === 'ai') {
    return chooseMove(Game.deserialize(job.save), job.level, job.timeScale ?? 1);
  }
  if (job.type === 'eval') {
    return analyze(Game.deserialize(job.save), job.depth, job.millis);
  }
  if (job.type === 'multipv') {
    return analyzeMulti(
      Game.deserialize(job.save),
      job.depth,
      job.millis,
      job.multiPV ?? 3,
      report,
    );
  }

  const solver = new EndgameSolver();
  if (job.kind === 'defend') {
    return solver.defend(job.own, job.opponent, job.movesLeft);
  }
  if (job.kind === 'removal') {
    return solver.winningRemoval(job.own, job.opponent, job.movesLeft);
  }
  return solver.winningMove(job.own, job.opponent, job.movesLeft);
}
