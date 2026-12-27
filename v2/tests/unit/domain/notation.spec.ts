import { describe, expect, it } from 'vitest';
import { formatMove, formatNotation, gridOf, pointName } from '../../../src/domain';

describe('board coordinates and notation', () => {
  it('maps all 24 points to stable coordinates', () => {
    expect(pointName(0)).toBe('a7');
    expect(pointName(1)).toBe('c7');
    expect(pointName(2)).toBe('g7');
    expect(pointName(23)).toBe('c4');
    expect(gridOf(0)).toEqual([0, 0]);
    expect(pointName(-1)).toBe('');
    expect(() => gridOf(24)).toThrow(RangeError);
  });

  it('formats placements, moves and captures', () => {
    expect(formatMove({ player: 1, kind: 'place', from: null, to: 0, remove: null })).toBe('a7');
    expect(formatMove({ player: 2, kind: 'move', from: 0, to: 1, remove: 8 })).toBe('a7-c7xb6');
    expect(
      formatNotation([{ player: 1, kind: 'place', from: null, to: 0, remove: null }]),
    ).toEqual(['红 a7']);
  });
});
