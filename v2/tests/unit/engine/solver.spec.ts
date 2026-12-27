import { describe, expect, it } from 'vitest';
import { EndgameSolver, moveFrom, moveRemoved, moveTo } from '../../../src/engine';

describe('endgame solver', () => {
  it('finds an immediate mill capture that reduces the opponent below three pieces', () => {
    const own = (1 << 0) | (1 << 1) | (1 << 3);
    const opponent = (1 << 8) | (1 << 10) | (1 << 12);
    const solver = new EndgameSolver();
    const move = solver.winningMove(own, opponent, 1);

    expect(move).not.toBe(-1);
    expect(moveFrom(move)).toBe(3);
    expect(moveTo(move)).toBe(2);
    expect([8, 10, 12]).toContain(moveRemoved(move));
  });

  it('finds a winning removal when one opponent piece is enough to decide the game', () => {
    const own = (1 << 0) | (1 << 1);
    const opponent = (1 << 8) | (1 << 10) | (1 << 12);
    const solver = new EndgameSolver();

    expect([8, 10, 12]).toContain(solver.winningRemoval(own, opponent, 1));
  });
});
