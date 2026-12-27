import { describe, expect, it } from 'vitest';
import {
  boardLineSegments,
  boardPointPosition,
  hitTestBoardPoint,
} from '../../../src/board/geometry';

describe('board geometry', () => {
  it('maps all 24 point indices to unique positions', () => {
    const positions = Array.from({ length: 24 }, (_, point) =>
      boardPointPosition(point, 600),
    );
    const unique = new Set(positions.map((position) => position.x + ':' + position.y));

    expect(positions).toHaveLength(24);
    expect(unique.size).toBe(24);
  });

  it('round-trips every point through hit testing', () => {
    for (let point = 0; point < 24; point += 1) {
      const position = boardPointPosition(point, 600);
      expect(hitTestBoardPoint(position.x, position.y, 600, 1)).toBe(point);
    }
  });

  it('rotates point positions consistently when the board is flipped', () => {
    for (let point = 0; point < 24; point += 1) {
      const normal = boardPointPosition(point, 600);
      const flipped = boardPointPosition(point, 600, 0.09, true);
      expect(flipped.x).toBeCloseTo(600 - normal.x);
      expect(flipped.y).toBeCloseTo(600 - normal.y);
      expect(hitTestBoardPoint(flipped.x, flipped.y, 600, 1, true)).toBe(point);
    }
  });

  it('rejects hits outside the tolerance and invalid coordinates', () => {
    expect(hitTestBoardPoint(0, 0, 600, 2)).toBeNull();
    expect(hitTestBoardPoint(Number.NaN, 0, 600, 10)).toBeNull();
    expect(() => boardPointPosition(24, 600)).toThrow(RangeError);
  });

  it('describes all 16 board lines', () => {
    expect(boardLineSegments()).toHaveLength(16);
  });
});
