import { describe, expect, it } from 'vitest';
import {
  MILLS,
  adjacent,
  canRemove,
  isFlying,
  isInMill,
  legalMoves,
} from '../../../src/domain';
import { createInitialSnapshot } from '../../../src/domain/position';

describe('Nine Men's Morris rules', () => {
  it('defines all 16 mills and the 24-point adjacency graph', () => {
    expect(MILLS).toHaveLength(16);
    expect(adjacent(0, 1)).toBe(true);
    expect(adjacent(0, 7)).toBe(true);
    expect(adjacent(1, 9)).toBe(true);
    expect(adjacent(0, 8)).toBe(false);
    expect(adjacent(-1, 0)).toBe(false);
    expect(adjacent(0, 24)).toBe(false);
  });

  it('detects mills only when all three points contain the same color', () => {
    const board = Array(24).fill(0);
    board[0] = 1;
    board[1] = 1;
    board[2] = 1;

    expect(isInMill(board, 0)).toBe(true);
    expect(isInMill(board, 1)).toBe(true);
    expect(isInMill(board, 2)).toBe(true);
    expect(isInMill(board, 3)).toBe(false);
  });

  it('protects pieces in mills while an opponent piece outside a mill remains', () => {
    const board = Array(24).fill(0);
    board[0] = 2;
    board[1] = 2;
    board[2] = 2;
    board[8] = 2;

    expect(canRemove(board, 1, 0)).toBe(false);
    expect(canRemove(board, 1, 8)).toBe(true);
  });

  it('allows removing any opponent piece when all opponent pieces are in mills', () => {
    const board = Array(24).fill(0);
    board[0] = 2;
    board[1] = 2;
    board[2] = 2;

    expect(canRemove(board, 1, 0)).toBe(true);
    expect(canRemove(board, 1, 1)).toBe(true);
  });

  it('enables flying only when a player has exactly three pieces and no reserve', () => {
    const state = createInitialSnapshot();
    state.inHand = [0, 0, 0];
    state.board[0] = 1;
    state.board[2] = 1;
    state.board[4] = 1;

    expect(isFlying(state, 1)).toBe(true);
    state.board[6] = 1;
    expect(isFlying(state, 1)).toBe(false);
  });

  it('offers all empty points during the placement phase', () => {
    const state = createInitialSnapshot();
    expect(legalMoves(state)).toHaveLength(24);
    expect(legalMoves(state)[0]).toEqual({ from: null, to: 0 });
  });
});
