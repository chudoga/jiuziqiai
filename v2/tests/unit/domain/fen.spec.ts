import { describe, expect, it } from 'vitest';
import { parseFEN, serializeFEN } from '../../../src/domain';

describe('FEN interchange', () => {
  it('round-trips the initial position', () => {
    const fen = '........................_9_9_1_0_1_0_0';
    expect(serializeFEN(parseFEN(fen))).toBe(fen);
  });

  it('accepts the six-field position form and preserves unknown capture counts', () => {
    const fen = 'rr......b..............._7_8_1_0_1';
    const parsed = parseFEN(fen);
    expect(parsed.captured).toEqual([0, null, null]);
    expect(serializeFEN(parsed)).toBe('rr......b..............._7_8_1_0_1_?_?');
  });

  it('rejects malformed boards, invalid turn values and reserve imbalance', () => {
    expect(() => parseFEN('not-a-position')).toThrow(/FEN/);
    expect(() => parseFEN('.'.repeat(24) + '_9_7_1_0_1_0_0')).toThrow(/差距/);
    expect(() => parseFEN('.'.repeat(24) + '_9_9_3_0_1_0_0')).toThrow(/行棋方/);
  });

  it('rejects a capture count that violates the nine-piece conservation rule', () => {
    const board = 'r'.repeat(3) + '.'.repeat(21);
    expect(() => parseFEN(board + '_6_9_1_0_1_0_0')).toThrow(/总数不守恒/);
  });
});
