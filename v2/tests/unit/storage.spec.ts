import { describe, expect, it } from 'vitest';
import { Game } from '../../src/domain/game';
import { LocalPreferencesRepository, type StorageLike } from '../../src/storage/preferences';
import { validateBackupPayload } from '../../src/storage/validation';
import { ResearchRepository, SettingsRepository } from '../../src/storage/repositories';
import { DEFAULT_UI_PREFERENCES, restoreUiPreferences } from '../../src/services/uiPreferences';
import type { JiuziqiDatabase } from '../../src/storage/database';
import type { ResearchWorkspaceRecord, ResearchBranchRecord } from '../../src/storage/types';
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

class MemoryDatabase {
  private readonly stores = new Map<string, Map<string, unknown>>();

  private store(name: string): Map<string, unknown> {
    let values = this.stores.get(name);
    if (!values) {
      values = new Map<string, unknown>();
      this.stores.set(name, values);
    }
    return values;
  }

  async get(store: string, key: string): Promise<unknown | null> {
    return this.store(store).get(String(key)) ?? null;
  }

  async getAll(store: string): Promise<unknown[]> {
    return [...this.store(store).values()];
  }

  async put(store: string, value: unknown): Promise<void> {
    const record = value as { id?: string; key?: string };
    const key = store === 'settings' ? record.key : record.id;
    if (!key) throw new Error('MemoryDatabase record key is missing');
    this.store(store).set(key, value);
  }

  async delete(store: string, key: string): Promise<void> {
    this.store(store).delete(String(key));
  }
}

function workspaceRecord(id: string, serialized: string, createdAt: number): ResearchWorkspaceRecord {
  return {
    id,
    name: id,
    mainlineSerialized: serialized,
    activeSerialized: serialized,
    anchorSerialized: null,
    anchorIndex: 0,
    activeBranchId: null,
    mode: 'browse',
    createdAt,
    updatedAt: createdAt,
  };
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

describe('UI preference recovery', () => {
  it('migrates legacy 1.17 preferences without changing any legacy key', async () => {
    const storage = new MemoryStorage();
    const legacy = {
      theme: 2, sound: false, soundVol: 63, music: true, musicVol: 22,
      vibrate: false, face: true, marks: false, coords: false,
      threatWarn: true, bar: false, fly: false, quietHalf: 30, timeLimit: 300,
    };
    for (const [key, value] of Object.entries(legacy)) {
      storage.setItem('jiuziqi.' + key, JSON.stringify(value));
    }
    const before = Object.fromEntries(
      Object.keys(legacy).map((key) => [key, storage.getItem('jiuziqi.' + key)]),
    );
    const local = new LocalPreferencesRepository(storage);
    const database = new MemoryDatabase() as unknown as JiuziqiDatabase;
    const settings = new SettingsRepository(database);

    const restored = await restoreUiPreferences(local, settings);

    expect(restored).toEqual({
      ...DEFAULT_UI_PREFERENCES,
      theme: 'green', sound: false, soundVolume: 63, music: true, musicVolume: 22,
      vibration: false, faceToFace: true, piecePatterns: false, coordinates: false,
      threatWarning: true, evaluationBar: false, flyAllowed: false,
      quietLimit: 60, timeLimit: 300,
    });
    expect(Object.fromEntries(
      Object.keys(legacy).map((key) => [key, storage.getItem('jiuziqi.' + key)]),
    )).toEqual(before);
    expect(local.get('ui', null)).toEqual(restored);
    expect(await settings.get('ui-preferences', null)).toEqual(restored);
  });


  it('migrates legacy 1.17 preferences without changing any legacy key', async () => {
    const storage = new MemoryStorage();
    const legacy = {
      theme: 2, sound: false, soundVol: 63, music: true, musicVol: 22,
      vibrate: false, face: true, marks: false, coords: false,
      threatWarn: true, bar: false, fly: false, quietHalf: 30, timeLimit: 300,
    };
    for (const [key, value] of Object.entries(legacy)) {
      storage.setItem('jiuziqi.' + key, JSON.stringify(value));
    }
    const before = Object.fromEntries(
      Object.keys(legacy).map((key) => [key, storage.getItem('jiuziqi.' + key)]),
    );
    const local = new LocalPreferencesRepository(storage);
    const database = new MemoryDatabase() as unknown as JiuziqiDatabase;
    const settings = new SettingsRepository(database);

    const restored = await restoreUiPreferences(local, settings);

    expect(restored).toEqual({
      ...DEFAULT_UI_PREFERENCES,
      theme: 'green', sound: false, soundVolume: 63, music: true, musicVolume: 22,
      vibration: false, faceToFace: true, piecePatterns: false, coordinates: false,
      threatWarning: true, evaluationBar: false, flyAllowed: false,
      quietLimit: 60, timeLimit: 300,
    });
    expect(Object.fromEntries(
      Object.keys(legacy).map((key) => [key, storage.getItem('jiuziqi.' + key)]),
    )).toEqual(before);
    expect(local.get('ui', null)).toEqual(restored);
    expect(await settings.get('ui-preferences', null)).toEqual(restored);
  });

  it('restores the IndexedDB mirror before writing defaults into an empty local store', async () => {
    const storage = new MemoryStorage();
    const local = new LocalPreferencesRepository(storage);
    const database = new MemoryDatabase() as unknown as JiuziqiDatabase;
    const settings = new SettingsRepository(database);
    await settings.set('ui-preferences', { theme: 'dark', sound: false, quietLimit: 42 });

    const restored = await restoreUiPreferences(local, settings);

    expect(restored).toEqual({ ...DEFAULT_UI_PREFERENCES, theme: 'dark', sound: false, quietLimit: 42 });
    expect(local.get('ui', null)).toEqual(restored);
    expect(local.get('schemaVersion', 0)).toBe(2);
    expect(await settings.get('ui-preferences', null)).toEqual(restored);
  });

  it('keeps existing local preferences authoritative and refreshes the mirror', async () => {
    const storage = new MemoryStorage();
    const local = new LocalPreferencesRepository(storage);
    local.set('ui', { theme: 'green', sound: false });
    const database = new MemoryDatabase() as unknown as JiuziqiDatabase;
    const settings = new SettingsRepository(database);
    await settings.set('ui-preferences', { theme: 'dark', sound: true });

    const restored = await restoreUiPreferences(local, settings);

    expect(restored).toEqual({ ...DEFAULT_UI_PREFERENCES, theme: 'green', sound: false });
    expect(await settings.get('ui-preferences', null)).toEqual(restored);
  });
});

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

  it('keeps only the 20 newest research workspaces', async () => {
    const database = new MemoryDatabase() as unknown as JiuziqiDatabase;
    const repository = new ResearchRepository(database);
    const serialized = new Game().serialize();

    for (let index = 0; index < 21; index += 1) {
      await repository.saveWorkspace(workspaceRecord('research-' + index, serialized, index));
    }

    const workspaces = await repository.listWorkspaces();
    expect(workspaces).toHaveLength(20);
    expect(workspaces.some((workspace) => workspace.id === 'research-0')).toBe(false);
    expect(workspaces.some((workspace) => workspace.id === 'research-20')).toBe(true);
  });

  it('keeps the 30 newest research branches and reparents children of an evicted branch', async () => {
    const database = new MemoryDatabase() as unknown as JiuziqiDatabase;
    const repository = new ResearchRepository(database);
    const serialized = new Game().serialize();
    await repository.saveWorkspace(workspaceRecord('research-1', serialized, 0));

    for (let index = 0; index < 30; index += 1) {
      const record: ResearchBranchRecord = {
        id: 'branch-' + index,
        researchId: 'research-1',
        name: 'Branch ' + index,
        parentId: index === 0 ? null : 'branch-' + (index - 1),
        serialized,
        createdAt: index,
        updatedAt: index,
      };
      await repository.saveBranch(record);
    }

    await repository.saveBranch({
      id: 'branch-30',
      researchId: 'research-1',
      name: 'Branch 30',
      parentId: 'branch-29',
      serialized,
      createdAt: 30,
      updatedAt: 30,
    });
    const branches = await repository.listBranches('research-1');
    expect(branches).toHaveLength(30);
    expect(branches.some((branch) => branch.id === 'branch-0')).toBe(false);
    expect(branches.find((branch) => branch.id === 'branch-1')?.parentId).toBeNull();
    expect(branches.some((branch) => branch.id === 'branch-30')).toBe(true);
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


describe('settings write queue', () => {
  it('serializes concurrent writes in call order and exposes flush diagnostics', async () => {
    const writes: unknown[] = [];
    const database = {
      put: async (_store: string, value: unknown) => {
        await Promise.resolve();
        writes.push(value);
      },
    } as unknown as JiuziqiDatabase;
    const repository = new SettingsRepository(database);

    await Promise.all([
      repository.set('first', 1),
      repository.set('second', 2),
      repository.set('third', 3),
    ]);
    const diagnostics = await repository.flush();

    expect(writes.map((value) => (value as { key: string }).key)).toEqual(['first', 'second', 'third']);
    expect(diagnostics).toEqual({ pending: 0, completed: 3, failed: 0, lastError: null });
  });

  it('flush waits for queued writes and reports pending work', async () => {
    const controls: { release?: () => void; started?: () => void } = {};
    const started = new Promise<void>((resolve) => { controls.started = resolve; });
    const database = {
      put: async () => {
        controls.started?.();
        await new Promise<void>((resolve) => { controls.release = resolve; });
      },
    } as unknown as JiuziqiDatabase;
    const repository = new SettingsRepository(database);

    const write = repository.set('pending', true);
    await started;
    let flushed = false;
    const flush = repository.flush().then((diagnostics) => {
      flushed = true;
      return diagnostics;
    });

    await Promise.resolve();
    expect(flushed).toBe(false);
    expect(repository.diagnostics().pending).toBe(1);
    if (!controls.release) throw new Error('Queued write did not expose its release control');
    controls.release();
    await write;
    await expect(flush).resolves.toEqual({
      pending: 0,
      completed: 1,
      failed: 0,
      lastError: null,
    });
  });

  it('records a failed write and continues processing later writes', async () => {
    let attempts = 0;
    const writes: string[] = [];
    const database = {
      put: async (_store: string, value: unknown) => {
        attempts += 1;
        const key = (value as { key: string }).key;
        if (attempts === 1) throw new Error('simulated IndexedDB failure');
        writes.push(key);
      },
    } as unknown as JiuziqiDatabase;
    const repository = new SettingsRepository(database);

    const failed = repository.set('first', 1);
    const recovered = repository.set('second', 2);
    await expect(failed).rejects.toThrow('simulated IndexedDB failure');
    await expect(recovered).resolves.toBeUndefined();
    const diagnostics = await repository.flush();

    expect(writes).toEqual(['second']);
    expect(diagnostics).toEqual({
      pending: 0,
      completed: 1,
      failed: 1,
      lastError: 'simulated IndexedDB failure',
    });
  });
});
