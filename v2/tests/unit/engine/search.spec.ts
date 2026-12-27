import { describe, expect, it } from 'vitest';
import { Game } from '../../../src/domain';
import { analyzeMulti, chooseMove } from '../../../src/engine';

describe('search engine', () => {
  it('returns a legal opening move for a low difficulty setting', () => {
    const game = new Game();
    const move = chooseMove(game, 1);

    expect(move).not.toBeNull();
    expect(move?.from).toBe(-1);
    expect(move?.to).toBeGreaterThanOrEqual(0);
    expect(move?.to).toBeLessThan(24);
    expect(move?.depth).toBeGreaterThan(0);
  });

  it('produces multiple analysis lines with principal variations', () => {
    const game = new Game();
    const lines = analyzeMulti(game, 2, 250, 2);

    expect(lines.length).toBeGreaterThan(0);
    expect(lines[0]?.depth).toBeGreaterThan(0);
    expect(lines[0]?.pv.length).toBeGreaterThan(0);
  });
});
