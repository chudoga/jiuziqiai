import {
  ADJ,
  ALL_POINTS,
  bits,
  closes,
  encodeMove,
  generateMoves,
  low,
  MAX_MOVES,
  MAX_PLY,
  moveFrom,
  moveRemoved,
  moveTo,
  removable,
  shuffleMoves,
  WIN,
} from './bitboard';

export interface EngineMove {
  from: number;
  to: number;
  remove: number;
}

export interface AnalysisLine extends EngineMove {
  score: number;
  depth: number;
  nodes: number;
  elapsed: number;
  pv: EngineMove[];
}

export type PastPositionLookup = (
  nextOwn: number,
  nextOpponent: number,
  nextOwnHand: number,
  nextOpponentHand: number,
) => number;

export type AnalysisProgress = (lines: AnalysisLine[]) => void;

const STOP_SEARCH = {};

export class AlphaBetaEngine {
  private readonly maxDepth: number;
  private readonly flying: boolean;
  private readonly table: Int32Array;
  private readonly tableMeta: Uint8Array;
  private readonly tableMove: Uint32Array;
  private readonly tableMask: number;
  private readonly moveBuffers: Int32Array[] = [];
  private readonly moveRanks: Float64Array[] = [];
  private readonly killers: [number, number][] = [];
  private readonly history = new Float64Array(1 << 10);
  private readonly pathLow = new Int32Array(MAX_PLY);
  private readonly pathHigh = new Int32Array(MAX_PLY);
  private limit = 100;
  private deadline = 0;
  nodes = 0;
  depthReached = 0;
  score = 0;

  constructor(maxDepth: number, flying: boolean) {
    this.maxDepth = maxDepth || MAX_PLY - 9;
    this.flying = flying;
    const slots = 1 << (this.maxDepth < 10 ? 16 : 20);
    this.table = new Int32Array(slots * 4);
    this.tableMeta = new Uint8Array(slots);
    this.tableMove = new Uint32Array(slots);
    this.tableMask = slots - 1;

    for (let ply = 0; ply < MAX_PLY; ply += 1) {
      this.moveBuffers.push(new Int32Array(MAX_MOVES));
      this.moveRanks.push(new Float64Array(MAX_MOVES));
      this.killers.push([0, 0]);
    }
  }

  evaluate(own: number, opponent: number, ownHand: number, opponentHand: number): number {
    const mine = bits(own) + ownHand;
    const theirs = bits(opponent) + opponentHand;
    let score = 120 * (mine - theirs);
    const placing = ownHand > 0 || opponentHand > 0;
    const millValue = placing ? 10 : 22;
    const twoValue = placing ? 8 : 12;
    const empty = ALL_POINTS & ~(own | opponent);
    let myTwo = 0;
    let opponentTwo = 0;
    let myFork = 0;
    let opponentFork = 0;
    let myReady = 0;
    let opponentReady = 0;
    let myMills = 0;
    let opponentMills = 0;
    const myFly = this.flying && ownHand === 0 && mine === 3;
    const opponentFly = this.flying && opponentHand === 0 && theirs === 3;

    for (let index = 0; index < 16; index += 1) {
      const line = (awaitLine(index));
      const mineOnLine = own & line;
      const opponentOnLine = opponent & line;

      if (mineOnLine === line) {
        score += millValue;
        myMills |= line;
      } else if (opponentOnLine === line) {
        score -= millValue;
        opponentMills |= line;
      } else if (opponentOnLine === 0 && bits(mineOnLine) === 2) {
        const gap = line & empty;
        if (myTwo & gap) myFork += 1;
        myTwo |= gap;
        const point = low(gap);
        if (ownHand > 0 || myFly || ((ADJ[point] ?? 0) & own & ~line)) myReady += 1;
        score += twoValue;
      } else if (mineOnLine === 0 && bits(opponentOnLine) === 2) {
        const gap = line & empty;
        if (opponentTwo & gap) opponentFork += 1;
        opponentTwo |= gap;
        const point = low(gap);
        if (opponentHand > 0 || opponentFly || ((ADJ[point] ?? 0) & opponent & ~line)) {
          opponentReady += 1;
        }
        score -= twoValue;
      }
    }

    score += 30 * Math.min(1, myReady) + 8 * Math.max(0, myReady - 1);
    score -= 14 * Math.min(1, opponentReady) + 26 * Math.max(0, opponentReady - 1);
    score += 20 * myFork - 20 * opponentFork;

    if (!placing) {
      let myMobility = 0;
      let opponentMobility = 0;
      let myStuck = 0;
      let opponentStuck = 0;

      for (let pieces = own; pieces !== 0; pieces &= pieces - 1) {
        const mobility = bits((ADJ[low(pieces)] ?? 0) & empty);
        myMobility += mobility;
        if (!mobility) myStuck += 1;
      }
      for (let pieces = opponent; pieces !== 0; pieces &= pieces - 1) {
        const mobility = bits((ADJ[low(pieces)] ?? 0) & empty);
        opponentMobility += mobility;
        if (!mobility) opponentStuck += 1;
      }

      if (!myFly) score += 6 * myMobility - 9 * myStuck;
      if (!opponentFly) score -= 6 * opponentMobility - 9 * opponentStuck;
      for (let pieces = own & myMills; pieces !== 0; pieces &= pieces - 1) {
        if ((ADJ[low(pieces)] ?? 0) & empty) score += 7;
      }
      for (let pieces = opponent & opponentMills; pieces !== 0; pieces &= pieces - 1) {
        if ((ADJ[low(pieces)] ?? 0) & empty) score -= 7;
      }
    } else {
      for (let pieces = own; pieces !== 0; pieces &= pieces - 1) {
        score += 12 * bits((ADJ[low(pieces)] ?? 0) & empty);
      }
      for (let pieces = opponent; pieces !== 0; pieces &= pieces - 1) {
        score -= 12 * bits((ADJ[low(pieces)] ?? 0) & empty);
      }
    }

    return score;
  }

  private extractPrincipalVariation(
    own: number,
    opponent: number,
    ownHand: number,
    opponentHand: number,
    maxLength = 6,
  ): EngineMove[] {
    const variation: EngineMove[] = [];
    let currentOwn = own;
    let currentOpponent = opponent;
    let currentOwnHand = ownHand;
    let currentOpponentHand = opponentHand;
    const seen = new Set<string>();
    const legalBuffer = new Int32Array(MAX_MOVES);

    for (let step = 0; step < maxLength; step += 1) {
      if (currentOwnHand === 0 && bits(currentOwn) < 3) break;
      const lowKey = currentOwn | (currentOwnHand << 24);
      const highKey = currentOpponent | (currentOpponentHand << 24);
      const key = lowKey + ',' + highKey;
      if (seen.has(key)) break;
      seen.add(key);

      let hash = Math.imul(lowKey, 0x9e3779b1) ^ Math.imul(highKey, 0x85ebca77);
      hash ^= hash >>> 15;
      hash = Math.imul(hash, 0x2c1b3c6d);
      hash ^= hash >>> 13;
      const slot = (hash & this.tableMask) * 4;
      if (
        this.table[slot] !== lowKey ||
        this.table[slot + 1] !== highKey ||
        this.tableMeta[slot >> 2] === 0
      ) {
        break;
      }

      const move = this.tableMove[slot >> 2] ?? 0;
      if (!move) break;
      const legalCount = generateMoves(
        currentOwn,
        currentOpponent,
        currentOwnHand,
        legalBuffer,
        this.flying,
      );
      let isLegal = false;
      for (let index = 0; index < legalCount; index += 1) {
        if (legalBuffer[index] === move) {
          isLegal = true;
          break;
        }
      }
      if (!isLegal) break;

      const from = moveFrom(move);
      const to = moveTo(move);
      const remove = moveRemoved(move);
      variation.push({ from, to, remove });
      if (from >= 0) currentOwn &= ~(1 << from);
      else currentOwnHand -= 1;
      if (to >= 0) currentOwn |= 1 << to;
      if (remove >= 0) currentOpponent &= ~(1 << remove);

      [currentOwn, currentOpponent] = [currentOpponent, currentOwn];
      [currentOwnHand, currentOpponentHand] = [currentOpponentHand, currentOwnHand];
    }

    return variation;
  }

  think(
    own: number,
    opponent: number,
    ownHand: number,
    opponentHand: number,
    removing: boolean,
    past: PastPositionLookup | null,
    millis: number,
    quiet = 0,
    limit = 100,
  ): number {
    const result = this.thinkMulti(
      own,
      opponent,
      ownHand,
      opponentHand,
      removing,
      past,
      millis,
      quiet,
      limit,
      1,
    );
    return result.length
      ? encodeMove(result[0]?.from ?? -1, result[0]?.to ?? -1, result[0]?.remove ?? -1)
      : -1;
  }

  thinkMulti(
    own: number,
    opponent: number,
    ownHand: number,
    opponentHand: number,
    removing: boolean,
    past: PastPositionLookup | null,
    millis: number,
    quiet = 0,
    limit = 100,
    multiPV = 3,
    onProgress: AnalysisProgress | null = null,
  ): AnalysisLine[] {
    this.limit = limit;
    this.score = 0;
    this.deadline = Date.now() + millis;
    const startTime = Date.now();
    const root = new Int32Array(MAX_MOVES);
    let count = 0;

    if (removing) {
      for (let targets = removable(opponent); targets !== 0; targets &= targets - 1) {
        root[count++] = encodeMove(-1, -1, low(targets));
      }
    } else {
      count = generateMoves(own, opponent, ownHand, root, this.flying);
    }
    if (count === 0) return [];

    shuffleMoves(root, count);
    for (let index = 0, captureIndex = 0; index < count; index += 1) {
      if (moveRemoved(root[index] ?? 0) >= 0) {
        const value = root[index] ?? 0;
        root[index] = root[captureIndex] ?? 0;
        root[captureIndex] = value;
        captureIndex += 1;
      }
    }

    const lineCount = Math.min(multiPV, count);
    let bestLines: AnalysisLine[] = [];

    try {
      for (let depth = 1; depth <= this.maxDepth; depth += 1) {
        const currentIteration: AnalysisLine[] = [];
        const excluded = new Set<number>();

        for (let pvIndex = 0; pvIndex < lineCount; pvIndex += 1) {
          let alpha = -2 * WIN;
          let foundIndex = -1;

          for (let index = 0; index < count; index += 1) {
            const move = root[index] ?? 0;
            if (excluded.has(move)) continue;
            const from = moveFrom(move);
            const to = moveTo(move);
            const remove = moveRemoved(move);
            let nextOwn = own;
            let nextOpponent = opponent;
            let nextOwnHand = ownHand;
            if (from >= 0) nextOwn ^= 1 << from;
            if (to >= 0) {
              nextOwn |= 1 << to;
              if (from < 0) nextOwnHand -= 1;
            }
            if (remove >= 0) nextOpponent &= ~(1 << remove);
            this.pathLow[0] = own | (ownHand << 24);
            this.pathHigh[0] = opponent | (opponentHand << 24);
            const nextQuiet = remove >= 0 ? 0 : from >= 0 ? quiet + 1 : quiet;
            let value: number;

            if (foundIndex === -1) {
              value = -this.search(
                nextOpponent,
                nextOwn,
                opponentHand,
                nextOwnHand,
                depth - 1,
                -2 * WIN,
                -alpha,
                1,
                nextQuiet,
              );
            } else {
              value = -this.search(
                nextOpponent,
                nextOwn,
                opponentHand,
                nextOwnHand,
                depth - 1,
                -alpha - 1,
                -alpha,
                1,
                nextQuiet,
              );
              if (value > alpha) {
                value = -this.search(
                  nextOpponent,
                  nextOwn,
                  opponentHand,
                  nextOwnHand,
                  depth - 1,
                  -2 * WIN,
                  -alpha,
                  1,
                  nextQuiet,
                );
              }
            }

            if (from >= 0 && remove < 0 && past && value > 0) {
              const occurrences = past(
                nextOpponent,
                nextOwn,
                opponentHand,
                nextOwnHand,
              );
              if (occurrences >= 2) value = 0;
              else if (occurrences === 1) value = Math.max(0, value - 90);
            }

            if (value > alpha || foundIndex === -1) {
              alpha = value;
              foundIndex = index;
            }
          }

          if (foundIndex >= 0) {
            const move = root[foundIndex] ?? 0;
            excluded.add(move);
            const from = moveFrom(move);
            const to = moveTo(move);
            const remove = moveRemoved(move);
            let nextOwn = own;
            let nextOpponent = opponent;
            let nextOwnHand = ownHand;
            if (from >= 0) nextOwn ^= 1 << from;
            if (to >= 0) {
              nextOwn |= 1 << to;
              if (from < 0) nextOwnHand -= 1;
            }
            if (remove >= 0) nextOpponent &= ~(1 << remove);
            const tail = this.extractPrincipalVariation(
              nextOpponent,
              nextOwn,
              opponentHand,
              nextOwnHand,
              5,
            );
            currentIteration.push({
              from,
              to,
              remove,
              score: alpha,
              depth,
              nodes: this.nodes,
              elapsed: Math.max(1, Date.now() - startTime),
              pv: [{ from, to, remove }, ...tail],
            });
          }
        }

        let insertPosition = 0;
        for (const line of currentIteration) {
          const move = encodeMove(line.from, line.to, line.remove);
          const index = root.indexOf(move);
          if (index > insertPosition) {
            root.copyWithin(insertPosition + 1, insertPosition, index);
            root[insertPosition] = move;
          }
          insertPosition += 1;
        }

        bestLines = currentIteration;
        this.depthReached = depth;
        if (bestLines.length > 0) this.score = bestLines[0]?.score ?? 0;
        if (onProgress && bestLines.length > 0 && depth >= 3) onProgress(bestLines);
        if (
          bestLines.length > 0 &&
          Math.abs(bestLines[0]?.score ?? 0) > WIN - MAX_PLY &&
          lineCount === 1
        ) {
          break;
        }
        if (count === 1) break;
      }
    } catch (error) {
      if (error !== STOP_SEARCH) throw error;
    }

    return bestLines;
  }

  private search(
    own: number,
    opponent: number,
    ownHand: number,
    opponentHand: number,
    depth: number,
    alpha: number,
    beta: number,
    ply: number,
    quiet: number,
  ): number {
    this.nodes += 1;
    if ((this.nodes & 1023) === 0 && Date.now() > this.deadline) throw STOP_SEARCH;
    if (ownHand === 0 && bits(own) < 3) return -(WIN - ply);

    let lowKey = own | (ownHand << 24);
    let highKey = opponent | (opponentHand << 24);
    if (ownHand === 0 && opponentHand === 0) {
      for (let index = ply - 2; index >= 0; index -= 2) {
        if (this.pathLow[index] === lowKey && this.pathHigh[index] === highKey) return 0;
      }
    }
    this.pathLow[ply] = lowKey;
    this.pathHigh[ply] = highKey;

    const quietLimit =
      ownHand === 0 && opponentHand === 0 && bits(own) === 3 && bits(opponent) === 3
        ? 20
        : this.limit;
    const left = quietLimit - quiet;
    if (left <= 0) {
      const moves = this.moveBuffers[ply]!;
      return generateMoves(own, opponent, ownHand, moves, this.flying)
        ? 0
        : -(WIN - ply);
    }
    if (left <= 20) {
      lowKey |= (quiet & 15) << 28;
      highKey |= ((quiet >> 4) & 7) << 28;
    }

    const isQuiet = depth <= 0;
    let stand = 0;
    if (isQuiet) {
      stand = this.evaluate(own, opponent, ownHand, opponentHand);
      if (left < 20) stand = (stand * (left + 4) / 24) | 0;
      if (stand >= beta || depth <= -4 || ply >= MAX_PLY - 2) return stand;
      if (stand > alpha) alpha = stand;
    }

    let hash = Math.imul(lowKey, 0x9e3779b1) ^ Math.imul(highKey, 0x85ebca77);
    hash ^= hash >>> 15;
    hash = Math.imul(hash, 0x2c1b3c6d);
    hash ^= hash >>> 13;
    const slot = (hash & this.tableMask) * 4;
    let tableMove = 0;

    if (
      this.table[slot] === lowKey &&
      this.table[slot + 1] === highKey &&
      this.tableMeta[slot >> 2] !== 0
    ) {
      const meta = this.tableMeta[slot >> 2] ?? 0;
      tableMove = this.tableMove[slot >> 2] ?? 0;
      const storedDepth = (meta & 63) - 16;
      const flag = (meta >>> 6) & 3;
      let value = this.table[slot + 2] ?? 0;
      if (value > WIN - MAX_PLY) value -= ply;
      else if (value < -(WIN - MAX_PLY)) value += ply;
      if (
        !isQuiet &&
        storedDepth >= depth &&
        (flag === 0 || (flag === 1 && value >= beta) || (flag === 2 && value <= alpha))
      ) {
        return value;
      }
    }

    const moves = this.moveBuffers[ply]!;
    const ranks = this.moveRanks[ply]!;
    let count = generateMoves(own, opponent, ownHand, moves, this.flying);
    if (count === 0) return -(WIN - ply);

    if (isQuiet) {
      let captures = 0;
      for (let index = 0; index < count; index += 1) {
        if (moveRemoved(moves[index] ?? 0) >= 0) moves[captures++] = moves[index] ?? 0;
      }
      count = captures;
      if (count === 0) return stand;
    }

    const killers = this.killers[ply]!;
    for (let index = 0; index < count; index += 1) {
      const move = moves[index] ?? 0;
      const to = moveTo(move);
      let rank = this.history[move & 1023] ?? 0;
      if (move === tableMove) rank = 1 << 30;
      else if (moveRemoved(move) >= 0) rank = (1 << 28) + rank;
      else if (closes(opponent | (1 << to), to)) rank = (1 << 26) + rank;
      else if (move === killers[0] || move === killers[1]) rank = (1 << 24) + rank;
      ranks[index] = rank;
    }

    const startAlpha = alpha;
    let best = isQuiet ? stand : -2 * WIN;
    let bestMove = 0;

    for (let index = 0; index < count; index += 1) {
      let pick = index;
      for (let candidate = index + 1; candidate < count; candidate += 1) {
        if ((ranks[candidate] ?? 0) > (ranks[pick] ?? 0)) pick = candidate;
      }
      const selectedMove = moves[pick] ?? 0;
      moves[pick] = moves[index] ?? 0;
      ranks[pick] = ranks[index] ?? 0;
      moves[index] = selectedMove;

      const from = moveFrom(selectedMove);
      const to = moveTo(selectedMove);
      const remove = moveRemoved(selectedMove);
      let nextOwn = own | (1 << to);
      let nextOpponent = opponent;
      let nextOwnHand = ownHand;
      if (from >= 0) nextOwn &= ~(1 << from);
      else nextOwnHand -= 1;
      if (remove >= 0) nextOpponent &= ~(1 << remove);
      const nextQuiet = remove >= 0 ? 0 : from >= 0 ? quiet + 1 : quiet;
      let value: number;

      if (index === 0) {
        value = -this.search(
          nextOpponent,
          nextOwn,
          opponentHand,
          nextOwnHand,
          depth - 1,
          -beta,
          -alpha,
          ply + 1,
          nextQuiet,
        );
      } else {
        value = -this.search(
          nextOpponent,
          nextOwn,
          opponentHand,
          nextOwnHand,
          depth - 1,
          -alpha - 1,
          -alpha,
          ply + 1,
          nextQuiet,
        );
        if (value > alpha && value < beta) {
          value = -this.search(
            nextOpponent,
            nextOwn,
            opponentHand,
            nextOwnHand,
            depth - 1,
            -beta,
            -alpha,
            ply + 1,
            nextQuiet,
          );
        }
      }

      if (value > best) {
        best = value;
        bestMove = selectedMove;
      }
      if (value > alpha) alpha = value;

      if (alpha >= beta) {
        if (remove < 0) {
          if (killers[0] !== selectedMove) {
            killers[1] = killers[0];
            killers[0] = selectedMove;
          }
          const historyIndex = selectedMove & 1023;
          this.history[historyIndex] = (this.history[historyIndex] ?? 0) + Math.max(1, depth * depth);
          if ((this.history[historyIndex] ?? 0) > 1 << 20) {
            for (let historyIndex = 0; historyIndex < this.history.length; historyIndex += 1) {
              this.history[historyIndex] = (this.history[historyIndex] ?? 0) / 2;
            }
          }
        }
        break;
      }
    }

    if (!isQuiet) {
      let stored = best;
      if (stored > WIN - MAX_PLY) stored += ply;
      else if (stored < -(WIN - MAX_PLY)) stored -= ply;
      const flag = best >= beta ? 1 : best <= startAlpha ? 2 : 0;
      this.table[slot] = lowKey;
      this.table[slot + 1] = highKey;
      this.table[slot + 2] = stored;
      this.tableMeta[slot >> 2] = ((depth + 16) & 63) | ((flag & 3) << 6);
      this.tableMove[slot >> 2] = bestMove >>> 0;
    }

    return best;
  }
}

function awaitLine(index: number): number {
  // LINE is a fixed 16-element bit-mask table generated from the domain mills.
  return (LINE_MASKS[index] ?? 0);
}

import { LINE as LINE_MASKS } from './bitboard';
