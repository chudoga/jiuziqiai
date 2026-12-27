import { describe, expect, it } from 'vitest';
import {
  bits,
  encodeMove,
  generateMoves,
  low,
  moveFrom,
  moveRemoved,
  moveTo,
  removable,
  MAX_MOVES,
} from '../../../src/engine';

describe('bitboard primitives', () => {
  it('counts and locates set bits', () => {
    expect(bits(0b10101)).toBe(3);
    expect(bits(0)).toBe(0);
    expect(low(0b1000)).toBe(3);
  });

  it('encodes and decodes placement, movement and capture fields', () => {
    const encoded = encodeMove(4, 9, 17);
    expect(moveFrom(encoded)).toBe(4);
    expect(moveTo(encoded)).toBe(9);
    expect(moveRemoved(encoded)).toBe(17);
  });

  it('generates all 24 opening placements', () => {
    const output = new Int32Array(MAX_MOVES);
    const count = generateMoves(0, 0, 9, output, true);
    expect(count).toBe(24);
  });

  it('encodes a mill-forming placement with each legal capture target', () => {
    const output = new Int32Array(MAX_MOVES);
    const own = (1 << 0) | (1 << 1);
    const opponent = 1 << 8;
    const count = generateMoves(own, opponent, 7, output, true);
    const moves = Array.from(output.slice(0, count));

    expect(
      moves.some(
        (move) => moveFrom(move) === -1 && moveTo(move) === 2 && moveRemoved(move) === 8,
      ),
    ).toBe(true);
  });

  it('prefers removing pieces outside mills unless all are protected', () => {
    const protectedAndFree = (1 << 0) | (1 << 1) | (1 << 2) | (1 << 8);
    expect(removable(protectedAndFree)).toBe(1 << 8);
    expect(removable((1 << 0) | (1 << 1) | (1 << 2))).toBe(
      (1 << 0) | (1 << 1) | (1 << 2),
    );
  });
});
