import { Game } from '../domain/game';
import type { GameSnapshot } from '../domain/types';
import { otherColor } from '../domain/rules';
import {
  bits,
  encodeMove,
  generateMoves,
  MAX_MOVES,
  moveFrom,
  moveRemoved,
  moveTo,
  removable,
  shuffleMoves,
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

export function chooseMove(game: Game, level: number, timeScale = 1): EngineMove & { depth: number } | null {
  if (level <= 0) {
    const move = randomMove(game);
    return move ? { ...move, depth: 0 } : null;
  }
  if (level === 1) return searchMove(game, 3, 1000, timeScale, false);
  if (level === 2) return searchMove(game, 8, 2500, timeScale, false);
  if (level === 3) return searchMove(game, 5, 1100, timeScale, true);
  return searchMove(game, 0, 4500, timeScale, true);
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
