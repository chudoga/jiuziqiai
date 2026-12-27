import { describe, expect, it } from 'vitest';
import { Game, deserializeGame } from '../../../src/domain';

describe('2.0 game serialization', () => {
  it('round-trips the new versioned game format', () => {
    const game = new Game();
    game.place(0);
    game.place(8);

    const serialized = game.serialize();
    const parsed = deserializeGame(serialized);
    const restored = Game.deserialize(serialized);

    expect(parsed.format).toBe('jiuziqi-v2-game');
    expect(parsed.schemaVersion).toBe(2);
    expect(restored.toFEN()).toBe(game.toFEN());
    expect(restored.records).toEqual(game.records);
    expect(restored.positionHistory).toEqual(game.positionHistory);
  });

  it('preserves a custom starting position for replay after serialization', () => {
    const board = Array(24).fill('.');
    board[0] = 'r';
    board[8] = 'b';
    const game = Game.fromFEN(board.join('') + '_8_8_1_0_1_0_0');
    const initial = game.initialSnapshot;
    expect(game.place(1)).toBe(true);

    const restored = Game.deserialize(game.serialize());
    expect(restored.initialSnapshot).toEqual(initial);
    expect(restored.records).toEqual(game.records);
  });

  it('normalizes schema v1 archives into schema v2 without importing legacy formats', () => {
    const archive = JSON.parse(new Game().serialize()) as Record<string, unknown>;
    archive.schemaVersion = 1;
    delete archive.initialState;

    const restored = Game.deserialize(JSON.stringify(archive));
    expect(restored.initialSnapshot).toEqual(restored.snapshot);
    expect(JSON.parse(restored.serialize()).schemaVersion).toBe(2);
  });

  it('rejects legacy save strings instead of attempting a legacy migration', () => {
    expect(() => Game.deserialize('legacy|save|payload')).toThrow();
  });

  it('rejects corrupted board snapshots', () => {
    const game = new Game();
    const archive = JSON.parse(game.serialize()) as {
      state: { board: number[] };
    };
    archive.state.board.pop();

    expect(() => Game.deserialize(JSON.stringify(archive))).toThrow(/棋盘数据/);
  });
});
