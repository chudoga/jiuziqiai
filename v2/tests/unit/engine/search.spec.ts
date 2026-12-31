import { describe, expect, it } from 'vitest';
import { Game } from '../../../src/domain';
import { analyzeMulti, chooseMove, normalizeEngineLevel } from '../../../src/engine';
import { engineLevelForDifficulty } from '../../../src/stores/playStore';

describe('search engine', () => {
  it('maps all five play difficulty labels to distinct engine levels', () => {
    expect([
      'beginner',
      'novice',
      'intermediate',
      'advanced',
      'master',
    ].map((difficulty) => engineLevelForDifficulty(difficulty as Parameters<typeof engineLevelForDifficulty>[0])))
      .toEqual([0, 1, 2, 3, 4]);
  });

  it('maps valid engine levels distinctly and falls back to master for invalid values', () => {
    expect([0, 1, 2, 3, 4].map(normalizeEngineLevel)).toEqual([0, 1, 2, 3, 4]);
    expect(normalizeEngineLevel(-1)).toBe(4);
    expect(normalizeEngineLevel(5)).toBe(4);
    expect(normalizeEngineLevel(2.5)).toBe(4);
    expect(normalizeEngineLevel(Number.NaN)).toBe(4);
  });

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
