import { describe, expect, it } from 'vitest';
import { parseFEN } from '../../src/domain/fen';
import { Game } from '../../src/domain/game';
import { PUZZLE_CATALOG, solvePuzzleLine } from '../../src/features/puzzles/catalog';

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

  it('generates legal multi-step solution lines with automatic defender replies', () => {
    for (const puzzle of PUZZLE_CATALOG) {
      const line = solvePuzzleLine(puzzle);
      expect(line.length).toBeGreaterThan(0);
      expect(line[0]?.player).toBe(1);
      expect(line.filter((step) => step.player === 1).length).toBeLessThanOrEqual(puzzle.movesToWin);

      const game = Game.fromFEN(puzzle.fen);
      for (const step of line) {
        expect(game.snapshot.turn).toBe(step.player);
        const moved = step.from < 0 ? game.place(step.to) : game.move(step.from, step.to);
        expect(moved).toBe(true);
        if (step.remove >= 0) expect(game.remove(step.remove)).toBe(true);
      }
    }
  });
});


describe('deterministic mill and capture domain regression', () => {
  it('allows only legal opponent captures in a mill-removal phase', () => {
    const game = Game.fromFEN('rrr.....bb.............._6_7_1_1_1_0_0');

    expect(game.phase).toBe('removing');
    expect(game.getLegalRemovals()).toEqual(expect.arrayContaining([8, 9]));
    expect(game.canRemove(0)).toBe(false);
    expect(game.remove(0)).toBe(false);
    expect(game.snapshot.removing).toBe(true);
    expect(game.count(1)).toBe(3);
    expect(game.count(2)).toBe(2);

    expect(game.canRemove(8)).toBe(true);
    expect(game.remove(8)).toBe(true);
    expect(game.snapshot.removing).toBe(false);
    expect(game.count(1)).toBe(3);
    expect(game.count(2)).toBe(1);
    expect(game.snapshot.captured[2]).toBe(1);
    expect(game.snapshot.turn).toBe(2);
    expect(game.phase).toBe('placing');
  });
});
