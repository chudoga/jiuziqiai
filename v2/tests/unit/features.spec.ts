import { describe, expect, it } from 'vitest';
import { parseFEN } from '../../src/domain/fen';
import { PUZZLE_CATALOG } from '../../src/features/puzzles/catalog';

describe('migrated puzzle catalog', () => {
  it('contains thirty uniquely identified puzzles with valid Nine Men\'s Morris positions', () => {
    expect(PUZZLE_CATALOG).toHaveLength(30);
    expect(new Set(PUZZLE_CATALOG.map((puzzle) => puzzle.id)).size).toBe(30);
    for (const puzzle of PUZZLE_CATALOG) {
      const position = parseFEN(puzzle.fen);
      expect(position.board).toHaveLength(24);
      expect(position.inHand[1]).toBe(0);
      expect(position.inHand[2]).toBe(0);
      expect(puzzle.movesToWin).toBeGreaterThanOrEqual(2);
      expect(puzzle.movesToWin).toBeLessThanOrEqual(4);
    }
  });

  it('keeps the original difficulty tiers', () => {
    expect(PUZZLE_CATALOG.filter((puzzle) => puzzle.level === 'beginner')).toHaveLength(10);
    expect(PUZZLE_CATALOG.filter((puzzle) => puzzle.level === 'intermediate')).toHaveLength(10);
    expect(PUZZLE_CATALOG.filter((puzzle) => puzzle.level === 'advanced')).toHaveLength(10);
  });
});
