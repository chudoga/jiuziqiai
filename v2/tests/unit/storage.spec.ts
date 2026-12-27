import { describe, expect, it } from 'vitest';
import { Game } from '../../src/domain/game';
import { LocalPreferencesRepository, type StorageLike } from '../../src/storage/preferences';
import { validateBackupPayload } from '../../src/storage/validation';
import type { BackupPayload } from '../../src/storage/types';

class MemoryStorage implements StorageLike {
  private readonly values = new Map<string, string>();

  get length(): number {
    return this.values.size;
  }

  getItem(key: string): string | null {
    return this.values.get(key) ?? null;
  }

  setItem(key: string, value: string): void {
    this.values.set(key, value);
  }

  removeItem(key: string): void {
    this.values.delete(key);
  }

  key(index: number): string | null {
    return [...this.values.keys()][index] ?? null;
  }
}

function validBackup(): BackupPayload {
  const game = new Game();
  return {
    format: 'jiuziqi-v2-backup',
    schemaVersion: 1,
    createdAt: 100,
    stores: {
      games: [
        {
          id: 'game-1',
          name: 'Test game',
          format: 'jiuziqi-v2-game',
          schemaVersion: 1,
          serialized: game.serialize(),
          createdAt: 100,
          updatedAt: 100,
        },
      ],
      records: [],
      puzzles: [],
      branches: [],
      settings: [],
      metadata: [],
    },
  };
}

describe('2.0 storage boundaries', () => {
  it('namespaces local preferences so legacy 1.17 keys remain untouched', () => {
    const storage = new MemoryStorage();
    storage.setItem('jiuziqi.homeAiMask', '2');
    const preferences = new LocalPreferencesRepository(storage);

    preferences.set('homeAiMask', 1);
    expect(preferences.get('homeAiMask', 0)).toBe(1);
    expect(preferences.keys()).toEqual(['homeAiMask']);
    expect(storage.getItem('jiuziqi.homeAiMask')).toBe('2');
    expect(storage.getItem('jiuziqi.v2.homeAiMask')).toBe('1');
  });

  it('falls back and removes malformed JSON preferences', () => {
    const storage = new MemoryStorage();
    storage.setItem('jiuziqi.v2.theme', '{broken');
    const preferences = new LocalPreferencesRepository(storage);

    expect(preferences.get('theme', 'dark')).toBe('dark');
    expect(storage.getItem('jiuziqi.v2.theme')).toBeNull();
  });

  it('accepts a complete versioned 2.0 backup containing validated game data', () => {
    expect(() => validateBackupPayload(validBackup())).not.toThrow();
  });

  it('rejects legacy backup formats and corrupted embedded game saves', () => {
    const legacy = { ...validBackup(), format: 'legacy-backup' };
    expect(() => validateBackupPayload(legacy)).toThrow(/format or schema version/);

    const corrupted = validBackup();
    corrupted.stores.games[0]!.serialized = 'legacy|save|data';
    expect(() => validateBackupPayload(corrupted)).toThrow();
  });

  it('rejects duplicate record ids before a restore can start', () => {
    const backup = validBackup();
    backup.stores.games.push({ ...backup.stores.games[0]!, id: 'game-1' });
    expect(() => validateBackupPayload(backup)).toThrow(/duplicate id/);
  });
});
