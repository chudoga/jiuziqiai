import { bits, generateMoves, low, moveRemoved, moveTo, moveFrom, removable, MAX_MOVES } from './bitboard';

export class EndgameSolver {
  private readonly memo = new Map<string, boolean>();
  private readonly buffer = new Int32Array(MAX_MOVES);

  private moves(own: number, opponent: number): Int32Array {
    const count = generateMoves(own, opponent, 0, this.buffer, true);
    return this.buffer.slice(0, count);
  }

  private static moved(own: number, move: number): number {
    const from = moveFrom(move);
    return (own & ~(1 << from)) | (1 << moveTo(move));
  }

  private static taken(opponent: number, move: number): number {
    const removed = moveRemoved(move);
    return removed >= 0 ? opponent & ~(1 << removed) : opponent;
  }

  private wonAfter(own: number, opponent: number, left: number): boolean {
    if (bits(opponent) < 3) return true;
    const replies = this.moves(opponent, own);
    if (replies.length === 0) return true;
    if (left <= 0) return false;

    for (const reply of replies) {
      const defender = EndgameSolver.moved(opponent, reply);
      const attacker = EndgameSolver.taken(own, reply);
      if (bits(attacker) < 3 || !this.canWin(attacker, defender, left)) return false;
    }
    return true;
  }

  canWin(own: number, opponent: number, movesLeft: number): boolean {
    if (movesLeft <= 0) return false;
    const key = own + ',' + opponent + ',' + movesLeft;
    const known = this.memo.get(key);
    if (known !== undefined) return known;
    const result = this.winningMove(own, opponent, movesLeft) >= 0;
    this.memo.set(key, result);
    return result;
  }

  winningMove(own: number, opponent: number, movesLeft: number): number {
    const moves = this.moves(own, opponent);
    for (let pass = 0; pass < 2; pass += 1) {
      for (const move of moves) {
        const isCapture = moveRemoved(move) >= 0;
        if (isCapture !== (pass === 0)) continue;
        if (
          this.wonAfter(
            EndgameSolver.moved(own, move),
            EndgameSolver.taken(opponent, move),
            movesLeft - 1,
          )
        ) {
          return move;
        }
      }
    }
    return -1;
  }

  winningRemoval(own: number, opponent: number, movesLeft: number): number {
    const targets = removable(opponent);
    for (let point = 0; point < 24; point += 1) {
      if ((targets & (1 << point)) && this.wonAfter(own, opponent & ~(1 << point), movesLeft)) {
        return point;
      }
    }
    return -1;
  }

  defend(defender: number, attacker: number, movesLeft: number): number {
    let bestMove = -1;
    let bestScore = -1;

    for (const move of this.moves(defender, attacker)) {
      const nextDefender = EndgameSolver.moved(defender, move);
      const nextAttacker = EndgameSolver.taken(attacker, move);
      let score = 1000;

      if (bits(nextAttacker) >= 3) {
        for (let depth = 1; depth <= movesLeft; depth += 1) {
          if (this.canWin(nextAttacker, nextDefender, depth)) {
            score = depth;
            break;
          }
        }
      }

      score = score * 10 + (moveRemoved(move) >= 0 ? 1 : 0);
      if (score > bestScore) {
        bestScore = score;
        bestMove = move;
      }
    }

    return bestMove;
  }

  winningRemovalPoint(own: number, opponent: number, movesLeft: number): number {
    const targets = removable(opponent);
    for (let point = 0; point < 24; point += 1) {
      if ((targets & (1 << point)) && this.wonAfter(own, opponent & ~(1 << point), movesLeft)) {
        return point;
      }
    }
    return -1;
  }

  clear(): void {
    this.memo.clear();
  }
}
