import type { EngineClient } from './client';

export function installEngineSmokeHook(client: EngineClient): void {
  window.__runEngineSmoke = async () => {
    const { Game } = await import('../domain/game');
    const game = new Game();
    const task = client.submit(
      { type: 'ai', save: game.serialize(), level: 0 },
      { timeoutMs: 5000 },
    );
    return task.promise;
  };

  window.__runStorageSmoke = async () => {
    const [{ Game }, { JiuziqiDatabase }, { GameRepository }, { BackupService }] =
      await Promise.all([
        import('../domain/game'),
        import('../storage/database'),
        import('../storage/repositories'),
        import('../storage/backup'),
      ]);
    const database = new JiuziqiDatabase({ name: 'jiuziqi-v2-e2e-' + crypto.randomUUID() });
    const games = new GameRepository(database);
    const backups = new BackupService(database);
    const gameId = 'smoke-game-' + crypto.randomUUID();
    const archiveId = 'smoke-archive-' + crypto.randomUUID();

    try {
      const game = new Game();
      game.place(0);
      game.place(8);
      await games.save(gameId, 'Worker/storage smoke', game.serialize());
      const before = await games.load(gameId);
      await backups.createArchive(archiveId, 'Storage smoke backup');
      await games.delete(gameId);
      await backups.restoreArchive(archiveId);
      const restored = await games.load(gameId);
      return {
        restored: restored !== null,
        beforeFen: before?.toFEN() ?? null,
        afterFen: restored?.toFEN() ?? null,
      };
    } finally {
      await database.clearAll();
      await database.close();
    }
  };
}
