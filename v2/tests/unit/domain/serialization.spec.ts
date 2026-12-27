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
    expect(parsed.schemaVersion).toBe(1);
    expect(restored.toFEN()).toBe(game.toFEN());
    expect(restored.records).toEqual(game.records);
    expect(restored.positionHistory).toEqual(game.positionHistory);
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
