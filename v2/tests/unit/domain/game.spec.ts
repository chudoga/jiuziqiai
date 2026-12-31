import { describe, expect, it } from 'vitest';
import { Game, createInitialSnapshot } from '../../../src/domain';

describe('Game aggregate', () => {
  it('starts with nine reserves per side and exports a round-trippable FEN', () => {
    const game = new Game();
    const restored = Game.fromFEN(game.toFEN());

    expect(game.phase).toBe('placing');
    expect(game.snapshot.inHand).toEqual([0, 9, 9]);
    expect(restored.toFEN()).toBe(game.toFEN());
    expect(restored.snapshot.turn).toBe(1);
  });

  it('enters the removal phase after a mill and undo restores each action', () => {
    const board = Array(24).fill('.');
    board[0] = 'r';
    board[1] = 'r';
    board[8] = 'b';
    const game = Game.fromFEN(board.join('') + '_7_8_1_0_1_0_0');
    const before = game.toFEN();

    expect(game.place(2)).toBe(true);
    expect(game.phase).toBe('removing');
    expect(game.getLegalRemovals()).toEqual([8]);
    expect(game.remove(8)).toBe(true);
    expect(game.snapshot.captured[2]).toBe(1);
    expect(game.snapshot.turn).toBe(2);

    expect(game.undo()).toBe(true);
    expect(game.phase).toBe('removing');
    expect(game.snapshot.board[8]).toBe(2);
    expect(game.undo()).toBe(true);
    expect(game.toFEN()).toBe(before);
  });

  it('rejects illegal moves without mutating the game', () => {
    const game = new Game();
    const before = game.serialize();

    expect(game.place(24)).toBe(false);
    expect(game.place(0)).toBe(true);
    expect(game.place(0)).toBe(false);
    expect(game.snapshot.board[0]).toBe(1);
    expect(game.snapshot.inHand[1]).toBe(8);
    expect(game.serialize()).not.toBe(before);
  });

  it('does not allow movement while the current player still has reserves to place', () => {
    const board = Array(24).fill('.');
    board[0] = 'r';
    board[8] = 'b';
    const game = Game.fromFEN(board.join('') + '_8_8_1_0_1_0_0');

    expect(game.canMove(0, 1)).toBe(false);
    expect(game.move(0, 1)).toBe(false);
    expect(game.place(1)).toBe(true);
  });

  it('allows flying to any empty point when exactly three pieces remain', () => {
    const board = Array(24).fill('.');
    for (const point of [0, 2, 4]) board[point] = 'r';
    for (const point of [8, 10, 12]) board[point] = 'b';
    const flying = Game.fromFEN(board.join('') + '_0_0_1_0_1_6_6');
    const grounded = Game.fromFEN(board.join('') + '_0_0_1_0_0_6_6');

    expect(flying.canMove(0, 23)).toBe(true);
    expect(grounded.canMove(0, 23)).toBe(false);
    expect(grounded.canMove(0, 1)).toBe(true);
  });

  it('declares a repetition draw after the same side-to-move position occurs three times', () => {
    const state = createInitialSnapshot();
    state.board = Array(24).fill(0);
    for (const point of [0, 2, 4]) state.board[point] = 1;
    for (const point of [8, 10, 12]) state.board[point] = 2;
    state.inHand = [0, 0, 0];
    state.captured = [0, 6, 6];
    state.flyAllowed = false;
    const game = Game.fromSnapshot(state);

    for (let cycle = 0; cycle < 2; cycle += 1) {
      expect(game.move(0, 1)).toBe(true);
      expect(game.move(8, 9)).toBe(true);
      expect(game.move(1, 0)).toBe(true);
      expect(game.move(9, 8)).toBe(true);
    }

    expect(game.result).toEqual({ type: 'draw', reason: 'repetition' });
    expect(game.phase).toBe('finished');
  });

  it('uses the shorter 3-vs-3 draw limit and supports agreement, resignation and undo', () => {
    const state = createInitialSnapshot();
    state.board = Array(24).fill(0);
    for (const point of [0, 2, 4]) state.board[point] = 1;
    for (const point of [8, 10, 12]) state.board[point] = 2;
    state.inHand = [0, 0, 0];
    state.captured = [0, 6, 6];
    state.quietPlies = 19;
    state.flyAllowed = false;
    const limited = Game.fromSnapshot(state);

    expect(limited.drawLimit()).toBe(20);
    expect(limited.move(0, 1)).toBe(true);
    expect(limited.result).toEqual({ type: 'draw', reason: 'quiet-limit' });

    const agreed = new Game();
    expect(agreed.agreeDraw()).toBe(true);
    expect(agreed.result).toEqual({ type: 'draw', reason: 'agreement' });
    expect(agreed.undo()).toBe(true);
    expect(agreed.isOver).toBe(false);

    const resigned = new Game();
    expect(resigned.resign(1)).toBe(true);
    expect(resigned.result).toEqual({ type: 'win', winner: 2, reason: 'resignation' });
  });
  it('wins when the opponent has fewer than three pieces or no legal moves', () => {
    const shortHand = createInitialSnapshot();
    shortHand.board = Array(24).fill(0);
    for (const point of [0, 2, 4]) shortHand.board[point] = 1;
    for (const point of [8, 10]) shortHand.board[point] = 2;
    shortHand.inHand = [0, 0, 0];
    shortHand.captured = [0, 6, 7];
    shortHand.flyAllowed = false;
    const shortGame = Game.fromSnapshot(shortHand);
    expect(shortGame.move(0, 1)).toBe(true);
    expect(shortGame.result).toEqual({ type: 'win', winner: 1, reason: 'no-legal-moves' });
    expect(Game.deserialize(shortGame.serialize()).result).toEqual(shortGame.result);

    const blocked = createInitialSnapshot();
    blocked.board = Array(24).fill(0);
    for (const point of [1, 3, 5, 7, 8]) blocked.board[point] = 1;
    for (const point of [0, 2, 4]) blocked.board[point] = 2;
    blocked.inHand = [0, 0, 0];
    blocked.captured = [0, 4, 6];
    blocked.flyAllowed = false;
    const blockedGame = Game.fromSnapshot(blocked);
    expect(blockedGame.hasMove(2)).toBe(false);
    expect(blockedGame.move(8, 9)).toBe(true);
    expect(blockedGame.result).toEqual({ type: 'win', winner: 1, reason: 'no-legal-moves' });
    expect(Game.deserialize(blockedGame.serialize()).result).toEqual(blockedGame.result);
  });

  it('declares a draw exactly when the 100-ply quiet limit is reached', () => {
    const state = createInitialSnapshot();
    state.board = Array(24).fill(0);
    for (const point of [0, 2, 4, 6]) state.board[point] = 1;
    for (const point of [8, 10, 12, 14]) state.board[point] = 2;
    state.inHand = [0, 0, 0];
    state.captured = [0, 5, 5];
    state.quietPlies = 99;
    state.flyAllowed = false;
    const game = Game.fromSnapshot(state);

    expect(game.drawLimit()).toBe(100);
    expect(game.move(0, 1)).toBe(true);
    expect(game.snapshot.quietPlies).toBe(100);
    expect(game.result).toEqual({ type: 'draw', reason: 'quiet-limit' });
    expect(game.phase).toBe('finished');
  });

});
